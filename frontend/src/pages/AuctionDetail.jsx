import React, { useEffect, useState, useMemo, useContext } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-toastify'
import { ShopContext } from '../context/ShopContext'

/* ── helpers ───────────────────────────────────────── */
const pad = (n) => String(n).padStart(2, '0')

const formatCountdown = (ms) => {
    if (ms <= 0) return 'Ended'
    const s = Math.floor(ms / 1000)
    const d = Math.floor(s / 86400)
    const h = Math.floor((s % 86400) / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = s % 60
    return (d > 0 ? `${d}d ` : '') + `${pad(h)}:${pad(m)}:${pad(sec)}`
}

/* ══════════════════════════════════════════════════ */
const AuctionDetail = () => {
    const { id } = useParams()
    const { backendUrl, token } = useContext(ShopContext)
    const base = useMemo(() => backendUrl?.replace(/\/$/, '') || 'http://localhost:4000', [backendUrl])

    const [auction, setAuction] = useState(null)
    const [loading, setLoading] = useState(true)
    const [now, setNow] = useState(Date.now())
    const [bidAmount, setBidAmount] = useState('')
    const [bidding, setBidding] = useState(false)

    // Live clock
    useEffect(() => {
        const t = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(t)
    }, [])

    const fetchAuction = async (silent = false) => {
        try {
            const res = await axios.get(base + `/api/auction/${id}`)
            if (res?.data?.success) setAuction(res.data.auction)
            else if (!silent) toast.error('Auction not found')
        } catch (e) { if (!silent) toast.error('Failed to load auction') }
        finally { setLoading(false) }
    }

    useEffect(() => { fetchAuction() }, [id, base])

    // Auto-refetch when timer hits zero so the winner appears immediately
    useEffect(() => {
        if (!auction) return
        if (auction.status !== 'active') return
        const msLeft = new Date(auction.endsAt).getTime() - now
        if (msLeft <= 0) {
            // Give the backend a brief moment to process, then silently re-fetch
            const t = setTimeout(() => fetchAuction(true), 1500)
            return () => clearTimeout(t)
        }
    }, [now, auction?.status, auction?.endsAt])

    const handleBid = async () => {
        if (!token) { toast.error('Please log in to place a bid'); return }
        const amount = Number(bidAmount)
        if (!amount || isNaN(amount)) { toast.error('Enter a valid bid amount'); return }
        setBidding(true)
        try {
            const res = await axios.post(base + `/api/auction/bid/${id}`, { amount }, { headers: { token } })
            if (res?.data?.success) {
                toast.success('Bid placed! 🎉')
                setAuction(res.data.auction)
                setBidAmount('')
            } else {
                toast.error(res?.data?.message || 'Bid failed')
            }
        } catch (e) {
            toast.error(e?.response?.data?.message || 'Bid failed')
        } finally { setBidding(false) }
    }

    if (loading) {
        return (
            <div className='min-h-screen flex items-center justify-center'>
                <div className='w-12 h-12 rounded-full border-4 border-amber-400 border-t-transparent animate-spin' />
            </div>
        )
    }

    if (!auction) {
        return (
            <div className='min-h-screen flex flex-col items-center justify-center text-center px-4'>
                <div className='text-6xl mb-4'>❌</div>
                <p className='text-gray-600 font-semibold text-xl'>Auction not found.</p>
                <Link to='/auctions' className='mt-4 text-amber-600 hover:underline font-medium'>← Back to Auctions</Link>
            </div>
        )
    }

    const msLeft = new Date(auction.endsAt).getTime() - now
    const isActive = auction.status === 'active' && msLeft > 0
    const isSold = auction.status === 'sold'
    const sortedBids = [...auction.bids].sort((a, b) => b.amount - a.amount)

    return (
        <div className='max-w-5xl mx-auto px-4 py-12'>
            {/* Breadcrumb */}
            <Link to='/auctions' className='inline-flex items-center gap-1 text-sm text-amber-600 hover:text-amber-700 font-medium mb-8 transition'>
                ← Back to Auctions
            </Link>

            <div className='grid grid-cols-1 lg:grid-cols-2 gap-10'>

                {/* Left: Image */}
                <div className='rounded-3xl overflow-hidden border border-gray-100 shadow-xl bg-white'>
                    {auction.imageUrl
                        ? <img src={auction.imageUrl} alt={auction.title} className='w-full h-full object-cover' style={{ minHeight: '360px', maxHeight: '480px' }} />
                        : <div className='w-full flex items-center justify-center' style={{ minHeight: '360px' }}><span className='text-8xl'>🏺</span></div>
                    }
                </div>

                {/* Right: Info + Bidding */}
                <div className='flex flex-col gap-6'>

                    {/* Status badge */}
                    <div>
                        {isSold
                            ? <span className='inline-block px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full border border-green-200'>🏆 Sold</span>
                            : isActive
                                ? <span className='inline-block px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full border border-amber-200 animate-pulse'>🔨 Live Auction</span>
                                : <span className='inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-full border border-gray-200'>⏰ Ended</span>
                        }
                    </div>

                    <h1 className='text-3xl font-extrabold text-gray-900 leading-tight'>{auction.title}</h1>
                    {auction.description && <p className='text-gray-500 leading-relaxed'>{auction.description}</p>}

                    {/* Bid stats */}
                    <div className='grid grid-cols-2 gap-4'>
                        <div className='bg-amber-50 rounded-2xl p-4 border border-amber-100'>
                            <p className='text-xs text-amber-600 font-semibold uppercase tracking-wider mb-1'>Current Bid</p>
                            <p className='text-3xl font-extrabold text-amber-700'>₹{auction.currentBid.toLocaleString('en-IN')}</p>
                            <p className='text-xs text-amber-500 mt-1'>(Starting: ₹{auction.startingBid.toLocaleString('en-IN')})</p>
                        </div>
                        <div className={`rounded-2xl p-4 border ${isActive ? 'bg-red-50 border-red-100' : 'bg-gray-50 border-gray-100'}`}>
                            <p className='text-xs font-semibold uppercase tracking-wider mb-1 ${isActive ? "text-red-600" : "text-gray-500"}'>
                                {isActive ? 'Ends In' : 'Ended'}
                            </p>
                            <p className={`text-2xl font-extrabold ${isActive ? 'text-red-600' : 'text-gray-400'}`}>
                                {isActive ? formatCountdown(msLeft) : new Date(auction.endsAt).toLocaleDateString()}
                            </p>
                            <p className='text-xs text-gray-400 mt-1'>{auction.bids.length} bid{auction.bids.length !== 1 ? 's' : ''} placed</p>
                        </div>
                    </div>

                    {/* Winner banner */}
                    {isSold && (
                        <div className='bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-4 text-white'>
                            <p className='text-sm font-semibold opacity-80'>Auction Winner</p>
                            <p className='text-xl font-extrabold mt-0.5'>🏆 {auction.winnerName}</p>
                            <p className='text-sm opacity-75 mt-1'>Winning bid: ₹{auction.currentBid.toLocaleString('en-IN')}</p>
                        </div>
                    )}

                    {/* Bidding form */}
                    {isActive && (
                        <div className='bg-white rounded-2xl border border-amber-200 p-5 shadow-sm'>
                            <p className='text-sm font-bold text-gray-700 mb-3'>Place Your Bid</p>
                            <div className='flex gap-3'>
                                <div className='relative flex-1'>
                                    <span className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold'>₹</span>
                                    <input
                                        type='number'
                                        min={auction.currentBid + 1}
                                        value={bidAmount}
                                        onChange={e => setBidAmount(e.target.value)}
                                        placeholder={`Min ₹${auction.currentBid + 1}`}
                                        className='w-full pl-8 pr-3 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 transition'
                                    />
                                </div>
                                <button
                                    onClick={handleBid}
                                    disabled={bidding || !bidAmount}
                                    className='px-6 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-amber-200'
                                >
                                    {bidding ? <><span className='w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin inline-block' />Bidding…</> : '🔨 Bid Now'}
                                </button>
                            </div>
                            {!token && <p className='text-xs text-gray-400 mt-2'>👋 <Link to='/login' className='text-amber-600 font-semibold hover:underline'>Log in</Link> to place a bid</p>}
                        </div>
                    )}

                </div>
            </div>

            {/* Bid History */}
            {sortedBids.length > 0 && (
                <div className='mt-12'>
                    <h2 className='text-xl font-extrabold text-gray-900 mb-4'>📋 Bid History</h2>
                    <div className='bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden'>
                        <table className='w-full text-sm'>
                            <thead>
                                <tr className='bg-amber-50 border-b border-amber-100'>
                                    <th className='text-left px-6 py-3 font-semibold text-amber-700 uppercase tracking-wider text-xs'>Rank</th>
                                    <th className='text-left px-6 py-3 font-semibold text-amber-700 uppercase tracking-wider text-xs'>Bidder</th>
                                    <th className='text-left px-6 py-3 font-semibold text-amber-700 uppercase tracking-wider text-xs'>Amount</th>
                                    <th className='text-left px-6 py-3 font-semibold text-amber-700 uppercase tracking-wider text-xs'>Time</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedBids.map((b, i) => (
                                    <tr key={b._id} className={`border-b border-gray-50 ${i === 0 ? 'bg-green-50' : 'hover:bg-gray-50'} transition`}>
                                        <td className='px-6 py-3 font-bold text-gray-600'>{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</td>
                                        <td className='px-6 py-3 font-medium text-gray-800'>{b.userName || 'Anonymous'}</td>
                                        <td className='px-6 py-3 font-extrabold text-amber-600'>₹{Number(b.amount).toLocaleString('en-IN')}</td>
                                        <td className='px-6 py-3 text-gray-400'>{new Date(b.bidAt).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AuctionDetail
