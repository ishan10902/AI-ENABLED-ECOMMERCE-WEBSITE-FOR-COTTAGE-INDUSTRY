import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import Title from '../components/Title'


/* ─── unchanged data ─────────────────────────────── */
const categories = [
  'All',
  'Pottery',
  'Handloom',
  'Bamboo Craft',
  'Wood Craft',
  'Metal Craft',
  'Jewelry',
  'Painting',
  'Other'
]

const toEmbedUrl = (url) => {
  if (!url) return ''
  try {
    const u = new URL(url)
    const host = u.hostname.replace('www.', '')

    if (host === 'youtu.be') {
      const id = u.pathname.replace('/', '')
      return id ? `https://www.youtube.com/embed/${id}` : ''
    }

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (u.pathname === '/watch') {
        const id = u.searchParams.get('v')
        return id ? `https://www.youtube.com/embed/${id}` : ''
      }
      if (u.pathname.startsWith('/shorts/')) {
        const id = u.pathname.split('/shorts/')[1]?.split('?')[0]
        return id ? `https://www.youtube.com/embed/${id}` : ''
      }
      if (u.pathname.startsWith('/live/')) {
        const id = u.pathname.split('/live/')[1]?.split('?')[0]
        return id ? `https://www.youtube.com/embed/${id}` : ''
      }
    }
  } catch (e) {
    return ''
  }
  return ''
}

const formatCountdown = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const pad = (n) => String(n).padStart(2, '0')
  return (d > 0 ? `${d}d ` : '') + `${pad(h)}:${pad(m)}:${pad(sec)}`
}
/* ─────────────────────────────────────────────────── */

const Community = () => {
  const [selected, setSelected] = useState('All')
  const [loading, setLoading] = useState(false)
  const [contents, setContents] = useState([])
  const [now, setNow] = useState(Date.now())

  // ── Polls state ──────────────────────────────────────────────────────────
  const [polls, setPolls] = useState([])
  const [votingId, setVotingId] = useState(null)   // optionId being submitted
  const [votedPolls, setVotedPolls] = useState({}) // { pollId: optionId }

  const backendBaseUrl = useMemo(() => {
    return import.meta.env.VITE_BACKEND_URL?.replace(/\/$/, '') || 'http://localhost:4000'
  }, [])

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  // ── Fetch polls ───────────────────────────────────────────────────────────
  const fetchPolls = async () => {
    try {
      const res = await axios.get(backendBaseUrl + '/api/poll/list')
      if (res?.data?.success) {
        setPolls(res.data.polls)
        // Restore any votes stored in localStorage
        const stored = JSON.parse(localStorage.getItem('votedPolls') || '{}')
        setVotedPolls(stored)
      }
    } catch (e) {
      console.error('poll fetch error', e)
    }
  }

  useEffect(() => { fetchPolls() }, [])

  // ── Cast vote ─────────────────────────────────────────────────────────────
  const handleVote = async (pollId, optionId) => {
    const token = localStorage.getItem('token')
    if (!token) { toast.error('Please log in to vote'); return }
    if (votedPolls[pollId]) { toast.info('You already voted in this poll'); return }
    if (votingId) return
    try {
      setVotingId(optionId)
      const res = await axios.post(
        backendBaseUrl + `/api/poll/vote/${pollId}`,
        { optionId },
        { headers: { token } }
      )
      if (res?.data?.success) {
        const newVotes = { ...votedPolls, [pollId]: optionId }
        setVotedPolls(newVotes)
        localStorage.setItem('votedPolls', JSON.stringify(newVotes))
        setPolls(prev => prev.map(p => p._id === pollId ? res.data.poll : p))
        toast.success('Vote cast! 🎉')
      } else if (res?.data?.alreadyVoted) {
        const newVotes = { ...votedPolls, [pollId]: 'unknown' }
        setVotedPolls(newVotes)
        localStorage.setItem('votedPolls', JSON.stringify(newVotes))
        toast.info('You already voted in this poll')
      } else {
        toast.error(res?.data?.message || 'Vote failed')
      }
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Vote failed')
    } finally {
      setVotingId(null)
    }
  }

  // ── Cancel vote ───────────────────────────────────────────────────────────
  const handleCancelVote = async (pollId) => {
    const token = localStorage.getItem('token')
    if (!token) return
    try {
      setVotingId('cancelling-' + pollId)
      const res = await axios.delete(
        backendBaseUrl + `/api/poll/vote/${pollId}`,
        { headers: { token } }
      )
      if (res?.data?.success) {
        const newVotes = { ...votedPolls }
        delete newVotes[pollId]
        setVotedPolls(newVotes)
        localStorage.setItem('votedPolls', JSON.stringify(newVotes))
        setPolls(prev => prev.map(p => p._id === pollId ? res.data.poll : p))
        toast.success('Vote cancelled')
      } else {
        toast.error(res?.data?.message || 'Could not cancel vote')
      }
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Could not cancel vote')
    } finally {
      setVotingId(null)
    }
  }

  const load = async () => {
    try {
      setLoading(true)
      const qs = selected && selected !== 'All' ? `?category=${encodeURIComponent(selected)}` : ''
      const res = await axios.get(backendBaseUrl + '/api/community/list' + qs)
      if (res?.data?.success) {
        setContents(Array.isArray(res.data.contents) ? res.data.contents : [])
      } else {
        setContents([])
      }
    } catch (err) {
      console.error(err)
      setContents([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [selected])

  const sessions = contents
    .filter(x => x.liveAt && x.liveLink)
    .map(x => ({
      ...x,
      liveAtMs: new Date(x.liveAt).getTime(),
      liveEndMs: new Date(x.liveAt).getTime() + (Number(x.liveDurationMinutes || 60) * 60 * 1000)
    }))
    .sort((a, b) => a.liveAtMs - b.liveAtMs)

  const videos = useMemo(() => {
    return contents.filter(x => typeof x?.videoUrl === 'string' && x.videoUrl.trim())
  }, [contents])

  const upcoming = sessions.filter(s => now < s.liveEndMs)

  return (
    <div className="overflow-hidden">

      {/* ── HERO BANNER ──────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 py-20 px-6 text-center overflow-hidden">
        <div className="absolute top-0 left-0 w-72 h-72 bg-amber-500 opacity-10 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-400 opacity-10 rounded-full translate-x-1/3 translate-y-1/3" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <span className="inline-block px-4 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold tracking-widest uppercase mb-6 border border-amber-500/30">
            Artisan Network
          </span>
          <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight mb-5">
            Our{' '}
            <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
              Community
            </span>
          </h1>
          <p className="text-stone-300 text-lg md:text-xl leading-relaxed max-w-xl mx-auto">
            Craft videos and upcoming live sessions by artisans from across India. Learn, engage, and celebrate heritage together.
          </p>
        </div>
      </section>

      {/* ── MAIN CONTENT ─────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 py-16">

        {/* ── CATEGORY FILTER ────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-14">
          <div>
            <Title text1={'FILTER BY'} text2={'CATEGORY'} />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setSelected(c)}
                className={`px-4 py-2 text-sm font-semibold rounded-full border transition-all duration-300 ${selected === c
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-transparent shadow-lg shadow-amber-200'
                  : 'bg-white border-gray-200 text-gray-700 hover:border-amber-400 hover:text-amber-600'
                  }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* ── LIVE SESSIONS ──────────────────────────── */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
            </span>
            <h2 className="text-2xl font-extrabold text-gray-900">Live Sessions</h2>
          </div>

          {upcoming.length === 0 ? (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 rounded-3xl px-8 py-12 text-center">
              <div className="text-5xl mb-4">📡</div>
              <p className="text-gray-600 font-medium">No upcoming live sessions right now.</p>
              <p className="text-sm text-gray-400 mt-1">Check back soon — artisans are always creating!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {upcoming.slice(0, 6).map(s => {
                const isLiveNow = now >= s.liveAtMs && now <= s.liveEndMs
                const msLeft = isLiveNow ? (s.liveEndMs - now) : (s.liveAtMs - now)
                return (
                  <div
                    key={s._id}
                    className={`group relative bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 overflow-hidden flex gap-5 p-5 border ${isLiveNow ? 'border-red-300 ring-2 ring-red-200' : 'border-gray-100'
                      }`}
                  >
                    {/* bottom accent */}
                    <div className="absolute bottom-0 left-0 h-1 w-0 group-hover:w-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500 rounded-b-3xl" />

                    {/* thumbnail */}
                    <div className="w-32 h-32 rounded-2xl overflow-hidden bg-amber-50 border border-amber-100 flex items-center justify-center flex-shrink-0">
                      {s.thumbnailUrl ? (
                        <img src={s.thumbnailUrl} alt={s.title} className="w-full h-full object-contain p-1" />
                      ) : (
                        <span className="text-3xl">🎥</span>
                      )}
                    </div>

                    {/* info */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <p className="font-bold text-gray-900 truncate">{s.title}</p>
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium border border-amber-200">{s.category}</span>
                          {isLiveNow && (
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-red-600 text-white font-semibold animate-pulse">🔴 Live Now</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{new Date(s.liveAt).toLocaleString()}</p>
                      </div>

                      <div className="flex items-center justify-between gap-3 mt-3 flex-wrap">
                        <div className="text-sm text-gray-700 font-medium">
                          {isLiveNow ? '⏱ Ends in: ' : '⏰ Starts in: '}
                          <span className="font-bold text-amber-600">{formatCountdown(msLeft)}</span>
                        </div>
                        <a
                          href={s.liveLink}
                          target="_blank"
                          rel="noreferrer"
                          className={`inline-block px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-300 hover:scale-105 ${isLiveNow
                            ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-200'
                            : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-200'
                            }`}
                        >
                          {isLiveNow ? '▶ Join Live' : 'Open Link →'}
                        </a>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* ── CRAFT VIDEOS ───────────────────────────── */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">🎨</span>
            <h2 className="text-2xl font-extrabold text-gray-900">Craft Videos</h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-3xl overflow-hidden shadow-md animate-pulse">
                  <div className="w-full aspect-video bg-amber-100" />
                  <div className="p-5 flex flex-col gap-3">
                    <div className="h-4 bg-gray-200 rounded-full w-3/4" />
                    <div className="h-3 bg-gray-100 rounded-full w-1/3" />
                    <div className="h-3 bg-gray-100 rounded-full w-full" />
                    <div className="h-3 bg-gray-100 rounded-full w-5/6" />
                  </div>
                </div>
              ))}
            </div>
          ) : videos.length === 0 ? (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 rounded-3xl px-8 py-12 text-center">
              <div className="text-5xl mb-4">🎞️</div>
              <p className="text-gray-600 font-medium">No videos found for this category.</p>
              <p className="text-sm text-gray-400 mt-1">Try selecting a different category above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.map(v => {
                const embed = toEmbedUrl(v.videoUrl)
                const isYouTube = !!embed
                return (
                  <div
                    key={v._id}
                    className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100"
                  >
                    {/* video */}
                    <div className="bg-black relative overflow-hidden">
                      {isYouTube ? (
                        <iframe
                          title={v.title}
                          src={embed}
                          className="w-full aspect-video"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          className="w-full aspect-video"
                          controls
                          poster={v.thumbnailUrl || undefined}
                          src={v.videoUrl}
                        />
                      )}
                    </div>

                    {/* card body */}
                    <div className="p-5 relative">
                      {/* bottom hover accent */}
                      <div className="absolute bottom-0 left-0 h-1 w-0 group-hover:w-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500" />
                      <div className="flex items-start gap-2 flex-wrap mb-2">
                        <p className="font-bold text-gray-900 flex-1">{v.title}</p>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium border border-amber-200 flex-shrink-0">
                          {v.category}
                        </span>
                      </div>
                      {v.description && (
                        <p className="text-sm text-gray-500 leading-relaxed line-clamp-3">{v.description}</p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* ── COMMUNITY POLLS ──────────────────────────── */}
        {polls.length > 0 && (
          <section className="mt-16">
            <div className="flex items-center gap-3 mb-10">
              <span className="text-3xl">🗳️</span>
              <div>
                <h2 className="text-2xl font-extrabold text-gray-900">Vote for Our Next Product</h2>
                <p className="text-sm text-gray-500 mt-0.5">Your vote shapes what we craft next. One vote per poll.</p>
              </div>
            </div>

            <div className="space-y-8">
              {polls.map(poll => {
                const total = poll.options.reduce((s, o) => s + o.votes.length, 0)
                const isClosed = poll.status === 'closed'
                const myVote = votedPolls[poll._id]   // optionId the user voted for
                const hasVoted = !!myVote

                return (
                  <div key={poll._id} className="bg-white rounded-3xl shadow-xl border border-amber-100 overflow-hidden">

                    {/* Poll header */}
                    <div className={`px-7 py-5 ${isClosed ? 'bg-gradient-to-r from-green-600 to-emerald-600' : 'bg-gradient-to-r from-amber-500 to-orange-500'}`}>
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-widest text-white/80">
                            {isClosed ? '✓ Poll Closed' : '● Active Poll'}
                          </span>
                          <h3 className="text-lg md:text-xl font-extrabold text-white mt-0.5">{poll.question}</h3>
                          {poll.description && <p className="text-white/75 text-sm mt-1">{poll.description}</p>}
                        </div>
                        <div className="text-right">
                          <p className="text-white/80 text-sm font-medium">{total} vote{total !== 1 ? 's' : ''}</p>
                          {poll.endsAt && !isClosed && (
                            <p className="text-white/60 text-xs">Ends {new Date(poll.endsAt).toLocaleDateString()}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Winner banner */}
                    {isClosed && poll.winner && (
                      <div className="px-7 py-3 bg-green-50 border-b border-green-100 flex items-center gap-2">
                        <span className="text-xl">🏆</span>
                        <p className="text-green-800 font-semibold text-sm">
                          Community chose: <span className="font-extrabold">{poll.winner}</span> — we'll craft it next!
                        </p>
                      </div>
                    )}

                    {/* Options grid */}
                    <div className="p-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {poll.options.map(opt => {
                        const pct = total > 0 ? Math.round((opt.votes.length / total) * 100) : 0
                        const isMyVote = myVote === String(opt._id)
                        const isWinner = isClosed && poll.winner === opt.name
                        const canVote = !hasVoted && !isClosed

                        return (
                          <div
                            key={opt._id}
                            onClick={() => canVote && handleVote(poll._id, String(opt._id))}
                            className={`group relative flex flex-col rounded-2xl border-2 overflow-hidden text-left transition-all duration-300
                              ${canVote ? 'cursor-pointer' : 'cursor-default'}
                              ${isWinner ? 'border-green-400 shadow-lg shadow-green-100'
                                : isMyVote ? 'border-amber-400 shadow-lg shadow-amber-100'
                                  : canVote ? 'border-gray-200 hover:border-amber-300 hover:shadow-md'
                                    : 'border-gray-100'}`}
                          >
                            {/* Image */}
                            {opt.imageUrl ? (
                              <div className="w-full aspect-[4/3] overflow-hidden bg-amber-50">
                                <img
                                  src={opt.imageUrl}
                                  alt={opt.name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                              </div>
                            ) : (
                              <div className="w-full aspect-[4/3] bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
                                <span className="text-4xl">🏺</span>
                              </div>
                            )}

                            {/* Card body */}
                            <div className="p-4 flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <p className="font-bold text-gray-800 text-sm leading-tight">
                                  {isWinner && '🏆 '}{opt.name}
                                </p>
                                {(hasVoted || isClosed) && (
                                  <span className="text-xs font-bold text-gray-500">{pct}%</span>
                                )}
                              </div>

                              {/* Progress bar — only shown after voting or closed */}
                              {(hasVoted || isClosed) && (
                                <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all duration-700 ${isWinner ? 'bg-green-500'
                                      : isMyVote ? 'bg-amber-500'
                                        : 'bg-gray-300'
                                      }`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              )}

                              {/* Vote count */}
                              {(hasVoted || isClosed) && (
                                <p className="text-xs text-gray-400 mt-1.5">{opt.votes.length} vote{opt.votes.length !== 1 ? 's' : ''}</p>
                              )}

                              {/* CTA — only shown before voting */}
                              {canVote && (
                                <div className={`mt-3 w-full py-1.5 rounded-xl text-xs font-semibold text-center transition-all duration-200
                                  bg-amber-50 text-amber-700 group-hover:bg-amber-500 group-hover:text-white`}>
                                  {votingId === opt._id ? 'Voting…' : 'Vote for this'}
                                </div>
                              )}

                              {/* Your Vote badge + Cancel button */}
                              {isMyVote && !isClosed && (
                                <div className="mt-3 flex items-center gap-2">
                                  <div className="flex-1 py-1.5 rounded-xl text-xs font-semibold text-center bg-amber-100 text-amber-700">
                                    ✓ Your Vote
                                  </div>
                                  <button
                                    type="button"
                                    onClick={e => { e.stopPropagation(); handleCancelVote(poll._id) }}
                                    disabled={votingId === 'cancelling-' + poll._id}
                                    className="py-1.5 px-3 rounded-xl text-xs font-semibold bg-red-50 text-red-500 hover:bg-red-100 border border-red-200 transition-all duration-200 disabled:opacity-50"
                                  >
                                    {votingId === 'cancelling-' + poll._id ? '…' : '✕ Cancel'}
                                  </button>
                                </div>
                              )}

                              {/* Your Vote badge (closed poll — no cancel) */}
                              {isMyVote && isClosed && (
                                <div className="mt-3 w-full py-1.5 rounded-xl text-xs font-semibold text-center bg-amber-100 text-amber-700">
                                  ✓ Your Vote
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {/* Login nudge */}
                    {!localStorage.getItem('token') && !isClosed && (
                      <div className="px-7 pb-5 text-center">
                        <p className="text-sm text-gray-500">👋 <a href="/login" className="text-amber-600 font-semibold hover:underline">Log in</a> to cast your vote</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

      </div>
    </div>
  )
}

export default Community
