import express from 'express'
import upload from '../middleware/multer.js'
import adminAuth from '../middleware/adminAuth.js'
import {
  createCommunityContent,
  updateCommunityContent,
  deleteCommunityContent,
  getCommunityContentById,
  listCommunityContentPublic,
  listCommunityContentAdmin
} from '../controllers/communityController.js'

const communityRouter = express.Router()

// Admin endpoints
communityRouter.get('/admin/list', adminAuth, listCommunityContentAdmin)
communityRouter.post(
  '/admin/create',
  adminAuth,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
  ]),
  createCommunityContent
)
communityRouter.put(
  '/admin/:id',
  adminAuth,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
  ]),
  updateCommunityContent
)
communityRouter.delete('/admin/:id', adminAuth, deleteCommunityContent)

// Public endpoints (customers)
communityRouter.get('/list', listCommunityContentPublic)
communityRouter.get('/:id', getCommunityContentById)

export default communityRouter
