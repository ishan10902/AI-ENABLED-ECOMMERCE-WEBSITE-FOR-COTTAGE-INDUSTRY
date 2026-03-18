import React, { useEffect, useState, useMemo } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

/* ── helpers ───────────────────────────────────────── */
const formatCountdown = (ms) => {
    if (ms <= 0) return 'Ended'
    const s = Math.floor(ms / 1000)
    const d = Math.floor(s / 86400)
    const h = Math.floor((s % 86400) / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = s % 60
    const pad = (n) => String(n).padStart(2, '0')
    return (d > 0 ? `${d}d ` : '') + `${pad(h)}:${pad(m)}:${pad(sec)}`
}

const getStatus = (auction, now) => {
    if (auction.status === 'sold') return { label: '🏆 Sold', color: 'from-green-500 to-emerald-500' }
    if (auction.status === 'unsold') return { label: 'Unsold', color: 'from-gray-400 to-gray-500' }
    if (new Date(auction.endsAt).getTime() <= now) return { label: '⏰ Ended', color: 'from-red-500 to-rose-500' }
    return { label: '🔨 Live Bid', color: 'from-amber-500 to-orange-500' }
}

/* ═══════════════════════════════════════════════════ */
const Auctions = () => {
    const [auctions, setAuctions] = useState([])
    const [loading, setLoading] = useState(true)
    const [now, setNow] = useState(Date.now())

    const backendBaseUrl = useMemo(() =>
        import.meta.env.VITE_BACKEND_URL?.replace(/\/$/, '') || 'http://localhost:4000', [])

    useEffect(() => {
        const t = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(t)
    }, [])

    useEffect(() => {
        const fetch = async () => {
            try {
                const res = await axios.get(backendBaseUrl + '/api/auction/list')
                if (res?.data?.success) setAuctions(res.data.auctions)
            } catch (e) { console.error(e) }
            finally { setLoading(false) }
        }
        fetch()
    }, [backendBaseUrl])

    return (
        <div className='overflow-hidden'>

            {/* ── Hero ─────────────────────────────────────── */}
            <section className='relative bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 py-20 px-6 text-center overflow-hidden'>
                <div className='absolute top-0 left-0 w-72 h-72 bg-amber-500 opacity-10 rounded-full -translate-x-1/2 -translate-y-1/2' />
                <div className='absolute bottom-0 right-0 w-96 h-96 bg-orange-400 opacity-10 rounded-full translate-x-1/3 translate-y-1/3' />
                <div className='relative z-10 max-w-3xl mx-auto'>
                    <span className='inline-block px-4 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold tracking-widest uppercase mb-6 border border-amber-500/30'>
                        🔨 Live Auctions
                    </span>
                    <h1 className='text-5xl md:text-6xl font-extrabold text-white leading-tight mb-5'>
                        Bid on{' '}
                        <span className='bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent'>
                            Rare Crafts
                        </span>
                    </h1>
                    <p className='text-stone-300 text-lg md:text-xl leading-relaxed max-w-xl mx-auto'>
                        One-of-a-kind handmade masterpieces up for auction. Bid now before the timer runs out!
                    </p>
                </div>
            </section>

            {/* ── Auction Grid ─────────────────────────────── */}
            <div className='max-w-7xl mx-auto px-6 py-16'>

                {loading ? (
                    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
                        {[1, 2, 3].map(i => (
                            <div key={i} className='bg-white rounded-3xl overflow-hidden shadow-md animate-pulse'>
                                <div className='w-full aspect-[4/3] bg-amber-100' />
                                <div className='p-5 flex flex-col gap-3'>
                                    <div className='h-4 bg-gray-200 rounded-full w-3/4' />
                                    <div className='h-3 bg-gray-100 rounded-full w-1/2' />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : auctions.length === 0 ? (
                    <div className='bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 rounded-3xl px-8 py-16 text-center'>
                        <div className='text-6xl mb-4'>🔨</div>
                        <p className='text-gray-600 font-semibold text-lg'>No auctions right now.</p>
                        <p className='text-sm text-gray-400 mt-1'>Check back soon — rare crafts go fast!</p>
                    </div>
                ) : (
                    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8'>
                        {auctions.map(a => {
                            const msLeft = new Date(a.endsAt).getTime() - now
                            const isActive = a.status === 'active' && msLeft > 0
                            const status = getStatus(a, now)
                            return (
                                <Link
                                    to={`/auctions/${a._id}`}
                                    key={a._id}
                                    className='group block bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl border border-gray-100 transition-all duration-500 hover:-translate-y-2'
                                >
                                    {/* Image */}
                                    <div className='relative w-full aspect-[4/3] bg-amber-50 overflow-hidden'>
                                        {a.imageUrl
                                            ? <img src={a.imageUrl} alt={a.title} className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500' />
                                            : <div className='w-full h-full flex items-center justify-center'><span className='text-6xl'>🏺</span></div>
                                        }
                                        {/* Status badge */}
                                        <span className={`absolute top-3 left-3 px-3 py-1 text-xs font-bold text-white rounded-full bg-gradient-to-r ${status.color} shadow`}>
                                            {status.label}
                                        </span>
                                    </div>

                                    {/* Card body */}
                                    <div className='p-5'>
                                        <h3 className='font-extrabold text-gray-900 text-lg truncate mb-1'>{a.title}</h3>
                                        {a.description && <p className='text-sm text-gray-500 line-clamp-2 mb-3'>{a.description}</p>}

                                        {/* Bid info */}
                                        <div className='flex items-center justify-between mb-3'>
                                            <div>
                                                <p className='text-xs text-gray-400 font-medium uppercase tracking-wider'>Current Bid</p>
                                                <p className='text-2xl font-extrabold text-amber-600'>₹{a.currentBid.toLocaleString('en-IN')}</p>
                                            </div>
                                            <div className='text-right'>
                                                <p className='text-xs text-gray-400 font-medium uppercase tracking-wider'>Bids</p>
                                                <p className='text-lg font-bold text-gray-700'>{a.bids.length}</p>
                                            </div>
                                        </div>

                                        {/* Countdown */}
                                        <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold ${isActive ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-500'}`}>
                                            <span>{isActive ? '⏳' : '⏰'}</span>
                                            <span>{isActive ? `Ends in: ${formatCountdown(msLeft)}` : `Ended: ${new Date(a.endsAt).toLocaleDateString()}`}</span>
                                        </div>

                                        {/* Winner */}
                                        {a.winnerName && (
                                            <div className='mt-3 px-4 py-2 bg-green-50 rounded-xl text-sm text-green-700 font-semibold'>
                                                🏆 Won by: {a.winnerName}
                                            </div>
                                        )}

                                        {/* CTA */}
                                        {isActive && (
                                            <div className='mt-3 w-full py-2.5 rounded-xl text-sm font-bold text-center text-white bg-gradient-to-r from-amber-500 to-orange-500 group-hover:shadow-lg group-hover:shadow-amber-200 transition-all duration-300'>
                                                Place a Bid →
                                            </div>
                                        )}
                                    </div>

                                    {/* Bottom hover accent */}
                                    <div className='h-1 w-0 group-hover:w-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500' />
                                </Link>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}

export default Auctions
