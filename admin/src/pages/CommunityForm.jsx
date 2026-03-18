import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { backendUrl } from '../App'
import { toast } from 'react-toastify'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

const categories = [
  'Pottery',
  'Handloom',
  'Bamboo Craft',
  'Wood Craft',
  'Metal Craft',
  'Jewelry',
  'Painting',
  'Other'
]

const CommunityForm = ({ token }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { id } = useParams()
  const isEdit = !!id

  const mode = useMemo(() => {
    const params = new URLSearchParams(location.search)
    const t = (params.get('type') || '').toLowerCase()
    return t === 'live' ? 'live' : t === 'video' ? 'video' : ''
  }, [location.search])

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(categories[0])
  const [videoUrl, setVideoUrl] = useState('')
  const [thumbnailUrl, setThumbnailUrl] = useState('')
  const [liveLink, setLiveLink] = useState('')
  const [liveAt, setLiveAt] = useState('')
  const [liveDurationMinutes, setLiveDurationMinutes] = useState('60')
  const [isActive, setIsActive] = useState(true)

  const [videoFile, setVideoFile] = useState(null)
  const [thumbFile, setThumbFile] = useState(null)

  const headers = useMemo(() => ({ headers: { token } }), [token])

  const load = async () => {
    if (!isEdit) return
    try {
      setLoading(true)
      const res = await axios.get(backendUrl + `/api/community/${id}`)
      if (res?.data?.success && res.data.content) {
        const c = res.data.content
        setTitle(c.title || '')
        setDescription(c.description || '')
        setCategory(c.category || categories[0])
        setVideoUrl(c.videoUrl || '')
        setThumbnailUrl(c.thumbnailUrl || '')
        setLiveLink(c.liveLink || '')
        setLiveAt(c.liveAt ? new Date(c.liveAt).toISOString().slice(0, 16) : '')
        setLiveDurationMinutes(String(c.liveDurationMinutes || 60))
        setIsActive(!!c.isActive)
      } else {
        toast.error(res?.data?.message || 'Failed to load content')
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isEdit) return
    if (!mode) return
    setTitle((prev) => {
      if (String(prev || '').trim()) return prev
      return mode === 'live' ? 'Live Session' : 'Craft Video'
    })
  }, [mode, isEdit])

  useEffect(() => {
    load()
  }, [id])

  const onSubmit = async (e) => {
    e.preventDefault()
    try {
      setSaving(true)
      const form = new FormData()
      form.append('title', title)
      form.append('description', description)
      form.append('category', category)
      form.append('videoUrl', videoUrl)
      form.append('thumbnailUrl', thumbnailUrl)
      form.append('liveLink', liveLink)
      form.append('liveAt', liveAt)
      form.append('liveDurationMinutes', liveDurationMinutes)
      form.append('isActive', String(isActive))
      if (videoFile) form.append('video', videoFile)
      if (thumbFile) form.append('thumbnail', thumbFile)

      let res
      if (isEdit) {
        res = await axios.put(
          backendUrl + `/api/community/admin/${id}`,
          form,
          headers
        )
      } else {
        res = await axios.post(
          backendUrl + '/api/community/admin/create',
          form,
          headers
        )
      }

      if (res?.data?.success) {
        toast.success(isEdit ? 'Updated' : 'Created')
        navigate('/community')
      } else {
        toast.error(res?.data?.message || 'Save failed')
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 via-white to-gray-200 py-12 px-6">
      <div className="max-w-4xl mx-auto bg-white/90 backdrop-blur-lg shadow-2xl rounded-3xl p-10 border border-gray-200">

        {/* Header */}
        <div className="flex items-center justify-between mb-10 border-b pb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              {isEdit
                ? 'Edit Community Content'
                : mode === 'live'
                  ? 'Add Live Session'
                  : mode === 'video'
                    ? 'Add Craft Video'
                    : 'Add Community Content'}
            </h2>
            <p className="text-gray-500 mt-2">
              Manage and share engaging content with your craft community.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/community')}
            className="px-5 py-2 rounded-full border border-gray-300 hover:bg-black hover:text-white transition-all duration-300 text-sm font-medium"
          >
            ← Back
          </button>
        </div>

        {loading ? (
          <div className="text-center text-gray-600 py-12 text-lg">
            Loading...
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-8">

            {/* Basic Info */}
            <div className="bg-gray-50 p-6 rounded-2xl border">
              <h3 className="text-lg font-semibold text-gray-800 mb-6">
                Basic Information
              </h3>

              <div className="space-y-5">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-black focus:outline-none"
                  placeholder="Title"
                  required
                />

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 min-h-28 focus:ring-2 focus:ring-black focus:outline-none"
                  placeholder="Description"
                />
              </div>
            </div>

            {/* Category + Toggle */}
            <div className="bg-gray-50 p-6 rounded-2xl border grid sm:grid-cols-2 gap-8 items-center">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-black focus:outline-none"
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-4 mt-6 sm:mt-0">
                <span className="text-sm font-medium text-gray-700">
                  Visible to customers
                </span>
                <button
                  type="button"
                  onClick={() => setIsActive(!isActive)}
                  className={`w-14 h-7 flex items-center rounded-full p-1 transition ${isActive ? 'bg-black' : 'bg-gray-300'
                    }`}
                >
                  <div
                    className={`bg-white w-5 h-5 rounded-full shadow-md transform transition ${isActive ? 'translate-x-7' : ''
                      }`}
                  />
                </button>
              </div>
            </div>

            {/* Video Section */}
            {mode !== 'live' && (
              <div className="bg-gray-50 p-6 rounded-2xl border space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  🎥 Video Details
                </h3>
                <input
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-black focus:outline-none"
                  placeholder="Video URL..."
                />
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                />
              </div>
            )}

            {/* Thumbnail */}
            <div className="bg-gray-50 p-6 rounded-2xl border space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">
                🖼 Thumbnail
              </h3>
              <input
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-black focus:outline-none"
                placeholder="Thumbnail URL..."
              />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setThumbFile(e.target.files?.[0] || null)}
              />
            </div>

            {/* Live Section */}
            {mode !== 'video' && (
              <div className="bg-gray-50 p-6 rounded-2xl border space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  🔴 Live Session
                </h3>
                <input
                  value={liveLink}
                  onChange={(e) => setLiveLink(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-black focus:outline-none"
                  placeholder="Live session link..."
                />
                <div className="grid sm:grid-cols-2 gap-6">
                  {/* Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      📅 Select Date
                    </label>
                    <input
                      type="date"
                      value={liveAt ? liveAt.split('T')[0] : ''}
                      onChange={(e) => {
                        const date = e.target.value
                        const time = liveAt?.split('T')[1] || '00:00'
                        setLiveAt(`${date}T${time}`)
                      }}
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-black focus:outline-none"
                    />
                  </div>

                  {/* Time */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      ⏰ Select Time
                    </label>
                    <input
                      type="time"
                      value={liveAt ? liveAt.split('T')[1] : ''}
                      onChange={(e) => {
                        const time = e.target.value
                        const date = liveAt?.split('T')[0] || ''
                        if (date) {
                          setLiveAt(`${date}T${time}`)
                        } else {
                          setLiveAt(`T${time}`)
                        }
                      }}
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-black focus:outline-none"
                    />
                  </div>
                </div>

                {/* Duration Section */}
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ⏱ Live Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={liveDurationMinutes}
                    onChange={(e) => setLiveDurationMinutes(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-black focus:outline-none"
                    placeholder="Enter duration"
                  />
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex justify-end gap-4 pt-6 border-t">
              <button
                type="button"
                onClick={() => navigate('/community')}
                className="px-6 py-3 rounded-full border border-gray-300 hover:bg-gray-200 transition"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="px-8 py-3 rounded-full bg-black text-white font-semibold hover:scale-105 hover:bg-gray-800 transition-all duration-300 disabled:opacity-50"
              >
                {saving
                  ? 'Saving…'
                  : isEdit
                    ? 'Update'
                    : mode === 'live'
                      ? 'Create Live Session'
                      : mode === 'video'
                        ? 'Create Video'
                        : 'Create'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default CommunityForm