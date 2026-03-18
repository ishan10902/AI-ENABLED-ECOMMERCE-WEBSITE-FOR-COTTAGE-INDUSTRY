import express from 'express'
import { spinWheel, getCoupons, applyCoupon, redeemCoupon } from '../controllers/spinController.js'
import authUser from '../middleware/Auth.js'

const spinRouter = express.Router()

spinRouter.post('/spin', authUser, spinWheel)
spinRouter.get('/coupons', authUser, getCoupons)
spinRouter.post('/apply', authUser, applyCoupon)
spinRouter.post('/redeem', authUser, redeemCoupon)

export default spinRouter
