import communityContentModel from '../models/communityContentModel.js'
import { v2 as cloudinary } from 'cloudinary'

const pick = (obj, keys) => {
  const out = {}
  keys.forEach(k => {
    if (obj && Object.prototype.hasOwnProperty.call(obj, k)) out[k] = obj[k]
  })
  return out
}

const normalizeLiveAt = (val) => {
  if (!val) return null
  const d = new Date(val)
  return Number.isNaN(d.getTime()) ? null : d
}

const uploadIfProvided = async (file, resourceType) => {
  if (!file) return ''
  const result = await cloudinary.uploader.upload(file.path, { resource_type: resourceType })
  return result.secure_url
}

export const createCommunityContent = async (req, res) => {
  try {
    const { title, description, category, videoUrl, thumbnailUrl, liveLink, liveAt, liveDurationMinutes, isActive } = req.body || {}

    const videoFile = req.files?.video?.[0]
    const thumbFile = req.files?.thumbnail?.[0]

    const finalVideoUrl = (await uploadIfProvided(videoFile, 'video')) || (typeof videoUrl === 'string' ? videoUrl.trim() : '')
    const finalThumbUrl = (await uploadIfProvided(thumbFile, 'image')) || (typeof thumbnailUrl === 'string' ? thumbnailUrl.trim() : '')

    const finalLiveLink = typeof liveLink === 'string' ? liveLink.trim() : ''
    const finalLiveAt = normalizeLiveAt(liveAt)

    if (!title || !category) {
      return res.status(400).json({ success: false, message: 'title and category are required' })
    }

    const hasVideo = !!finalVideoUrl
    const hasLive = !!finalLiveLink || !!finalLiveAt
    if (!hasVideo && !hasLive) {
      return res.status(400).json({ success: false, message: 'Please provide a video or live session details' })
    }

    const doc = await communityContentModel.create({
      title: String(title).trim(),
      description: typeof description === 'string' ? description.trim() : '',
      category: String(category).trim(),
      videoUrl: finalVideoUrl,
      thumbnailUrl: finalThumbUrl,
      liveLink: finalLiveLink,
      liveAt: finalLiveAt,
      liveDurationMinutes: liveDurationMinutes ? Number(liveDurationMinutes) : 60,
      isActive: typeof isActive === 'string' ? isActive === 'true' : (typeof isActive === 'boolean' ? isActive : true)
    })

    return res.json({ success: true, content: doc })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ success: false, message: error.message })
  }
}

export const updateCommunityContent = async (req, res) => {
  try {
    const { id } = req.params
    if (!id) return res.status(400).json({ success: false, message: 'Missing id' })

    const payload = pick(req.body || {}, [
      'title',
      'description',
      'category',
      'videoUrl',
      'thumbnailUrl',
      'liveLink',
      'liveDurationMinutes',
      'isActive'
    ])

    if (payload.liveDurationMinutes != null) payload.liveDurationMinutes = Number(payload.liveDurationMinutes)
    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'liveAt')) payload.liveAt = normalizeLiveAt(req.body.liveAt)
    if (payload.isActive != null && typeof payload.isActive === 'string') payload.isActive = payload.isActive === 'true'

    const videoFile = req.files?.video?.[0]
    const thumbFile = req.files?.thumbnail?.[0]

    const uploadedVideo = await uploadIfProvided(videoFile, 'video')
    const uploadedThumb = await uploadIfProvided(thumbFile, 'image')
    if (uploadedVideo) payload.videoUrl = uploadedVideo
    if (uploadedThumb) payload.thumbnailUrl = uploadedThumb

    const updated = await communityContentModel.findByIdAndUpdate(id, { $set: payload }, { new: true })
    if (!updated) return res.status(404).json({ success: false, message: 'Not found' })

    return res.json({ success: true, content: updated })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ success: false, message: error.message })
  }
}

export const deleteCommunityContent = async (req, res) => {
  try {
    const { id } = req.params
    if (!id) return res.status(400).json({ success: false, message: 'Missing id' })

    const removed = await communityContentModel.findByIdAndDelete(id)
    if (!removed) return res.status(404).json({ success: false, message: 'Not found' })

    return res.json({ success: true })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ success: false, message: error.message })
  }
}

export const getCommunityContentById = async (req, res) => {
  try {
    const { id } = req.params
    const doc = await communityContentModel.findById(id)
    if (!doc) return res.status(404).json({ success: false, message: 'Not found' })
    return res.json({ success: true, content: doc })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ success: false, message: error.message })
  }
}

export const listCommunityContentPublic = async (req, res) => {
  try {
    const { category } = req.query || {}
    const query = { isActive: true }
    if (category && typeof category === 'string' && category.trim()) {
      query.category = { $regex: new RegExp(category.trim(), 'i') }
    }

    const list = await communityContentModel.find(query).sort({ createdAt: -1 }).limit(200)
    return res.json({ success: true, contents: list })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ success: false, message: error.message })
  }
}

export const listCommunityContentAdmin = async (req, res) => {
  try {
    const list = await communityContentModel.find({}).sort({ createdAt: -1 }).limit(500)
    return res.json({ success: true, contents: list })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ success: false, message: error.message })
  }
}
