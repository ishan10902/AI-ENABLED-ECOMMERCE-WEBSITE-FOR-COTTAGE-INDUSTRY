import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { backendUrl } from '../App'
import { toast } from 'react-toastify'

const Recycling = ({ token }) => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [marking, setMarking] = useState(null)
  const [cancelling, setCancelling] = useState(null)
  const [filter, setFilter] = useState('all') // 'all' | 'pending' | 'returned'
  const [search, setSearch] = useState('')

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await axios.get(backendUrl + '/api/recycle/all-stats', { headers: { token } })
      if (res.data.success) {
        setData(res.data)
      } else {
        toast.error(res.data.message || 'Failed to load recycling data')
      }
    } catch (err) {
      console.error(err)
      toast.error('Error loading recycling data')
    } finally {
      setLoading(false)
    }
  }

  const handleMarkReturned = async (orderId) => {
    try {
      setMarking(orderId)
      const res = await axios.post(
        backendUrl + '/api/recycle/record-return',
        { orderId },
        { headers: { token } }
      )
      if (res.data.success) {
        toast.success(res.data.message + (res.data.couponIssued ? ` 🎟️ Coupon issued: ${res.data.couponIssued.code}` : ''))
        await loadData()
      } else {
        toast.error(res.data.message || 'Could not mark return')
      }
    } catch (err) {
      console.error(err)
      toast.error('Error recording return')
    } finally {
      setMarking(null)
    }
  }

  const handleCancelReturn = async (orderId) => {
    if (!window.confirm('Cancel this return? The eco-points and any unused coupon earned from it will be removed.')) return
    try {
      setCancelling(orderId)
      const res = await axios.post(
        backendUrl + '/api/recycle/cancel-return',
        { orderId },
        { headers: { token } }
      )
      if (res.data.success) {
        toast.success(res.data.message)
        await loadData()
      } else {
        toast.error(res.data.message || 'Could not cancel return')
      }
    } catch (err) {
      console.error(err)
      toast.error('Error cancelling return')
    } finally {
      setCancelling(null)
    }
  }

  useEffect(() => { loadData() }, [])

  const filteredOrders = (data?.orders || []).filter(o => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'returned' && o.coversReturned > 0) ||
      (filter === 'pending' && o.coversReturned === 0)
    const q = search.toLowerCase()
    const matchesSearch = !q || o._id?.toLowerCase().includes(q) || o.customerName?.toLowerCase().includes(q) || o.customerEmail?.toLowerCase().includes(q)
    return matchesFilter && matchesSearch
  })

  return (
    <div className='p-4'>
      <div className='flex items-center gap-2 mb-6'>
        <div className='w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-xl'>♻️</div>
        <h2 className='text-2xl font-bold text-gray-800'>Plastic Cover Recycling</h2>
      </div>

      {/* Summary Cards */}
      <div className='grid grid-cols-2 md:grid-cols-4 gap-4 mb-6'>
        {[
          { icon: '📦', label: 'Covers Issued', value: data?.summary?.totalIssued ?? '—', color: 'bg-blue-50 border-blue-100 text-blue-700' },
          { icon: '✅', label: 'Covers Returned', value: data?.summary?.totalReturned ?? '—', color: 'bg-green-50 border-green-100 text-green-700' },
          { icon: '📊', label: 'Return Rate', value: data?.summary?.returnRate != null ? `${data.summary.returnRate}%` : '—', color: 'bg-amber-50 border-amber-100 text-amber-700' },
          { icon: '🎟️', label: 'Eco Coupons Issued', value: data?.summary?.totalEcoCoupons ?? '—', color: 'bg-purple-50 border-purple-100 text-purple-700' },
        ].map(card => (
          <div key={card.label} className={`rounded-xl border p-4 ${card.color}`}>
            <div className='text-2xl mb-1'>{card.icon}</div>
            <div className='text-2xl font-bold'>{loading ? <span className='text-gray-300'>—</span> : card.value}</div>
            <div className='text-xs font-medium mt-0.5 opacity-80'>{card.label}</div>
          </div>
        ))}
      </div>

      {/* Orders Table */}
      <div className='bg-white rounded-xl border shadow-sm mb-8'>
        <div className='p-4 border-b flex flex-col md:flex-row md:items-center gap-3'>
          <p className='font-semibold text-gray-800 flex-1'>Order Cover Status</p>
          <div className='flex gap-2 flex-wrap'>
            {['all', 'pending', 'returned'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition ${filter === f ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'}`}
              >
                {f === 'all' ? 'All' : f === 'pending' ? '⏳ Pending' : '✅ Returned'}
              </button>
            ))}
          </div>
          <input
            type='text'
            placeholder='Search by name, email or order ID…'
            value={search}
            onChange={e => setSearch(e.target.value)}
            className='border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 w-full md:w-56'
          />
        </div>

        {loading ? (
          <div className='p-8 text-center text-gray-400'>Loading…</div>
        ) : filteredOrders.length === 0 ? (
          <div className='p-8 text-center text-gray-400'>No orders found.</div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full text-sm'>
              <thead className='bg-gray-50 text-gray-500 text-xs uppercase tracking-wider'>
                <tr>
                  <th className='px-4 py-3 text-left'>Order ID</th>
                  <th className='px-4 py-3 text-left'>Customer</th>
                  <th className='px-4 py-3 text-center'>Covers Sent</th>
                  <th className='px-4 py-3 text-center'>Status</th>
                  <th className='px-4 py-3 text-left'>Returned At</th>
                  <th className='px-4 py-3 text-center'>Action</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-50'>
                {filteredOrders.map(order => (
                  <tr key={order._id} className='hover:bg-gray-50 transition'>
                    <td className='px-4 py-3 font-mono text-xs text-gray-600 max-w-[120px] truncate'>{order._id}</td>
                    <td className='px-4 py-3'>
                      <p className='font-medium text-gray-700'>{order.customerName || 'Guest'}</p>
                      <p className='text-xs text-gray-400'>{order.customerEmail}</p>
                    </td>
                    <td className='px-4 py-3 text-center'>
                      <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-50 text-blue-700 font-bold text-sm'>{order.plasticCovers}</span>
                    </td>
                    <td className='px-4 py-3 text-center'>
                      {order.coversReturned > 0 ? (
                        <span className='inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-50 text-green-700 text-xs font-medium'>
                          ✅ Returned
                        </span>
                      ) : (
                        <span className='inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-medium'>
                          ⏳ Pending
                        </span>
                      )}
                    </td>
                    <td className='px-4 py-3 text-xs text-gray-500'>
                      {order.coverReturnedAt ? new Date(order.coverReturnedAt).toLocaleDateString() : '—'}
                    </td>
                    <td className='px-4 py-3 text-center'>
                      {order.coversReturned > 0 ? (
                        <button
                          onClick={() => handleCancelReturn(order._id)}
                          disabled={cancelling === order._id}
                          className='px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-medium transition disabled:opacity-50 disabled:cursor-not-allowed'
                        >
                          {cancelling === order._id ? '…' : '✕ Cancel Return'}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleMarkReturned(order._id)}
                          disabled={marking === order._id}
                          className='px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-medium transition disabled:opacity-50 disabled:cursor-not-allowed'
                        >
                          {marking === order._id ? '…' : '♻️ Mark Returned'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Top Eco Users Leaderboard */}
      <div className='bg-white rounded-xl border shadow-sm'>
        <div className='p-4 border-b'>
          <p className='font-semibold text-gray-800'>🏆 Top Eco Users</p>
          <p className='text-xs text-gray-400 mt-0.5'>Users with the most eco-points from cover returns</p>
        </div>
        {loading ? (
          <div className='p-8 text-center text-gray-400'>Loading…</div>
        ) : (data?.topUsers || []).length === 0 ? (
          <div className='p-8 text-center text-gray-400'>No eco users yet.</div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full text-sm'>
              <thead className='bg-gray-50 text-gray-500 text-xs uppercase tracking-wider'>
                <tr>
                  <th className='px-4 py-3 text-left'>Rank</th>
                  <th className='px-4 py-3 text-left'>User</th>
                  <th className='px-4 py-3 text-center'>Eco Points</th>
                  <th className='px-4 py-3 text-center'>Covers Received</th>
                  <th className='px-4 py-3 text-center'>Covers Returned</th>
                  <th className='px-4 py-3 text-center'>Return Rate</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-50'>
                {(data?.topUsers || []).map((user, idx) => (
                  <tr key={user._id} className='hover:bg-gray-50 transition'>
                    <td className='px-4 py-3'>
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-bold text-sm
                        ${idx === 0 ? 'bg-yellow-100 text-yellow-700' : idx === 1 ? 'bg-gray-100 text-gray-600' : idx === 2 ? 'bg-amber-100 text-amber-700' : 'bg-gray-50 text-gray-500'}`}>
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                      </span>
                    </td>
                    <td className='px-4 py-3'>
                      <p className='font-medium text-gray-700'>{user.name}</p>
                      <p className='text-xs text-gray-400'>{user.email}</p>
                    </td>
                    <td className='px-4 py-3 text-center font-bold text-green-700'>{user.ecoPoints}</td>
                    <td className='px-4 py-3 text-center text-gray-600'>{user.coversReceived || 0}</td>
                    <td className='px-4 py-3 text-center text-gray-600'>{user.coversReturned || 0}</td>
                    <td className='px-4 py-3 text-center'>
                      <span className='text-xs font-medium text-green-700'>
                        {user.coversReceived > 0 ? Math.round((user.coversReturned / user.coversReceived) * 100) : 0}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Recycling
