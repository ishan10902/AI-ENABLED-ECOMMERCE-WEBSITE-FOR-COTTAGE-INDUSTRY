import express from 'express'
import authUser from '../middleware/Auth.js'
import upload from '../middleware/multer.js'
import { uploadCustomizationImage } from '../controllers/uploadController.js'

const uploadRouter = express.Router()

// Auth required; single file field name: image
uploadRouter.post('/customization-image', authUser, upload.single('image'), uploadCustomizationImage)

export default uploadRouter
