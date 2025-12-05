import OpenAI from 'openai'
import productModel from '../models/productModel.js'
import orderModel from '../models/orderModel.js'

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
      const priceMatch = query.match(/([₹$]?)\s*([0-9][0-9,]*)(?:\.[0-9]{1,2})?/)
      const maxPrice = priceMatch ? toNumber(priceMatch[0]) : undefined
      // crude category guess: take words after 'in', 'of', or generic nouns like 'handicrafts', 'utensils'
      const catMatch = lower.match(/(handicrafts?|utensils?|kitchen|home|electronics?|furniture|clothing|apparel|shoes?|toys?|beauty|grocery|accessories?)/)
      extracted = { category: catMatch ? catMatch[0] : undefined, maxPrice }
    }

    // Step 2: Build Mongo query
    const queryObj = {}
    const { category, minPrice, maxPrice, sort } = extracted || {}
    if (category && typeof category === 'string') {
      queryObj.category = { $regex: new RegExp(String(category).trim(), 'i') }
    }
    const min = toNumber(minPrice)
    const max = toNumber(maxPrice)
    if (min != null || max != null) {
      queryObj.price = {}
      if (min != null) queryObj.price.$gte = min
      if (max != null) queryObj.price.$lte = max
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

    const composeResp = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: composeMessages,
      temperature: 0.4,
      max_tokens: 500
    })

    const reply = composeResp.choices?.[0]?.message?.content?.trim() || 'I couldn\'t find matching products. Try adjusting category or price range.'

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
