import express from 'express'
import { getMyEcoStats, recordReturn, cancelReturn, getAllEcoStats } from '../controllers/recycleController.js'
import authUser from '../middleware/Auth.js'
import adminAuth from '../middleware/adminAuth.js'

const recycleRouter = express.Router()

// Customer
recycleRouter.get('/my-stats', authUser, getMyEcoStats)

// Admin
recycleRouter.post('/record-return', adminAuth, recordReturn)
recycleRouter.post('/cancel-return', adminAuth, cancelReturn)
recycleRouter.get('/all-stats', adminAuth, getAllEcoStats)

export default recycleRouter
