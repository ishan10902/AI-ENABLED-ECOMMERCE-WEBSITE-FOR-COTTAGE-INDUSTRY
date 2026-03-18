import React, { useContext, useEffect, useState } from 'react'
import axios from 'axios'
import { ShopContext } from '../context/ShopContext'
import { toast } from 'react-toastify'
import Title from '../components/Title'

const EcoTracker = () => {
  const { backendUrl, token, currency } = useContext(ShopContext)
  const [stats, setStats] = useState(null)
  const [ecoCoupons, setEcoCoupons] = useState([])
  const [returnHistory, setReturnHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState('')

  const ECO_THRESHOLD = 50

  const loadStats = async () => {
    try {
      if (!token) return
      setLoading(true)
      const res = await axios.get(backendUrl + '/api/recycle/my-stats', { headers: { token } })
      if (res.data.success) {
        setStats(res.data.stats)
        setEcoCoupons(res.data.ecoCoupons || [])
        setReturnHistory(res.data.returnHistory || [])
      }
    } catch (err) {
      console.error(err)
      toast.error('Could not load eco stats')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadStats() }, [token])

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code).then(() => {
      setCopiedCode(code)
      setTimeout(() => setCopiedCode(''), 1800)
    })
  }

  if (!token) {
    return (
      <div className='border-t pt-16 text-center text-gray-600'>
        <p>Please log in to view your eco tracker.</p>
      </div>
    )
  }

  const progress = stats ? Math.min(100, ((ECO_THRESHOLD - stats.pointsToNextCoupon) / ECO_THRESHOLD) * 100) : 0

  const levels = [
    { label: 'Seedling 🌱', min: 0 },
    { label: 'Sprout 🌿', min: 20 },
    { label: 'Tree 🌳', min: 50 },
    { label: 'Forest 🌲', min: 100 },
    { label: 'Eco Hero 🌍', min: 200 },
  ]
  const currentLevel = stats ? [...levels].reverse().find(l => (stats.coversReturned || 0) >= l.min) || levels[0] : levels[0]

  return (
    <div className='border-t pt-12 pb-20'>
      {/* Hero Banner */}
      <div
        className='rounded-2xl p-8 mb-8 text-white relative overflow-hidden'
        style={{ background: 'linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 100%)' }}
      >
        <div className='absolute inset-0 opacity-10 pointer-events-none' style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />
        <div className='relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6'>
          <div>
            <div className='flex items-center gap-3 mb-2'>
              <div className='w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-2xl'>♻️</div>
              <h1 className='text-2xl font-bold'>Your Eco Dashboard</h1>
            </div>
            <p className='text-green-100 max-w-md text-sm'>
              Every plastic cover you return makes a difference. Track your recycling contribution,
              earn eco-points, and get exclusive rewards for being eco-friendly.
            </p>
          </div>
          <div className='text-center bg-white/10 backdrop-blur-sm rounded-xl px-8 py-4 border border-white/20'>
            <div className='text-4xl font-bold'>{loading ? '—' : (stats?.ecoPoints || 0)}</div>
            <div className='text-green-100 text-sm mt-1'>Eco Points</div>
            <div className='text-xs text-green-200 mt-1 font-medium'>{currentLevel.label}</div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className='grid grid-cols-2 md:grid-cols-4 gap-4 mb-8'>
        {[
          { icon: '📦', label: 'Covers Received', value: loading ? '—' : (stats?.coversReceived || 0), color: 'blue' },
          { icon: '♻️', label: 'Covers Returned', value: loading ? '—' : (stats?.coversReturned || 0), color: 'green' },
          { icon: '⭐', label: 'Eco Points', value: loading ? '—' : (stats?.ecoPoints || 0), color: 'yellow' },
          { icon: '🌍', label: 'CO₂ Saved (g)', value: loading ? '—' : (stats?.co2SavedGrams || 0), color: 'emerald' },
        ].map(card => (
          <div key={card.label} className={`rounded-xl border p-4 flex flex-col items-start gap-1 bg-white shadow-sm
            border-${card.color === 'blue' ? 'blue' : card.color === 'green' ? 'green' : card.color === 'yellow' ? 'yellow' : 'emerald'}-100`}>
            <span className='text-2xl mb-1'>{card.icon}</span>
            <div className='text-2xl font-bold text-gray-900'>{card.value}</div>
            <div className='text-xs text-gray-500 font-medium'>{card.label}</div>
          </div>
        ))}
      </div>

      {/* Progress to next coupon */}
      <div className='bg-white rounded-xl border p-5 mb-8 shadow-sm'>
        <div className='flex items-center justify-between mb-3'>
          <div>
            <p className='font-semibold text-gray-800'>Progress to Next Coupon</p>
            <p className='text-xs text-gray-500 mt-0.5'>Earn 50 eco-points to unlock a 10% discount coupon</p>
          </div>
          <div className='text-right'>
            <span className='text-sm font-bold text-green-700'>{loading ? '—' : ECO_THRESHOLD - (stats?.pointsToNextCoupon || ECO_THRESHOLD)}</span>
            <span className='text-sm text-gray-400'>/{ECO_THRESHOLD} pts</span>
          </div>
        </div>
        <div className='w-full bg-gray-100 rounded-full h-3 overflow-hidden'>
          <div
            className='h-3 rounded-full transition-all duration-700'
            style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #059669, #10b981)' }}
          />
        </div>
        <p className='text-xs text-gray-400 mt-2'>
          {loading ? '' : stats?.pointsToNextCoupon === 0
            ? '🎉 Coupon earned! Check your rewards below.'
            : `${stats?.pointsToNextCoupon} more points needed`}
        </p>
      </div>

      <div className='grid md:grid-cols-2 gap-6 mb-8'>
        {/* Active Eco Coupons */}
        <div className='bg-white rounded-xl border p-5 shadow-sm'>
          <p className='font-semibold text-gray-800 mb-4 flex items-center gap-2'>
            <span>🎟️</span> Active Eco Coupons
          </p>
          {loading ? (
            <p className='text-sm text-gray-400'>Loading…</p>
          ) : ecoCoupons.length === 0 ? (
            <div className='text-center py-6'>
              <div className='text-3xl mb-2'>🌱</div>
              <p className='text-sm text-gray-500'>No eco coupons yet.</p>
              <p className='text-xs text-gray-400 mt-1'>Return {stats?.pointsToNextCoupon || ECO_THRESHOLD} more eco-points worth of covers to earn one!</p>
            </div>
          ) : (
            <div className='space-y-3'>
              {ecoCoupons.map(c => (
                <div key={c.code} className='flex items-center justify-between rounded-lg bg-green-50 border border-green-100 px-4 py-3'>
                  <div>
                    <div className='flex items-center gap-2'>
                      <p className='font-mono font-bold text-green-800 text-sm tracking-wider'>{c.code}</p>
                      <button
                        onClick={() => handleCopy(c.code)}
                        title='Copy code'
                        className='flex items-center justify-center w-6 h-6 rounded-md hover:bg-green-100 transition text-green-600'
                      >
                        {copiedCode === c.code ? (
                          <svg xmlns='http://www.w3.org/2000/svg' className='w-3.5 h-3.5 text-green-600' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth={2.5}>
                            <path strokeLinecap='round' strokeLinejoin='round' d='M5 13l4 4L19 7' />
                          </svg>
                        ) : (
                          <svg xmlns='http://www.w3.org/2000/svg' className='w-3.5 h-3.5' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth={2}>
                            <rect x='9' y='9' width='13' height='13' rx='2' ry='2' />
                            <path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' />
                          </svg>
                        )}
                      </button>
                    </div>
                    <p className='text-xs text-green-600 mt-0.5'>{c.reward}</p>
                    <p className='text-xs text-gray-400'>Expires: {new Date(c.expiresAt).toLocaleDateString()}</p>
                  </div>
                  <div className='text-2xl font-bold text-green-700'>{c.discount}%</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Return History */}
        <div className='bg-white rounded-xl border p-5 shadow-sm'>
          <p className='font-semibold text-gray-800 mb-4 flex items-center gap-2'>
            <span>📋</span> Return History
          </p>
          {loading ? (
            <p className='text-sm text-gray-400'>Loading…</p>
          ) : returnHistory.length === 0 ? (
            <div className='text-center py-6'>
              <div className='text-3xl mb-2'>📭</div>
              <p className='text-sm text-gray-500'>No returned covers yet.</p>
              <p className='text-xs text-gray-400 mt-1'>Your return history will appear here once a delivery agent collects a cover.</p>
            </div>
          ) : (
            <div className='space-y-3 max-h-56 overflow-y-auto pr-1'>
              {returnHistory.map(r => (
                <div key={r._id} className='flex items-center justify-between text-sm border-b pb-2 last:border-0'>
                  <div>
                    <p className='text-xs text-gray-500'>Order</p>
                    <p className='font-medium text-gray-700 font-mono text-xs'>{r._id}</p>
                    <p className='text-xs text-gray-400'>{new Date(r.coverReturnedAt).toLocaleDateString()}</p>
                  </div>
                  <div className='text-right'>
                    <span className='inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-50 text-green-700 text-xs font-medium'>
                      ♻️ {r.coversReturned} returned
                    </span>
                    <p className='text-xs text-green-600 mt-1 font-medium'>+{r.coversReturned * 10} pts</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* How it Works */}
      <div className='rounded-xl border p-6 bg-gradient-to-br from-green-50 to-emerald-50'>
        <p className='font-semibold text-gray-800 mb-4 text-center text-lg'>How It Works</p>
        <div className='grid md:grid-cols-3 gap-4'>
          {[
            { icon: '📦', step: '1', title: 'Receive Your Order', desc: 'Every order arrives in a reusable plastic cover. We record how many covers you received.' },
            { icon: '🔄', step: '2', title: 'Return on Next Delivery', desc: 'When your next order is delivered, hand over the old plastic cover to our delivery agent.' },
            { icon: '🎁', step: '3', title: 'Earn Rewards', desc: 'Get 10 eco-points per cover returned. Reach 50 points and unlock a 10% discount coupon!' },
          ].map(item => (
            <div key={item.step} className='text-center'>
              <div className='w-12 h-12 rounded-full bg-white border-2 border-green-200 flex items-center justify-center text-2xl mx-auto mb-3 shadow-sm'>
                {item.icon}
              </div>
              <p className='font-semibold text-gray-800 mb-1 text-sm'>{item.title}</p>
              <p className='text-xs text-gray-500 leading-relaxed'>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default EcoTracker
