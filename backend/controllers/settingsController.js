import settingsModel from '../models/settingsModel.js'

export const getMaintenance = async (req, res) => {
  try {
    let settings = await settingsModel.findOne({ key: 'global' })
    if (!settings) {
      settings = await settingsModel.create({ key: 'global', maintenance: false })
    }
    return res.json({ success: true, maintenance: !!settings.maintenance })
  } catch (err) {
    console.error('getMaintenance error', err?.message || err)
    return res.status(500).json({ success: false, message: 'Failed to load settings' })
  }
}

export const setMaintenance = async (req, res) => {
  try {
    const { maintenance } = req.body || {}
    if (typeof maintenance !== 'boolean') {
      return res.status(400).json({ success: false, message: 'maintenance must be boolean' })
    }
    let settings = await settingsModel.findOneAndUpdate(
      { key: 'global' },
      { $set: { maintenance } },
      { new: true, upsert: true }
    )
    return res.json({ success: true, maintenance: !!settings.maintenance })
  } catch (err) {
    console.error('setMaintenance error', err?.message || err)
    return res.status(500).json({ success: false, message: 'Failed to update maintenance mode' })
  }
}
