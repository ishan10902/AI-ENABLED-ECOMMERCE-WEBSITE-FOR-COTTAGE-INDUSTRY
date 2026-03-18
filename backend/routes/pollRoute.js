import express from 'express'
import adminAuth from '../middleware/adminAuth.js'
import authUser from '../middleware/Auth.js'
import { createPoll, listPolls, castVote, cancelVote, closePoll, deletePoll } from '../controllers/pollController.js'

const pollRouter = express.Router()

// Public
pollRouter.get('/list', listPolls)

// Admin
pollRouter.post('/admin/create', adminAuth, createPoll)
pollRouter.put('/admin/close/:id', adminAuth, closePoll)
pollRouter.delete('/admin/:id', adminAuth, deletePoll)

// Auth user
pollRouter.post('/vote/:id', authUser, castVote)
pollRouter.delete('/vote/:id', authUser, cancelVote)

export default pollRouter
