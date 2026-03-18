import express from 'express'
import { placeOrder, placeOrderStripe, placeOrderRazorpay, allOrders, userOrders, updateStatus, verifyStripe, getOrdersByUserId, getOrderById, getAnalytics } from '../controllers/orderController.js'
import adminAuth from '../middleware/adminAuth.js'
import authUser from '../middleware/Auth.js'

const orderRouter = express.Router()

//Admin features
orderRouter.post('/list', adminAuth, allOrders)
orderRouter.post('/status', adminAuth, updateStatus)
orderRouter.get('/analytics', adminAuth, getAnalytics)


//Payment features
orderRouter.post('/place', authUser, placeOrder)
orderRouter.post('/stripe', authUser, placeOrderStripe)
orderRouter.post('/razorpay', authUser, placeOrderRazorpay)


//user features
orderRouter.post('/userorders', authUser, userOrders)
orderRouter.get('/detail/:id', authUser, getOrderById)
orderRouter.get('/:userId', authUser, getOrdersByUserId)


//verify payment
orderRouter.post('/verifyStripe', authUser, verifyStripe)

export default orderRouter