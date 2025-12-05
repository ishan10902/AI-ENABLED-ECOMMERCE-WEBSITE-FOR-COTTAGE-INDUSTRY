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

//App config

const app=express()
const port=process.env.PORT || 4000
connectDB()
connectCloudinary()

//middlewares
app.use(express.json())
app.use(cors())

//api endpoints

app.use('/api/user',userRouter)
app.use('/api/product',productRouter)
// plural alias for convenience: enables /api/products/search
app.use('/api/products', productRouter)
app.use('/api/cart',cartRouter)
app.use('/api/order',orderRouter)
app.use('/api/ai', aiRouter)

// RESTful orders endpoint for fetching by userId
app.get('/api/orders/:userId', authUser, getOrdersByUserId)

app.get('/',(req,res)=>{
    res.send("Api working")
})

app.listen(port,()=>console.log('server started on port:'+port))