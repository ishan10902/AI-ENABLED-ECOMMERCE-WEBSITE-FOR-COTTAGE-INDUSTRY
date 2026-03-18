import React, { useContext, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import { MessageCircle, X } from 'lucide-react'   // ✅ new icons
import { ShopContext } from '../context/ShopContext'

const Chatbot = () => {
  const { token, currency = '₹ ', backendUrl } = useContext(ShopContext)
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I\'m ShopAssist. How can I help you today?' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  const backendBaseUrl = useMemo(() => {
    // Prefer context backendUrl if provided, else fallback to env
    const fromContext = backendUrl?.replace(/\/$/, '')
    if (fromContext) return fromContext
    return import.meta.env.VITE_BACKEND_URL?.replace(/\/$/, '') || 'http://localhost:4000'
  }, [])

  const looksLikeProductIntent = (text) => {
    if (!text) return false
    const t = text.toLowerCase()
    const cat = /(handicrafts?|utensils?|kitchen|home|electronics?|furniture|clothing|apparel|shoes?|toys?|beauty|grocery|accessories?)/
    const price = /(under|below|less than)\s*[₹$]?[0-9][0-9,]*/
    const verbs = /^(find|search|show|suggest|recommend|buy|purchase)\b/

    // avoid routing general support/FAQ questions to product search
    const support = /(return|refund|exchange|shipping|delivery|cod|payment|cancel|warranty|help|support|contact)/
    if (support.test(t)) return false

    const hasNumbers = /\d/.test(t)
    const hasHyphen = /-/.test(t)
    const wordCount = t.trim().split(/\s+/).filter(Boolean).length
    const endsWithQuestion = /\?$/.test(t)

    // allow long exact product names like "CHAKRIK NEEM Wood 7-Piece..."
    const looksLikeExactName = !endsWithQuestion && wordCount >= 3 && (hasNumbers || hasHyphen)

    // short name query (single product name)
    const looksLikeShortName = !endsWithQuestion && wordCount <= 6

    return cat.test(t) || price.test(t) || verbs.test(t) || looksLikeExactName || looksLikeShortName
  }

  const isGreeting = (text) => {
    if (!text) return false
    const t = text.trim().toLowerCase()
    return /^(hi|hello|hey|hii+|hola|good\s*morning|good\s*afternoon|good\s*evening)\b/.test(t)
  }

  const scrollToBottomSoon = () => {
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
  }

  const onToggle = () => {
    setOpen(!open)
    scrollToBottomSoon()
  }

  const onSend = async () => {
    const text = input.trim()
    if (!text || loading) return

    const nextMessages = [...messages, { role: 'user', content: text }]
    setMessages(nextMessages)
    setInput('')
    setLoading(true)
    scrollToBottomSoon()

    try {
      if (isGreeting(text)) {
        setMessages(m => [...m, {
          role: 'assistant',
          content: 'Hi! How can I help you today? You can ask me to find products, show items under a price, or track your order.'
        }])
        return
      }

      // 1) Conversational intents
      const isTrackMyOrder = /^\s*track\s+my\s+order\s*$/i.test(text)
      const matchTrackById = text.match(/^\s*track\s+order\s+([a-f0-9]{8,}|[a-f0-9]{24})\s*$/i)

      if (isTrackMyOrder) {
        if (!token) {
          setMessages(m => [...m, { role: 'assistant', content: 'Please log in to view and track your orders.' }])
        } else {
          // Call backend to fetch recent orders
          const res = await axios.post(`${backendBaseUrl}/api/ai/my-orders`, {}, { headers: { token } })
          const orders = Array.isArray(res?.data?.orders) ? res.data.orders : []
          const reply = orders.length > 0 ? 'Here are your recent orders:' : 'You have no recent orders.'
          setMessages(m => [...m, { role: 'assistant', content: reply, orders }])
        }
      } else if (matchTrackById) {
        const orderId = matchTrackById[1]
        await handleTrackOrderDetail(orderId, nextMessages)
      } else if (looksLikeProductIntent(text)) {
        const res = await axios.post(`${backendBaseUrl}/api/ai/product-chat`, { query: text })
        const reply = res?.data?.reply || 'Sorry, I could not find matching products.'
        const products = Array.isArray(res?.data?.products) ? res.data.products : []
        setMessages(m => [...m, { role: 'assistant', content: reply, products }])
      } else {
        const res = await axios.post(`${backendBaseUrl}/api/ai/chat`, {
          messages: nextMessages.map(m => ({ role: m.role, content: m.content }))
        })
        const reply = res?.data?.reply || 'Sorry, I could not generate a response.'
        setMessages(m => [...m, { role: 'assistant', content: reply }])
      }
    } catch (err) {
      console.error('Chat error', err)
      setMessages(m => [...m, { role: 'assistant', content: 'There was an error contacting the assistant. Please try again.' }])
    } finally {
      setLoading(false)
      scrollToBottomSoon()
    }
  }

  // Fetch and display detailed tracking for an order
  const handleTrackOrderDetail = async (orderId, historyMessages = messages) => {
    try {
      if (!token) {
        setMessages(m => [...m, { role: 'assistant', content: 'Please log in to track orders.' }])
        return
      }
      // Record the synthetic user message if not already present
      const alreadyHas = historyMessages[historyMessages.length - 1]?.content?.toLowerCase()?.includes(orderId.toLowerCase())
      const baseList = alreadyHas ? historyMessages : [...historyMessages, { role: 'user', content: `Track order ${orderId}` }]
      setMessages(baseList)
      setLoading(true)
      scrollToBottomSoon()

      const res = await axios.get(`${backendBaseUrl}/api/order/detail/${orderId}`, { headers: { token } })
      if (res?.data?.success && res?.data?.order) {
        const o = res.data.order
        const placedAt = o.createdAt || o.date
        const when = placedAt ? new Date(placedAt).toLocaleString() : 'N/A'
        const lines = [
          `Order ID: ${o._id}`,
          `Status: ${o.status}`,
          `Amount: ${currency}${o.amount}`,
          `Payment: ${o.paymentStatus || (o.payment ? 'success' : 'pending')} via ${o.paymentMethod}`,
          `Placed: ${when}`,
        ]
        const detailText = lines.join('\n')
        setMessages(m => [...m, { role: 'assistant', content: detailText, order: { id: o._id, status: o.status, items: Array.isArray(o.items) ? o.items : [] } }])
      } else {
        setMessages(m => [...m, { role: 'assistant', content: 'Sorry, I could not find that order.' }])
      }
    } catch (error) {
      console.error('Track order error', error)
      setMessages(m => [...m, { role: 'assistant', content: 'There was an error fetching the order details.' }])
    } finally {
      setLoading(false)
      scrollToBottomSoon()
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSend()
    }
  }

  return (
    <>
      {/* Floating Button */}
      <button
        aria-label="Open chatbot"
        onClick={onToggle}
        className="fixed bottom-5 right-5 z-[999] rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg hover:scale-110 transition h-16 w-16 flex items-center justify-center"
      >
        {open ? (
          <X className="w-7 h-7" />
        ) : (
          <MessageCircle className="w-7 h-7" />
        )}
      </button>

      {/* Chat Panel */}
      {open && (
        <div className="fixed bottom-24 right-5 z-[999] w-80 sm:w-96 max-h-[75vh] bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl rounded-2xl flex flex-col overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="px-4 py-3 border-b bg-gradient-to-r from-gray-50 to-gray-100">
            <div className="font-semibold text-gray-800 text-lg">ShopAssist</div>
            <div className="text-xs text-gray-500">Your smart shopping assistant 🛍️</div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 text-sm bg-gray-50/50">
            {messages.map((m, idx) => (
              <div key={idx} className={m.role === 'user' ? 'text-right' : 'text-left'}>
                <div
                  className={`inline-block px-4 py-2 rounded-2xl whitespace-pre-wrap shadow-sm ${
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-800'
                  }`}
                >
                  {m.content}
                </div>

                {/* Render product suggestions if available */}
                {m.role === 'assistant' && Array.isArray(m.products) && m.products.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 gap-3">
                    {m.products.slice(0, 6).map((p) => (
                      <a
                        key={p.id}
                        href={`/product/${p.id}`}
                        className="flex items-center gap-3 border border-gray-200 rounded-xl p-2 hover:shadow-lg transition bg-white"
                      >
                        {p.image ? (
                          <img src={p.image} alt={p.name} className="w-14 h-14 object-cover rounded-lg" />
                        ) : (
                          <div className="w-14 h-14 bg-gray-200 rounded-lg" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-gray-800 truncate">{p.name}</div>
                          <div className="text-xs text-gray-500 truncate">{p.category || ''}</div>
                          <div className="text-sm font-semibold text-indigo-600">₹{p.price}</div>
                        </div>
                      </a>
                    ))}
                  </div>
                )}

                {/* Render order cards for "Track my order" */}
                {m.role === 'assistant' && Array.isArray(m.orders) && m.orders.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 gap-3">
                    {m.orders.map((o) => (
                      <button
                        key={o._id}
                        onClick={() => handleTrackOrderDetail(o._id, [...messages, { role: 'assistant', content: m.content, orders: m.orders }])}
                        className="w-full text-left border border-gray-200 rounded-xl p-3 hover:shadow-md transition bg-white"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-gray-800">Order {o._id.slice(-8)}</div>
                            <div className="text-xs text-gray-500">Status: {o.status}</div>
                          </div>
                          <div className="text-sm font-semibold text-indigo-600">{currency}{o.amount}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Render detailed order items when available */}
                {m.role === 'assistant' && m.order && Array.isArray(m.order.items) && m.order.items.length > 0 && (
                  <div className="mt-3 border border-gray-200 rounded-xl bg-white divide-y">
                    {m.order.items.map((it, i) => (
                      <div key={i} className="p-3 flex items-start gap-3">
                        {Array.isArray(it.image) && it.image.length > 0 ? (
                          <img src={it.image[0]} alt={it.name} className="w-12 h-12 object-cover rounded border" />
                        ) : (
                          <div className="w-12 h-12 bg-gray-200 rounded border" />)
                        }
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-gray-800 truncate">{it.name}</div>
                          <div className="text-xs text-gray-600 mt-0.5 flex gap-3">
                            <span>{currency}{it.price}</span>
                            <span>Qty: {it.quantity}</span>
                            {it.size ? <span>Size: {it.size}</span> : null}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-left">
                <div className="inline-block px-4 py-2 rounded-2xl bg-white border border-gray-200 text-gray-600 shadow-sm animate-pulse">
                  Typing…
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t bg-white flex items-center gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              placeholder="Type your message..."
              className="flex-1 resize-none outline-none border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
            />
            <button
              onClick={onSend}
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-medium disabled:opacity-50 hover:scale-105 transition"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default Chatbot
