import mongoose from 'mongoose'

const settingsSchema = new mongoose.Schema({
  key: { type: String, unique: true, required: true },
  maintenance: { type: Boolean, default: false }
}, { timestamps: true })

const settingsModel = mongoose.models.settings || mongoose.model('settings', settingsSchema)

export default settingsModel
