import mongoose from 'mongoose'

const communityContentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '', trim: true },
  category: { type: String, required: true, trim: true },
  videoUrl: { type: String, default: '', trim: true },
  thumbnailUrl: { type: String, default: '', trim: true },
  liveLink: { type: String, default: '', trim: true },
  liveAt: { type: Date, default: null },
  liveDurationMinutes: { type: Number, default: 60 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true })

const communityContentModel = mongoose.models.communitycontent || mongoose.model('communitycontent', communityContentSchema)

export default communityContentModel
