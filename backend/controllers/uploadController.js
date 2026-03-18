import { v2 as cloudinary } from 'cloudinary'

// Upload customization image
const uploadCustomizationImage = async (req, res) => {
  try {
    const file = req.file
    if (!file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' })
    }

    // Validate type and size (<= 5MB)
    const allowed = ['image/png', 'image/jpeg', 'image/jpg']
    if (!allowed.includes(file.mimetype)) {
      return res.status(400).json({ success: false, message: 'Only PNG/JPG images are allowed' })
    }
    const maxBytes = 5 * 1024 * 1024
    if (file.size && file.size > maxBytes) {
      return res.status(400).json({ success: false, message: 'Image exceeds 5MB size limit' })
    }

    const result = await cloudinary.uploader.upload(file.path, { resource_type: 'image' })
    return res.json({ success: true, url: result.secure_url })
  } catch (error) {
    console.log(error)
    return res.status(500).json({ success: false, message: error.message })
  }
}

export { uploadCustomizationImage }
