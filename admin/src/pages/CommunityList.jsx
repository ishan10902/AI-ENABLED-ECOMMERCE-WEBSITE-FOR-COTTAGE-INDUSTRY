import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { backendUrl } from '../App'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'

const CommunityList = ({ token }) => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState([])

  const headers = useMemo(() => ({ headers: { token } }), [token])

  const load = async () => {
    try {
      setLoading(true)
      const res = await axios.get(backendUrl + '/api/community/admin/list', headers)
      if (res?.data?.success) {
        setList(Array.isArray(res.data.contents) ? res.data.contents : [])
      } else {
        toast.error(res?.data?.message || 'Failed to load community content')
      }
    } catch (err) {
      console.error(err)
      toast.error(err?.response?.data?.message || err.message)
    } finally {
      setLoading(false)
    }
  }

  const onDelete = async (id) => {
    if (!id) return
    try {
      const res = await axios.delete(backendUrl + `/api/community/admin/${id}`, headers)
      if (res?.data?.success) {
        toast.success('Deleted')
        setList(prev => prev.filter(x => String(x._id) !== String(id)))
      } else {
        toast.error(res?.data?.message || 'Delete failed')
      }
    } catch (err) {
      console.error(err)
      toast.error(err?.response?.data?.message || err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const videos = useMemo(() => {
    return list.filter((x) => !!(x?.videoUrl))
  }, [list])

  const liveSessions = useMemo(() => {
    return list.filter((x) => !!(x?.liveLink || x?.liveAt))
  }, [list])

  const renderItems = (items) => {
    return (
      <div className='grid gap-3'>
        {items.map((item) => (
          <div key={item._id} className='border bg-white rounded-xl p-4 flex flex-col md:flex-row gap-4 md:items-center'>
            <div className='w-full md:w-56'>
              {item.thumbnailUrl ? (
                <div className='w-full h-28 rounded-lg border bg-gray-50 flex items-center justify-center overflow-hidden'>
                  <img src={item.thumbnailUrl} alt={item.title} className='w-full h-full object-contain' />
                </div>
              ) : (
                <div className='w-full h-28 rounded-lg bg-gray-100 border' />
              )}
            </div>
            <div className='flex-1 min-w-0'>
              <div className='flex flex-wrap items-center gap-2'>
                <div className='font-semibold text-gray-800 truncate'>{item.title}</div>
                <span className='text-xs px-2 py-0.5 rounded-full bg-gray-100 border text-gray-600'>{item.category}</span>
                {!item.isActive && (
                  <span className='text-xs px-2 py-0.5 rounded-full bg-red-50 border border-red-200 text-red-600'>Hidden</span>
                )}
              </div>
              {item.description ? (
                <div className='text-sm text-gray-600 mt-1 line-clamp-2'>{item.description}</div>
              ) : null}
              {item.liveAt ? (
                <div className='text-xs text-gray-500 mt-2'>Live: {new Date(item.liveAt).toLocaleString()}</div>
              ) : null}
            </div>
            <div className='flex gap-2 justify-end'>
              <button
                type='button'
                onClick={() => {
                  const hasVideo = typeof item?.videoUrl === 'string' && item.videoUrl.trim()
                  const hasLive = !!(item?.liveLink || item?.liveAt)
                  const type = hasVideo && !hasLive ? 'video' : (!hasVideo && hasLive ? 'live' : '')
                  navigate(`/community/edit/${item._id}${type ? `?type=${type}` : ''}`)
                }}
                className='px-3 py-1.5 text-xs rounded-lg border border-gray-300 hover:bg-gray-50'
              >
                Edit
              </button>
              <button
                type='button'
                onClick={() => onDelete(item._id)}
                className='px-3 py-1.5 text-xs rounded-lg border border-red-200 text-red-600 hover:bg-red-50'
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className='flex items-center justify-between mb-4'>
        <div>
          <h2 className='text-xl font-semibold text-gray-800'>Community</h2>
          <p className='text-sm text-gray-500'>Manage craft videos and live sessions.</p>
        </div>
        <div className='flex gap-2'>
          <button
            type='button'
            onClick={() => navigate('/community/new?type=video')}
            className='px-4 py-2 rounded-lg bg-black text-white text-sm'
          >
            Add Video
          </button>
          <button
            type='button'
            onClick={() => navigate('/community/new?type=live')}
            className='px-4 py-2 rounded-lg border border-gray-300 text-sm'
          >
            Add Live Session
          </button>
        </div>
      </div>

      {loading ? (
        <div className='text-sm text-gray-600'>Loading…</div>
      ) : (
        <div className='grid gap-6'>
          <div>
            <div className='flex items-center justify-between mb-2'>
              <h3 className='text-base font-semibold text-gray-800'>Craft Videos</h3>
            </div>
            {videos.length === 0 ? (
              <div className='text-sm text-gray-600'>No craft videos yet.</div>
            ) : (
              renderItems(videos)
            )}
          </div>

          <div>
            <div className='flex items-center justify-between mb-2'>
              <h3 className='text-base font-semibold text-gray-800'>Live Sessions</h3>
            </div>
            {liveSessions.length === 0 ? (
              <div className='text-sm text-gray-600'>No live sessions yet.</div>
            ) : (
              renderItems(liveSessions)
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default CommunityList
