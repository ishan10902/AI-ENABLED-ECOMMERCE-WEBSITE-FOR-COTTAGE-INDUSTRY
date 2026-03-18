import React, { useContext, useEffect, useRef, useState, useCallback } from 'react'
import { ShopContext } from '../context/ShopContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { Gift, Clock, Copy, Check, RefreshCw, Sparkles, Tag } from 'lucide-react'

// ─── Wheel config ────────────────────────────────────────────────────────────
const SEGMENTS = [
    { label: '5% Off', color: '#7C3AED', textColor: '#fff', emoji: '💜' },
    { label: '10% Off', color: '#EC4899', textColor: '#fff', emoji: '🎀' },
    { label: 'Better Luck\nNext Time', color: '#6B7280', textColor: '#fff', emoji: '🍀' },
    { label: '15% Off', color: '#F59E0B', textColor: '#fff', emoji: '⭐' },
    { label: 'Free Shipping', color: '#10B981', textColor: '#fff', emoji: '🚚' },
]

const TOTAL = SEGMENTS.length
const ARC = (2 * Math.PI) / TOTAL

// Map backend rewardIndex → segment index (SEGMENTS order matches REWARDS in controller)
// controller REWARDS: 0=5%Off, 1=10%Off, 2=15%Off, 3=FreeShipping, 4=BetterLuck
// SEGMENTS: 0=5%Off, 1=10%Off, 2=BetterLuck, 3=15%Off, 4=FreeShipping
const REWARD_TO_SEGMENT = [0, 1, 3, 4, 2]

function drawWheel(canvas, rotation) {
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height
    const cx = W / 2
    const cy = H / 2
    const R = Math.min(cx, cy) - 10
    ctx.clearRect(0, 0, W, H)

    // Outer glow ring
    const glowGradient = ctx.createRadialGradient(cx, cy, R - 4, cx, cy, R + 8)
    glowGradient.addColorStop(0, 'rgba(167,139,250,0.8)')
    glowGradient.addColorStop(1, 'rgba(167,139,250,0)')
    ctx.beginPath()
    ctx.arc(cx, cy, R + 4, 0, 2 * Math.PI)
    ctx.fillStyle = glowGradient
    ctx.fill()

    for (let i = 0; i < TOTAL; i++) {
        const startAngle = rotation + i * ARC
        const endAngle = startAngle + ARC
        const seg = SEGMENTS[i]

        // Segment fill
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.arc(cx, cy, R, startAngle, endAngle)
        ctx.closePath()
        ctx.fillStyle = seg.color
        ctx.fill()

        // Segment border
        ctx.strokeStyle = 'rgba(255,255,255,0.4)'
        ctx.lineWidth = 2
        ctx.stroke()

        // Radial gradient overlay for shine
        const midAngle = startAngle + ARC / 2
        const gradX = cx + Math.cos(midAngle) * R * 0.55
        const gradY = cy + Math.sin(midAngle) * R * 0.55
        const shine = ctx.createRadialGradient(gradX, gradY, 0, gradX, gradY, R * 0.5)
        shine.addColorStop(0, 'rgba(255,255,255,0.18)')
        shine.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.arc(cx, cy, R, startAngle, endAngle)
        ctx.closePath()
        ctx.fillStyle = shine
        ctx.fill()

        // Label text
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(midAngle)
        ctx.textAlign = 'right'
        ctx.fillStyle = seg.textColor
        ctx.font = `bold ${W < 340 ? 10 : 12}px system-ui, sans-serif`
        ctx.shadowColor = 'rgba(0,0,0,0.4)'
        ctx.shadowBlur = 4

        const lines = seg.label.split('\n')
        const lineH = 16
        const textR = R - 14
        lines.forEach((line, li) => {
            const offsetY = (li - (lines.length - 1) / 2) * lineH
            ctx.fillText(line, textR, offsetY + 4)
        })

        // Emoji
        ctx.font = `${W < 340 ? 14 : 16}px system-ui`
        ctx.shadowBlur = 0
        ctx.fillText(seg.emoji, textR - (ctx.measureText(lines[0]).width + 10), 6)
        ctx.restore()
    }

    // Center hub
    const hubGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 28)
    hubGrad.addColorStop(0, '#fff')
    hubGrad.addColorStop(1, '#e0e7ff')
    ctx.beginPath()
    ctx.arc(cx, cy, 26, 0, 2 * Math.PI)
    ctx.fillStyle = hubGrad
    ctx.fill()
    ctx.strokeStyle = '#a78bfa'
    ctx.lineWidth = 3
    ctx.stroke()

    // Hub icon (star)
    ctx.fillStyle = '#7C3AED'
    ctx.font = '18px system-ui'
    ctx.textAlign = 'center'
    ctx.fillText('✨', cx, cy + 7)
}

// Pointer triangle (top-center)
function Pointer() {
    return (
        <div style={{
            position: 'absolute',
            top: -2,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 0,
            height: 0,
            borderLeft: '14px solid transparent',
            borderRight: '14px solid transparent',
            borderTop: '36px solid #7C3AED',
            filter: 'drop-shadow(0 2px 6px rgba(124,58,237,0.6))',
            zIndex: 10
        }} />
    )
}

// ─── Confetti burst ───────────────────────────────────────────────────────────
function Confetti({ active }) {
    const dots = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        color: ['#7C3AED', '#EC4899', '#F59E0B', '#10B981', '#3B82F6'][i % 5],
        x: 40 + Math.random() * 20,
        delay: Math.random() * 0.4,
        dur: 0.8 + Math.random() * 0.6
    }))

    if (!active) return null
    return (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', borderRadius: 'inherit' }}>
            {dots.map(d => (
                <div key={d.id} style={{
                    position: 'absolute',
                    top: `${d.x}%`,
                    left: `${Math.random() * 100}%`,
                    width: 8, height: 8,
                    borderRadius: 2,
                    background: d.color,
                    animation: `confettiFall ${d.dur}s ${d.delay}s ease-in both`
                }} />
            ))}
            <style>{`@keyframes confettiFall{from{transform:translateY(-60px) rotate(0deg);opacity:1}to{transform:translateY(200px) rotate(720deg);opacity:0}}`}</style>
        </div>
    )
}

// ─── Countdown display ────────────────────────────────────────────────────────
function useCountdown(targetDate) {
    const [timeLeft, setTimeLeft] = useState(null)
    useEffect(() => {
        if (!targetDate) return
        const tick = () => {
            const diff = new Date(targetDate) - new Date()
            if (diff <= 0) { setTimeLeft(null); return }
            const d = Math.floor(diff / 86400000)
            const h = Math.floor((diff % 86400000) / 3600000)
            const m = Math.floor((diff % 3600000) / 60000)
            const s = Math.floor((diff % 60000) / 1000)
            setTimeLeft({ d, h, m, s })
        }
        tick()
        const id = setInterval(tick, 1000)
        return () => clearInterval(id)
    }, [targetDate])
    return timeLeft
}

// ─── Main component ───────────────────────────────────────────────────────────
const SpinWheel = () => {
    const { backendUrl, token, navigate } = useContext(ShopContext)
    const canvasRef = useRef(null)
    const rafRef = useRef(null)
    const rotationRef = useRef(-Math.PI / 2) // start with segment 0 at top

    const [spinning, setSpinning] = useState(false)
    const [canSpin, setCanSpin] = useState(false)
    const [nextSpinAt, setNextSpinAt] = useState(null)
    const [coupons, setCoupons] = useState([])
    const [loadingInit, setLoadingInit] = useState(true)

    // Modal state
    const [modal, setModal] = useState(null) // { reward, coupon }
    const [showConfetti, setShowConfetti] = useState(false)
    const [copiedCode, setCopiedCode] = useState(null)

    const timeLeft = useCountdown(nextSpinAt)

    // Redirect if not logged in
    useEffect(() => {
        if (!token) navigate('/login')
    }, [token, navigate])

    // Initial data load
    useEffect(() => {
        const load = async () => {
            if (!token) return
            try {
                const res = await axios.get(backendUrl + '/api/spin/coupons', { headers: { token } })
                if (res?.data?.success) {
                    setCanSpin(res.data.canSpin)
                    setNextSpinAt(res.data.nextSpinAt || null)
                    setCoupons(res.data.coupons || [])
                }
            } catch (err) {
                console.error(err)
                toast.error('Failed to load spin data')
            } finally {
                setLoadingInit(false)
            }
        }
        load()
    }, [backendUrl, token])

    // Draw wheel on mount and whenever rotation changes
    const redraw = useCallback(() => {
        if (canvasRef.current) drawWheel(canvasRef.current, rotationRef.current)
    }, [])

    useEffect(() => {
        redraw()
    }, [redraw])

    const handleSpin = async () => {
        if (spinning || !canSpin) return
        setSpinning(true)
        try {
            const res = await axios.post(backendUrl + '/api/spin/spin', {}, { headers: { token } })
            if (!res?.data?.success) {
                if (res?.data?.cooldown) {
                    setCanSpin(false)
                    setNextSpinAt(res.data.nextSpinAt)
                    toast.info('You already spun this week!')
                } else {
                    toast.error(res?.data?.message || 'Spin failed')
                }
                setSpinning(false)
                return
            }

            const { rewardIndex, reward, coupon } = res.data
            const targetSegIndex = REWARD_TO_SEGMENT[rewardIndex] ?? 0

            // Calculate target rotation: spin 8 full rotations + align target segment to top
            // Segment i is at angle: i * ARC (measured from -PI/2 start)
            // We want segment targetSegIndex at top (i.e. at -PI/2 from positive x-axis)
            const segMidAngle = targetSegIndex * ARC + ARC / 2  // mid of segment from 0
            const extraSpins = 8 * 2 * Math.PI
            // current rotation offset
            const currentRot = rotationRef.current
            // We want final rotation such that segMidAngle + finalRot = -PI/2 (top)
            let finalSegOffset = -Math.PI / 2 - segMidAngle
            // ensure we always spin forward a lot
            const fullFinal = currentRot + extraSpins + ((finalSegOffset - currentRot) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI)

            const duration = 4500
            const startTime = performance.now()
            const startRot = currentRot

            const animate = (now) => {
                const elapsed = now - startTime
                const t = Math.min(elapsed / duration, 1)
                // ease-out cubic
                const eased = 1 - Math.pow(1 - t, 3)
                rotationRef.current = startRot + (fullFinal - startRot) * eased
                redraw()
                if (t < 1) {
                    rafRef.current = requestAnimationFrame(animate)
                } else {
                    rotationRef.current = fullFinal
                    redraw()
                    setSpinning(false)
                    setCanSpin(false)
                    setNextSpinAt(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString())

                    if (coupon) {
                        setCoupons(prev => [...prev, coupon])
                        setShowConfetti(true)
                        setTimeout(() => setShowConfetti(false), 2500)
                    }
                    setModal({ reward, coupon })
                }
            }
            rafRef.current = requestAnimationFrame(animate)
        } catch (err) {
            console.error(err)
            toast.error(err.message)
            setSpinning(false)
        }
    }

    const copyCode = (code) => {
        navigator.clipboard.writeText(code)
        setCopiedCode(code)
        setTimeout(() => setCopiedCode(null), 2000)
        toast.success('Coupon code copied!')
    }

    if (loadingInit) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <RefreshCw className="animate-spin text-purple-600 w-9 h-9" />
                    <p className="text-gray-500">Loading your lucky wheel…</p>
                </div>
            </div>
        )
    }

    const isWin = modal?.coupon !== null && modal?.coupon !== undefined

    return (
        <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#f5f3ff 0%,#faf5ff 50%,#fff7ed 100%)', padding: '40px 16px' }}>
            <style>{`
        @keyframes pulse-ring{0%{box-shadow:0 0 0 0 rgba(124,58,237,0.4)}70%{box-shadow:0 0 0 18px rgba(124,58,237,0)}100%{box-shadow:0 0 0 0 rgba(124,58,237,0)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
        @keyframes scaleIn{from{opacity:0;transform:scale(0.6)}to{opacity:1;transform:scale(1)}}
        @keyframes shimmer{0%{background-position:200%}100%{background-position:-200%}}
        .spin-btn{animation:pulse-ring 2s infinite}
        .spin-btn:disabled{animation:none}
        .modal-box{animation:scaleIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both}
        .coupon-card{animation:fadeUp 0.4s ease both}
      `}</style>

            <div style={{ maxWidth: 900, margin: '0 auto' }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: 'linear-gradient(135deg,#7C3AED,#EC4899)', borderRadius: 99, padding: '8px 24px', color: '#fff', fontWeight: 700, fontSize: 13, letterSpacing: 1, marginBottom: 16 }}>
                        <Sparkles size={16} /> WEEKLY LUCKY WHEEL <Sparkles size={16} />
                    </div>
                    <h1 style={{ fontSize: 'clamp(28px,5vw,48px)', fontWeight: 900, background: 'linear-gradient(135deg,#7C3AED,#EC4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1.1, marginBottom: 10 }}>
                        Spin &amp; Win Rewards!
                    </h1>
                    <p style={{ color: '#6b7280', fontSize: 15 }}>One free spin every week. Win exclusive discounts &amp; perks!</p>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40, justifyContent: 'center', alignItems: 'flex-start' }}>
                    {/* Wheel column */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
                        {/* Wheel container */}
                        <div style={{ position: 'relative', display: 'inline-block' }}>
                            <Pointer />
                            <div style={{
                                borderRadius: '50%',
                                boxShadow: '0 0 60px rgba(124,58,237,0.25), 0 20px 60px rgba(0,0,0,0.12)',
                                background: '#fff',
                                padding: 6,
                                position: 'relative'
                            }}>
                                <Confetti active={showConfetti} />
                                <canvas
                                    ref={canvasRef}
                                    width={340}
                                    height={340}
                                    style={{ borderRadius: '50%', display: 'block' }}
                                />
                            </div>
                        </div>

                        {/* Spin / Cooldown */}
                        {canSpin ? (
                            <button
                                onClick={handleSpin}
                                disabled={spinning}
                                className="spin-btn"
                                style={{
                                    background: spinning ? '#9ca3af' : 'linear-gradient(135deg,#7C3AED,#a855f7)',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 99,
                                    padding: '16px 52px',
                                    fontSize: 18,
                                    fontWeight: 800,
                                    cursor: spinning ? 'not-allowed' : 'pointer',
                                    letterSpacing: 1,
                                    transition: 'all 0.2s',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 10
                                }}
                            >
                                {spinning ? (
                                    <><RefreshCw size={20} style={{ animation: 'spin 0.7s linear infinite' }} /> Spinning…</>
                                ) : (
                                    <><Sparkles size={20} /> SPIN NOW</>
                                )}
                            </button>
                        ) : (
                            <div style={{
                                background: 'linear-gradient(135deg,#f3f4f6,#fff)',
                                border: '2px solid #e5e7eb',
                                borderRadius: 20,
                                padding: '20px 32px',
                                textAlign: 'center',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.06)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: '#7C3AED', fontWeight: 700, marginBottom: 12 }}>
                                    <Clock size={20} /> Next Spin Available In
                                </div>
                                {timeLeft ? (
                                    <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                                        {[['d', timeLeft.d], ['h', timeLeft.h], ['m', timeLeft.m], ['s', timeLeft.s]].map(([unit, val]) => (
                                            <div key={unit} style={{
                                                background: 'linear-gradient(135deg,#7C3AED,#a855f7)',
                                                borderRadius: 12,
                                                padding: '10px 14px',
                                                minWidth: 52,
                                                color: '#fff',
                                                textAlign: 'center'
                                            }}>
                                                <div style={{ fontSize: 24, fontWeight: 900, lineHeight: 1 }}>{String(val).padStart(2, '0')}</div>
                                                <div style={{ fontSize: 10, opacity: 0.8, marginTop: 2 }}>{unit.toUpperCase()}</div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p style={{ color: '#6b7280', fontSize: 13 }}>Calculating…</p>
                                )}
                                <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 10 }}>You already spun this week 🎉</p>
                            </div>
                        )}
                    </div>

                    {/* Coupons column */}
                    <div style={{ flex: '1 1 280px', minWidth: 260 }}>
                        <div style={{
                            background: '#fff',
                            borderRadius: 24,
                            padding: 28,
                            boxShadow: '0 8px 40px rgba(124,58,237,0.08)',
                            border: '1px solid #f3f0ff'
                        }}>
                            <h2 style={{ fontWeight: 800, fontSize: 18, color: '#1f2937', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Tag size={20} color="#7C3AED" /> My Coupons
                            </h2>

                            {coupons.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '30px 0', color: '#9ca3af' }}>
                                    <Gift size={40} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                                    <p style={{ fontSize: 14 }}>No coupons yet.<br />Spin the wheel to win!</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                    {[...coupons].reverse().map((c, i) => (
                                        <div key={c.code || i} className="coupon-card" style={{ animationDelay: `${i * 0.08}s` }}>
                                            <div style={{
                                                background: c.used
                                                    ? 'linear-gradient(135deg,#d1d5db 0%,#9ca3af 100%)'
                                                    : 'linear-gradient(135deg,#7C3AED 0%,#a855f7 100%)',
                                                borderRadius: 16,
                                                padding: '16px 18px',
                                                color: '#fff',
                                                position: 'relative',
                                                overflow: 'hidden',
                                                opacity: c.used ? 0.75 : 1
                                            }}>
                                                {/* Background shimmer */}
                                                <div style={{
                                                    position: 'absolute', inset: 0, opacity: 0.15,
                                                    backgroundImage: 'repeating-linear-gradient(45deg,transparent,transparent 10px,rgba(255,255,255,0.3) 10px,rgba(255,255,255,0.3) 20px)'
                                                }} />

                                                {/* Used badge */}
                                                {c.used && (
                                                    <div style={{
                                                        position: 'absolute', top: 10, right: 12,
                                                        background: 'rgba(0,0,0,0.35)',
                                                        borderRadius: 99, padding: '3px 10px',
                                                        fontSize: 11, fontWeight: 700, letterSpacing: 0.5,
                                                        display: 'flex', alignItems: 'center', gap: 4
                                                    }}>
                                                        <Check size={10} /> USED
                                                    </div>
                                                )}

                                                <div style={{ position: 'relative' }}>
                                                    <div style={{
                                                        fontWeight: 700, fontSize: 16, marginBottom: 4,
                                                        textDecoration: c.used ? 'line-through' : 'none',
                                                        opacity: c.used ? 0.7 : 1
                                                    }}>{c.reward}</div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,0,0,0.2)', borderRadius: 8, padding: '6px 10px', marginBottom: 6, width: 'fit-content' }}>
                                                        <span style={{
                                                            fontFamily: 'monospace', fontSize: 15, letterSpacing: 2, fontWeight: 700,
                                                            textDecoration: c.used ? 'line-through' : 'none',
                                                            opacity: c.used ? 0.6 : 1
                                                        }}>{c.code}</span>
                                                        {!c.used && (
                                                            <button
                                                                onClick={() => copyCode(c.code)}
                                                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fff', padding: 0, display: 'flex' }}
                                                            >
                                                                {copiedCode === c.code ? <Check size={16} /> : <Copy size={16} />}
                                                            </button>
                                                        )}
                                                    </div>
                                                    <div style={{ fontSize: 11, opacity: 0.75 }}>
                                                        {c.used
                                                            ? '✓ Redeemed successfully'
                                                            : c.expiresAt ? `Expires: ${new Date(c.expiresAt).toLocaleDateString()}` : ''}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* How it works */}
                            <div style={{ marginTop: 28, padding: '16px', background: '#f5f3ff', borderRadius: 14 }}>
                                <h3 style={{ fontSize: 13, fontWeight: 700, color: '#7C3AED', marginBottom: 10 }}>How It Works</h3>
                                {[
                                    ['🎡', 'Spin the wheel once per week'],
                                    ['🎁', 'Win a discount coupon'],
                                    ['🛍️', 'Apply at checkout for instant savings'],
                                    ['⏰', 'Coupons expire in 30 days'],
                                ].map(([icon, text]) => (
                                    <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#6b7280', marginBottom: 6 }}>
                                        <span>{icon}</span><span>{text}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Result Modal */}
            {modal && (
                <div
                    style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}
                    onClick={() => setModal(null)}
                >
                    <div
                        className="modal-box"
                        style={{ background: '#fff', borderRadius: 28, padding: 40, maxWidth: 420, width: '100%', textAlign: 'center', position: 'relative', overflow: 'hidden' }}
                        onClick={e => e.stopPropagation()}
                    >
                        <Confetti active={showConfetti} />
                        <div style={{ position: 'relative' }}>
                            {isWin ? (
                                <>
                                    <div style={{ fontSize: 64, marginBottom: 8 }}>🎉</div>
                                    <h2 style={{ fontSize: 26, fontWeight: 900, background: 'linear-gradient(135deg,#7C3AED,#EC4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8 }}>
                                        You Won!
                                    </h2>
                                    <p style={{ color: '#6b7280', marginBottom: 20, fontSize: 15 }}>Congratulations! Your reward:</p>
                                    <div style={{
                                        background: 'linear-gradient(135deg,#7C3AED,#a855f7)',
                                        borderRadius: 20,
                                        padding: '22px 28px',
                                        color: '#fff',
                                        marginBottom: 20
                                    }}>
                                        <div style={{ fontSize: 22, fontWeight: 900, marginBottom: 10 }}>{modal.reward}</div>
                                        <div style={{
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                                            background: 'rgba(0,0,0,0.2)', borderRadius: 12, padding: '10px 16px'
                                        }}>
                                            <span style={{ fontFamily: 'monospace', fontSize: 20, letterSpacing: 3, fontWeight: 700 }}>{modal.coupon?.code}</span>
                                            <button
                                                onClick={() => copyCode(modal.coupon?.code)}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fff' }}
                                            >
                                                {copiedCode === modal.coupon?.code ? <Check size={18} /> : <Copy size={18} />}
                                            </button>
                                        </div>
                                        {modal.coupon?.expiresAt && (
                                            <p style={{ fontSize: 11, opacity: 0.75, marginTop: 8 }}>Valid until {new Date(modal.coupon.expiresAt).toLocaleDateString()}</p>
                                        )}
                                    </div>
                                    <p style={{ fontSize: 12, color: '#9ca3af', marginBottom: 20 }}>
                                        Use this code at checkout to claim your discount!
                                    </p>
                                </>
                            ) : (
                                <>
                                    <div style={{ fontSize: 64, marginBottom: 8 }}>🍀</div>
                                    <h2 style={{ fontSize: 26, fontWeight: 900, color: '#374151', marginBottom: 8 }}>Better Luck Next Time!</h2>
                                    <p style={{ color: '#6b7280', marginBottom: 20, fontSize: 14 }}>
                                        Don't give up! Come back next week for another chance to win amazing rewards.
                                    </p>
                                </>
                            )}
                            <button
                                onClick={() => setModal(null)}
                                style={{
                                    background: 'linear-gradient(135deg,#7C3AED,#a855f7)',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 99,
                                    padding: '12px 36px',
                                    fontWeight: 700,
                                    fontSize: 15,
                                    cursor: 'pointer'
                                }}
                            >
                                {isWin ? '🛍️ Shop Now' : 'Got It'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default SpinWheel
