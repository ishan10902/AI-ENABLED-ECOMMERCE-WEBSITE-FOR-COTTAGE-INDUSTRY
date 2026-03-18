import express from 'express'
import {
    listAuctions,
    getAuction,
    createAuction,
    updateAuction,
    deleteAuction,
    placeBid,
    closeAuction
} from '../controllers/auctionController.js'
import adminAuth from '../middleware/adminAuth.js'
import authUser from '../middleware/Auth.js'

const auctionRouter = express.Router()

// Public
auctionRouter.get('/list', listAuctions)
auctionRouter.get('/:id', getAuction)

// Admin only
auctionRouter.post('/create', adminAuth, createAuction)
auctionRouter.put('/update/:id', adminAuth, updateAuction)
auctionRouter.delete('/delete/:id', adminAuth, deleteAuction)
auctionRouter.post('/close/:id', adminAuth, closeAuction)

// Authenticated user
auctionRouter.post('/bid/:id', authUser, placeBid)

export default auctionRouter
