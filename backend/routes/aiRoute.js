import express from 'express'
import { chatWithAI, productAwareChat, myOrdersAi } from '../controllers/aiController.js'
import authUser from '../middleware/Auth.js'

const aiRouter = express.Router()

aiRouter.post('/chat', chatWithAI)
aiRouter.post('/product-chat', productAwareChat)
aiRouter.post('/my-orders', authUser, myOrdersAi)

export default aiRouter
