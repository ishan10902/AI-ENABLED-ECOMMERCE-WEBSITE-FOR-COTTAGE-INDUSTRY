import OpenAI from 'openai'
import productModel from '../models/productModel.js'
import orderModel from '../models/orderModel.js'
import { v2 as cloudinary } from 'cloudinary'

// Ensure the API key exists at server start
const apiKey = process.env.OPENAI_API_KEY

if (!apiKey) {
  console.warn('[AI] OPENAI_API_KEY is not set. /api/ai/chat will return 500 until it is configured.')
}

// Return recent orders for the logged-in user (for chatbot "Track my order")
export const myOrdersAi = async (req, res) => {
  try {
    const { userId } = req.body || {}
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' })
    }

    const orders = await orderModel
      .find({ userId })
      .sort({ createdAt: -1, date: -1 })
      .limit(5)

    const recent = orders.map(o => ({
      _id: String(o._id),
      status: o.status,
      amount: o.amount,
      createdAt: o.createdAt || o.date || null
    }))

    return res.json({ success: true, orders: recent })
  } catch (err) {
    console.error('[AI] myOrdersAi error:', err?.message || err)
    return res.status(500).json({ success: false, message: 'Failed to fetch orders' })
  }
}

// --- Product-aware AI Chat: parses user intent, queries DB, crafts response ---

// Helper: convert values like "₹50,000", "$199.99" to number
const toNumber = (val) => {
  if (typeof val === 'number') return val
  if (typeof val !== 'string') return undefined
  const cleaned = val.replace(/[^0-9.]/g, '')
  if (!cleaned) return undefined
  const num = Number(cleaned)
  return Number.isFinite(num) ? num : undefined
}

const escapeRegex = (str) => {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const normalizeCategory = (queryText, extractedCategory) => {
  const q = String(queryText || '').toLowerCase()
  const c = typeof extractedCategory === 'string' ? extractedCategory.trim().toLowerCase() : ''

  const mentionsFood = /(\bfood\b|\bfoods\b|\bgrocery\b|\bsnack\b|\bsnacks\b|\beatable\b|\bedible\b)/.test(q)
  const catMentionsFood = /(\bfood\b|\bgrocery\b|\bsnack\b)/.test(c)

  // If the user asks for food, match any common store category naming for food.
  if (mentionsFood || catMentionsFood) {
    return '__food__'
  }

  return extractedCategory
}

export const productAwareChat = async (req, res) => {
  try {
    const { query } = req.body || {}
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'Invalid payload: expected { query: string }' })
    }

    // Step 1: Ask AI to extract structured filters
    const extractionSystem = `Extract ecommerce product search filters from the user's message.
Return STRICT JSON only with keys: category (string|optional), minPrice (number|optional), maxPrice (number|optional), sort ("latest"|"price_asc"|"price_desc"|optional).
No prose. No code fences. JSON only.`

    const extractionUser = `Message: ${query}`

    let extracted = {}
    try {
      const extractResp = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: extractionSystem },
          { role: 'user', content: extractionUser }
        ],
        temperature: 0
      })
      const raw = extractResp.choices?.[0]?.message?.content?.trim() || '{}'
      extracted = JSON.parse(raw)
    } catch (e) {
      // Fallback: naive extraction
      const lower = query.toLowerCase()
      let maxPrice
      const underMatch = lower.match(/(?:under|below|less than)\s*[₹$]?\s*([0-9][0-9,]*)(?:\.[0-9]{1,2})?/)
      const currencyMatch = lower.match(/[₹$]\s*([0-9][0-9,]*)(?:\.[0-9]{1,2})?/)
      if (underMatch) maxPrice = toNumber(underMatch[1])
      else if (currencyMatch) maxPrice = toNumber(currencyMatch[1])

      // crude category guess: take words after 'in', 'of', or generic nouns like 'handicrafts', 'utensils'
      const catMatch = lower.match(/(food|foods|grocery|snacks?|handicrafts?|utensils?|kitchen|home|electronics?|furniture|clothing|apparel|shoes?|toys?|beauty|accessories?)/)
      extracted = { category: catMatch ? catMatch[0] : undefined, maxPrice }
    }

    extracted = {
      ...extracted,
      category: normalizeCategory(query, extracted?.category)
    }

    // Step 2: Build Mongo query
    const queryObj = {}
    const { category, minPrice, maxPrice, sort } = extracted || {}
    if (category && typeof category === 'string') {
      const trimmed = String(category).trim()
      if (trimmed === '__food__') {
        queryObj.category = { $regex: /(food\s*items?|food|foods|grocery|groceries|snack|snacks)/i }
      } else {
        queryObj.category = { $regex: new RegExp(trimmed, 'i') }
      }
    }
    const min = toNumber(minPrice)
    const max = toNumber(maxPrice)
    if (min != null || max != null) {
      queryObj.price = {}
      if (min != null) queryObj.price.$gte = min
      if (max != null) queryObj.price.$lte = max
    }

    // If no usable filters were extracted, treat the entire query as a keyword search.
    // This enables searching by product name (e.g. "Ganesh idol", "Steel bottle", etc.).
    const hasAnyFilter = Object.keys(queryObj).length > 0
    if (!hasAnyFilter) {
      const q = String(query || '').trim()
      if (q) {
        const safe = escapeRegex(q)
        queryObj.$or = [
          { name: { $regex: new RegExp(safe, 'i') } },
          { category: { $regex: new RegExp(safe, 'i') } },
          { description: { $regex: new RegExp(safe, 'i') } }
        ]
      }
    }

    let sortSpec = { date: -1 }
    if (sort === 'price_asc') sortSpec = { price: 1 }
    else if (sort === 'price_desc') sortSpec = { price: -1 }
    else if (sort === 'latest') sortSpec = { date: -1 }

    const products = await productModel
      .find(queryObj)
      .sort(sortSpec)
      .limit(12)

    // Step 3: Ask AI to compose response using results
    const productSummaries = products.map(p => ({
      id: String(p._id),
      name: p.name,
      price: p.price,
      category: p.category,
      description: p.description,
      image: Array.isArray(p.image) && p.image.length ? p.image[0] : null
    }))

    const systemCompose = `You are ShopAssist, a friendly ecommerce assistant.
- Summarize matching products briefly (3-6 items max), showing name and price, and 1 short line of description.
- If no results, suggest trying a different category or budget.
- Keep it concise and helpful. Use bullets.`

    const composeMessages = [
      { role: 'system', content: systemCompose },
      { role: 'user', content: `User query: ${query}` },
      { role: 'user', content: `Matched products (JSON): ${JSON.stringify(productSummaries).slice(0, 12000)}` }
    ]

    let reply = ''
    try {
      const composeResp = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: composeMessages,
        temperature: 0.4,
        max_tokens: 500
      })
      reply = composeResp.choices?.[0]?.message?.content?.trim() || ''
    } catch (e) {
      // If OpenAI is unavailable (billing, key missing, etc.), fall back to a basic server-side summary.
      if (productSummaries.length === 0) {
        reply = 'No matching products found. Try a different category or increase your budget.'
      } else {
        const lines = productSummaries.slice(0, 6).map(p => `- ${p.name} (${p.category}) — ₹${p.price}`)
        reply = `Here are some matching products:\n${lines.join('\n')}`
      }
    }

    if (!reply) {
      reply = productSummaries.length === 0
        ? 'No matching products found. Try a different category or increase your budget.'
        : `Here are some matching products:\n${productSummaries.slice(0, 6).map(p => `- ${p.name} (${p.category}) — ₹${p.price}`).join('\n')}`
    }

    return res.json({
      reply,
      filters: {
        category: extracted?.category || null,
        minPrice: min ?? null,
        maxPrice: max ?? null,
        sort: sort || 'latest'
      },
      products: productSummaries
    })
  } catch (err) {
    console.error('[AI] productAwareChat error:', err?.response?.data || err?.message || err)
    return res.status(500).json({ error: 'Failed to process product-aware chat' })
  }
}

const openai = new OpenAI({ apiKey })

export const chatWithAI = async (req, res) => {
  try {
    const { messages } = req.body || {}

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Invalid payload: expected { messages: [...] }' })
    }

    // Provide helpful system context for your ecommerce assistant
    const systemPrompt = `You are ShopAssist, a friendly ecommerce assistant for the user's storefront. 
- Be concise and helpful.
- If asked about orders, returns, shipping, or payments, answer with general guidance and direct the user to the appropriate page in the app when applicable.
- When recommending products, ask brief clarifying questions and keep responses short.
- If you are unsure or lack data, say so honestly.`

    const chatMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({ role: m.role, content: m.content }))
    ]

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: chatMessages,
      temperature: 0.3,
      max_tokens: 400
    })

    const answer = response.choices?.[0]?.message?.content?.trim() || 'Sorry, I could not generate a response.'

    return res.json({ reply: answer })
  } catch (err) {
    console.error('[AI] chatWithAI error:', err?.response?.data || err?.message || err)
    return res.status(500).json({ error: 'Failed to get AI response' })
  }
}

export const generateDesignImage = async (req, res) => {
  try {
    if (!apiKey) {
      return res.status(500).json({ success: false, message: 'OPENAI_API_KEY is not configured on the server' })
    }

    const { prompt, productName, color } = req.body || {}
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ success: false, message: 'Prompt is required' })
    }

    const safePrompt = prompt.trim().slice(0, 600)
    const name = (typeof productName === 'string' ? productName.trim().slice(0, 80) : '')
    const chosenColor = (typeof color === 'string' ? color.trim().slice(0, 40) : '')

    const finalPrompt = `${safePrompt}\n\nDesign constraints: Create a single centered decorative design for a product${name ? ` (${name})` : ''}. Use a transparent background if possible. High contrast lines. If a dominant color is specified, prefer it: ${chosenColor || 'not specified'}. Output should look good as a printed or painted overlay.`

    const imgResp = await openai.images.generate({
      model: 'dall-e-3',
      prompt: finalPrompt,
      size: '1024x1024'
    })

    const first = imgResp?.data?.[0]
    const b64 = first?.b64_json
    const url = first?.url

    let uploaded
    if (b64) {
      const dataUri = `data:image/png;base64,${b64}`
      uploaded = await cloudinary.uploader.upload(dataUri, {
        folder: 'customization_designs',
        resource_type: 'image'
      })
    } else if (url) {
      uploaded = await cloudinary.uploader.upload(url, {
        folder: 'customization_designs',
        resource_type: 'image'
      })
    } else {
      return res.status(500).json({ success: false, message: 'AI did not return an image (missing b64_json/url)' })
    }

    return res.json({
      success: true,
      url: uploaded.secure_url,
      public_id: uploaded.public_id
    })
  } catch (err) {
    const openAiMsg = err?.response?.data?.error?.message || err?.response?.data?.message
    console.error('[AI] generateDesignImage error:', err?.response?.data || err?.message || err)
    return res.status(500).json({
      success: false,
      message: openAiMsg || err?.message || 'Failed to generate design image'
    })
  }
}
