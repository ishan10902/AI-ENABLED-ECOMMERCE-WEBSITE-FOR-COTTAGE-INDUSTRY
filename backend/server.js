import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './config/mongodb.js'
import connectCloudinary from './config/cloudinary.js'
import userRouter from './routes/userRoute.js'
import productRouter from './routes/productRoute.js'
import cartRouter from './routes/cartRoute.js'
import orderRouter from './routes/orderRoute.js'
import { getOrdersByUserId } from './controllers/orderController.js'
import authUser from './middleware/Auth.js'
import aiRouter from './routes/aiRoute.js'
import uploadRouter from './routes/uploadRoute.js'
import settingsRouter from './routes/settingsRoute.js'
import communityRouter from './routes/communityRoute.js'
import pollRouter from './routes/pollRoute.js'
import auctionRouter from './routes/auctionRoute.js'
import spinRouter from './routes/spinRoute.js'
import recycleRouter from './routes/recycleRoute.js'

//App config

const app = express()
const port = process.env.PORT || 4000
connectDB()
connectCloudinary()

//middlewares
app.use(express.json())
app.use(cors())

//api endpoints

app.use('/api/user', userRouter)
app.use('/api/product', productRouter)
// plural alias for convenience: enables /api/products/search
app.use('/api/products', productRouter)
app.use('/api/cart', cartRouter)
app.use('/api/order', orderRouter)
app.use('/api/ai', aiRouter)
app.use('/api/upload', uploadRouter)
app.use('/api/settings', settingsRouter)
app.use('/api/community', communityRouter)
app.use('/api/poll', pollRouter)
app.use('/api/auction', auctionRouter)
app.use('/api/spin', spinRouter)
app.use('/api/recycle', recycleRouter)

// RESTful orders endpoint for fetching by userId
app.get('/api/orders/:userId', authUser, getOrdersByUserId)

app.get('/', (req, res) => {
    res.send("Api working")
})

app.listen(port, () => console.log('server started on port:' + port))