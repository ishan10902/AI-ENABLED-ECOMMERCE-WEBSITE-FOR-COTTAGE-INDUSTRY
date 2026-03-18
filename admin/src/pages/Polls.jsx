import React, { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { backendUrl } from '../App'
import { toast } from 'react-toastify'

const EMPTY_OPTION = { name: '', imageUrl: '' }

const Polls = ({ token }) => {
    const [polls, setPolls] = useState([])
    const [loading, setLoading] = useState(false)
    const [showForm, setShowForm] = useState(false)

    // form state
    const [question, setQuestion] = useState('')
    const [description, setDescription] = useState('')
    const [options, setOptions] = useState([{ ...EMPTY_OPTION }, { ...EMPTY_OPTION }])
    const [endsAt, setEndsAt] = useState('')
    const [saving, setSaving] = useState(false)

    const headers = { headers: { token } }

    const fetchPolls = useCallback(async () => {
        try {
            setLoading(true)
            const res = await axios.get(backendUrl + '/api/poll/list', headers)
            if (res.data.success) setPolls(res.data.polls)
        } catch (e) {
            toast.error('Failed to load polls')
        } finally {
            setLoading(false)
        }
    }, [token])

    useEffect(() => { fetchPolls() }, [fetchPolls])

    const addOption = () => {
        if (options.length < 6) setOptions(prev => [...prev, { ...EMPTY_OPTION }])
    }

    const removeOption = (i) => {
        if (options.length <= 2) return
        setOptions(prev => prev.filter((_, idx) => idx !== i))
    }

    const updateOption = (i, field, val) => {
        setOptions(prev => prev.map((o, idx) => idx === i ? { ...o, [field]: val } : o))
    }

    const resetForm = () => {
        setQuestion(''); setDescription(''); setOptions([{ ...EMPTY_OPTION }, { ...EMPTY_OPTION }]); setEndsAt('')
        setShowForm(false)
    }

    const handleCreate = async (e) => {
        e.preventDefault()
        const cleanOptions = options.filter(o => o.name.trim())
        if (cleanOptions.length < 2) { toast.error('Add at least 2 options'); return }
        try {
            setSaving(true)
            const res = await axios.post(backendUrl + '/api/poll/admin/create', {
                question, description, options: cleanOptions, endsAt: endsAt || undefined
            }, headers)
            if (res.data.success) {
                toast.success('Poll created!')
                resetForm()
                fetchPolls()
            } else {
                toast.error(res.data.message)
            }
        } catch (e) {
            toast.error(e?.response?.data?.message || e.message)
        } finally {
            setSaving(false)
        }
    }

    const handleClose = async (id) => {
        if (!window.confirm('Close this poll and declare a winner?')) return
        try {
            const res = await axios.put(backendUrl + `/api/poll/admin/close/${id}`, {}, headers)
            if (res.data.success) { toast.success('Poll closed — winner declared!'); fetchPolls() }
            else toast.error(res.data.message)
        } catch (e) {
            toast.error(e?.response?.data?.message || e.message)
        }
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this poll?')) return
        try {
            const res = await axios.delete(backendUrl + `/api/poll/admin/${id}`, headers)
            if (res.data.success) { toast.success('Deleted'); fetchPolls() }
            else toast.error(res.data.message)
        } catch (e) {
            toast.error(e?.response?.data?.message || e.message)
        }
    }

    const totalVotes = (poll) => poll.options.reduce((s, o) => s + o.votes.length, 0)

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-slate-100 p-6">

            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">🗳️ Community Polls</h2>
                    <p className="text-sm text-gray-400 mt-1">Let customers vote on upcoming products</p>
                </div>
                <button
                    onClick={() => setShowForm(v => !v)}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition shadow"
                >
                    {showForm ? '✕ Cancel' : '＋ New Poll'}
                </button>
            </div>

            {/* Create Form */}
            {showForm && (
                <form onSubmit={handleCreate} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-7 mb-8">
                    <h3 className="text-lg font-semibold text-gray-800 mb-5">Create New Poll</h3>

                    <div className="space-y-4">
                        <input
                            required
                            value={question}
                            onChange={e => setQuestion(e.target.value)}
                            placeholder="Poll question e.g. 'Which product should we launch next?'"
                            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                        />
                        <textarea
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            placeholder="Optional description…"
                            rows={2}
                            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                        />

                        <div>
                            <label className="text-sm font-medium text-gray-700 block mb-2">Voting Deadline (optional)</label>
                            <input
                                type="datetime-local"
                                value={endsAt}
                                onChange={e => setEndsAt(e.target.value)}
                                className="rounded-xl border border-gray-300 px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                            />
                        </div>

                        {/* Options */}
                        <div>
                            <label className="text-sm font-medium text-gray-700 block mb-3">Options</label>
                            <div className="space-y-3">
                                {options.map((opt, i) => (
                                    <div key={i} className="flex gap-3 items-center">
                                        <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                                        <input
                                            required={i < 2}
                                            value={opt.name}
                                            onChange={e => updateOption(i, 'name', e.target.value)}
                                            placeholder={`Option ${i + 1} name`}
                                            className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                                        />
                                        <input
                                            value={opt.imageUrl}
                                            onChange={e => updateOption(i, 'imageUrl', e.target.value)}
                                            placeholder="Image URL (optional)"
                                            className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                                        />
                                        {options.length > 2 && (
                                            <button type="button" onClick={() => removeOption(i)} className="text-red-400 hover:text-red-600 text-lg font-bold px-1">×</button>
                                        )}
                                    </div>
                                ))}
                            </div>
                            {options.length < 6 && (
                                <button type="button" onClick={addOption} className="mt-3 text-sm text-indigo-600 hover:underline font-medium">
                                    + Add option
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-6 pt-5 border-t">
                        <button type="button" onClick={resetForm} className="px-5 py-2.5 rounded-xl border border-gray-300 text-sm hover:bg-gray-100 transition">Cancel</button>
                        <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-50">
                            {saving ? 'Creating…' : 'Create Poll'}
                        </button>
                    </div>
                </form>
            )}

            {/* Poll List */}
            {loading ? (
                <div className="text-center text-gray-400 py-16">Loading…</div>
            ) : polls.length === 0 ? (
                <div className="text-center py-20">
                    <div className="text-5xl mb-4">🗳️</div>
                    <p className="text-gray-500 font-medium">No polls yet. Create one to let customers vote!</p>
                </div>
            ) : (
                <div className="space-y-5">
                    {polls.map(poll => {
                        const total = totalVotes(poll)
                        const isClosed = poll.status === 'closed'
                        return (
                            <div key={poll._id} className={`bg-white rounded-2xl shadow border p-6 ${isClosed ? 'border-green-200' : 'border-gray-100'}`}>

                                {/* Poll Header */}
                                <div className="flex items-start justify-between gap-4 mb-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 flex-wrap mb-1">
                                            <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${isClosed ? 'bg-green-100 text-green-700' : 'bg-indigo-100 text-indigo-700'}`}>
                                                {isClosed ? '✓ Closed' : '● Active'}
                                            </span>
                                            <span className="text-xs text-gray-400">{total} total vote{total !== 1 ? 's' : ''}</span>
                                            {poll.endsAt && <span className="text-xs text-gray-400">Ends: {new Date(poll.endsAt).toLocaleDateString()}</span>}
                                        </div>
                                        <h3 className="text-base font-bold text-gray-800">{poll.question}</h3>
                                        {poll.description && <p className="text-sm text-gray-500 mt-0.5">{poll.description}</p>}
                                        {isClosed && poll.winner && (
                                            <p className="mt-2 text-sm font-semibold text-green-700">🏆 Winner: <span className="underline">{poll.winner}</span></p>
                                        )}
                                    </div>
                                    <div className="flex gap-2 flex-shrink-0">
                                        {!isClosed && (
                                            <button onClick={() => handleClose(poll._id)} className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold hover:bg-amber-100 transition">
                                                Close Poll
                                            </button>
                                        )}
                                        <button onClick={() => handleDelete(poll._id)} className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 border border-red-200 text-xs font-semibold hover:bg-red-100 transition">
                                            Delete
                                        </button>
                                    </div>
                                </div>

                                {/* Options with vote bars */}
                                <div className="space-y-3">
                                    {poll.options.map(opt => {
                                        const pct = total > 0 ? Math.round((opt.votes.length / total) * 100) : 0
                                        const isWinner = isClosed && poll.winner === opt.name
                                        return (
                                            <div key={opt._id} className={`rounded-xl p-3 border ${isWinner ? 'border-green-300 bg-green-50' : 'border-gray-100 bg-gray-50'}`}>
                                                <div className="flex items-center gap-3 mb-2">
                                                    {opt.imageUrl && (
                                                        <img src={opt.imageUrl} alt={opt.name} className="w-10 h-10 rounded-lg object-cover border border-gray-200" />
                                                    )}
                                                    <span className="text-sm font-semibold text-gray-800 flex-1">{isWinner ? '🏆 ' : ''}{opt.name}</span>
                                                    <span className="text-sm font-bold text-gray-600">{pct}%</span>
                                                    <span className="text-xs text-gray-400">{opt.votes.length} vote{opt.votes.length !== 1 ? 's' : ''}</span>
                                                </div>
                                                <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full transition-all duration-700 ${isWinner ? 'bg-green-500' : 'bg-indigo-400'}`}
                                                        style={{ width: `${pct}%` }}
                                                    />
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default Polls
