import React, { useState, useEffect, useMemo } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { backendUrl } from '../App'

/* ── helpers ─────────────────────────────────── */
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

const statusBadge = (auction, now) => {
    if (auction.status === 'sold') return { label: '🏆 Sold', cls: 'bg-green-100 text-green-700 border-green-200' }
    if (auction.status === 'unsold') return { label: '❌ Unsold', cls: 'bg-gray-100 text-gray-600 border-gray-200' }
    if (new Date(auction.endsAt).getTime() < now) return { label: '⏰ Ended', cls: 'bg-red-100 text-red-600 border-red-200' }
    return { label: '🔨 Active', cls: 'bg-amber-100 text-amber-700 border-amber-200' }
}

const EMPTY = { title: '', description: '', imageUrl: '', startingBid: '', endsAt: '' }

/* ═══════════════════════════════════════════════ */
const Auctions = ({ token }) => {
    const [auctions, setAuctions] = useState([])
    const [now, setNow] = useState(Date.now())
    const [form, setForm] = useState(EMPTY)
    const [editId, setEditId] = useState(null)
    const [showForm, setShowForm] = useState(false)
    const [saving, setSaving] = useState(false)

    const base = useMemo(() => backendUrl?.replace(/\/$/, '') || 'http://localhost:4000', [])

    // Live countdown
    useEffect(() => {
        const t = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(t)
    }, [])

    const fetchAuctions = async () => {
        try {
            const res = await axios.get(base + '/api/auction/list')
            if (res?.data?.success) setAuctions(res.data.auctions)
        } catch (e) { console.error(e) }
    }
    useEffect(() => { fetchAuctions() }, [])

    const handleSave = async () => {
        if (!form.title || !form.startingBid || !form.endsAt) {
            toast.error('Title, Starting Bid and End Date are required')
            return
        }
        setSaving(true)
        try {
            const payload = {
                title: form.title,
                description: form.description,
                imageUrl: form.imageUrl,
                startingBid: Number(form.startingBid),
                endsAt: form.endsAt
            }
            const res = editId
                ? await axios.put(base + `/api/auction/update/${editId}`, payload, { headers: { token } })
                : await axios.post(base + '/api/auction/create', payload, { headers: { token } })
            if (res?.data?.success) {
                toast.success(editId ? 'Auction updated' : 'Auction created')
                setShowForm(false)
                setEditId(null)
                setForm(EMPTY)
                fetchAuctions()
            } else {
                toast.error(res?.data?.message || 'Save failed')
            }
        } catch (e) {
            toast.error(e?.response?.data?.message || 'Save failed')
        } finally { setSaving(false) }
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this auction?')) return
        try {
            const res = await axios.delete(base + `/api/auction/delete/${id}`, { headers: { token } })
            if (res?.data?.success) { toast.success('Deleted'); fetchAuctions() }
            else toast.error(res?.data?.message)
        } catch (e) { toast.error('Delete failed') }
    }

    const handleClose = async (id) => {
        if (!window.confirm('Close and finalize this auction?')) return
        try {
            const res = await axios.post(base + `/api/auction/close/${id}`, {}, { headers: { token } })
            if (res?.data?.success) { toast.success('Auction closed'); fetchAuctions() }
            else toast.error(res?.data?.message)
        } catch (e) { toast.error('Close failed') }
    }

    const startEdit = (a) => {
        const localEndsAt = new Date(a.endsAt).toISOString().slice(0, 16)
        setForm({ title: a.title, description: a.description || '', imageUrl: a.imageUrl || '', startingBid: a.startingBid, endsAt: localEndsAt })
        setEditId(a._id)
        setShowForm(true)
    }

    return (
        <div className='min-h-screen'>
            {/* Header */}
            <div className='flex items-center justify-between mb-8'>
                <div>
                    <h1 className='text-2xl font-extrabold text-gray-900 flex items-center gap-2'>🔨 Auctions</h1>
                    <p className='text-sm text-gray-500 mt-1'>Manage handmade product auctions</p>
                </div>
                <button
                    onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(true) }}
                    className='px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold text-sm shadow hover:opacity-90 transition'
                >
                    + Create Auction
                </button>
            </div>

            {/* Create / Edit Form */}
            {showForm && (
                <div className='bg-white rounded-2xl border border-amber-100 shadow-lg p-6 mb-8'>
                    <h2 className='font-bold text-gray-800 mb-4'>{editId ? '✏️ Edit Auction' : '➕ New Auction'}</h2>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                        <div>
                            <label className='text-xs font-semibold text-gray-500 uppercase tracking-wider'>Title *</label>
                            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                className='w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-amber-400'
                                placeholder='Rare Handcrafted Sculpture' />
                        </div>
                        <div>
                            <label className='text-xs font-semibold text-gray-500 uppercase tracking-wider'>Image URL</label>
                            <input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))}
                                className='w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-amber-400'
                                placeholder='https://...' />
                        </div>
                        <div>
                            <label className='text-xs font-semibold text-gray-500 uppercase tracking-wider'>Starting Bid (₹) *</label>
                            <input type='number' min={0} value={form.startingBid} onChange={e => setForm(f => ({ ...f, startingBid: e.target.value }))}
                                className='w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-amber-400'
                                placeholder='500' />
                        </div>
                        <div>
                            <label className='text-xs font-semibold text-gray-500 uppercase tracking-wider'>Auction Ends At *</label>
                            <input type='datetime-local' value={form.endsAt} onChange={e => setForm(f => ({ ...f, endsAt: e.target.value }))}
                                className='w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-amber-400' />
                        </div>
                        <div className='md:col-span-2'>
                            <label className='text-xs font-semibold text-gray-500 uppercase tracking-wider'>Description</label>
                            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                rows={3} className='w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none'
                                placeholder='Describe the handcrafted item...' />
                        </div>
                    </div>
                    <div className='flex gap-3 mt-5'>
                        <button onClick={handleSave} disabled={saving}
                            className='px-6 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold text-sm disabled:opacity-50 hover:opacity-90 transition'>
                            {saving ? 'Saving…' : editId ? 'Update' : 'Create'}
                        </button>
                        <button onClick={() => { setShowForm(false); setEditId(null); setForm(EMPTY) }}
                            className='px-6 py-2 rounded-xl border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 transition'>
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Auctions Table */}
            {auctions.length === 0 ? (
                <div className='bg-amber-50 rounded-2xl border border-amber-100 py-16 text-center'>
                    <div className='text-5xl mb-3'>🔨</div>
                    <p className='text-gray-600 font-medium'>No auctions yet. Create one!</p>
                </div>
            ) : (
                <div className='space-y-4'>
                    {auctions.map(a => {
                        const badge = statusBadge(a, now)
                        const msLeft = new Date(a.endsAt).getTime() - now
                        const isActive = a.status === 'active' && msLeft > 0
                        return (
                            <div key={a._id} className='bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center'>
                                {/* Image */}
                                <div className='w-20 h-20 rounded-xl overflow-hidden bg-amber-50 border border-amber-100 flex-shrink-0 flex items-center justify-center'>
                                    {a.imageUrl
                                        ? <img src={a.imageUrl} alt={a.title} className='w-full h-full object-cover' />
                                        : <span className='text-3xl'>🏺</span>}
                                </div>
                                {/* Info */}
                                <div className='flex-1 min-w-0'>
                                    <div className='flex items-center gap-2 flex-wrap mb-1'>
                                        <p className='font-bold text-gray-900 truncate'>{a.title}</p>
                                        <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${badge.cls}`}>{badge.label}</span>
                                    </div>
                                    <div className='flex flex-wrap gap-4 text-sm text-gray-600 mt-1'>
                                        <span>Starting: <b>₹{a.startingBid}</b></span>
                                        <span>Current Bid: <b className='text-amber-600'>₹{a.currentBid}</b></span>
                                        <span>Bids: <b>{a.bids.length}</b></span>
                                        <span>{isActive ? '⏳ Ends in: ' : '📅 Ended: '}
                                            <b className={isActive ? 'text-red-500' : 'text-gray-400'}>
                                                {isActive ? formatCountdown(msLeft) : new Date(a.endsAt).toLocaleString()}
                                            </b>
                                        </span>
                                        {a.winnerName && <span>🏆 Winner: <b className='text-green-700'>{a.winnerName}</b></span>}
                                    </div>
                                </div>
                                {/* Actions */}
                                <div className='flex gap-2 flex-shrink-0'>
                                    <button onClick={() => startEdit(a)} className='px-3 py-1.5 text-xs rounded-lg border border-gray-300 hover:bg-gray-50 font-medium transition'>Edit</button>
                                    {isActive && (
                                        <button onClick={() => handleClose(a._id)} className='px-3 py-1.5 text-xs rounded-lg border border-green-300 text-green-700 hover:bg-green-50 font-medium transition'>Close</button>
                                    )}
                                    <button onClick={() => handleDelete(a._id)} className='px-3 py-1.5 text-xs rounded-lg border border-red-200 text-red-500 hover:bg-red-50 font-medium transition'>Delete</button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default Auctions
