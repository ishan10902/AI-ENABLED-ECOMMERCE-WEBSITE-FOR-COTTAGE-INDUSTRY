
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";
import Stripe from 'stripe'

//global variables
const currency = 'inr'
const deliveryCharge = 10

//getway initialize
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)




// Helper: upsert address to user's address book if it's new
const upsertUserAddress = async (userId, address) => {
    try {
        if (!userId || !address) return
        const user = await userModel.findById(userId)
        if (!user) return
        const addrList = Array.isArray(user.addresses) ? user.addresses : []

        const isSame = (a, b) => (
            (a.firstName || '') === (b.firstName || '') &&
            (a.lastName || '') === (b.lastName || '') &&
            (a.email || '') === (b.email || '') &&
            (a.street || '') === (b.street || '') &&
            (a.city || '') === (b.city || '') &&
            (a.state || '') === (b.state || '') &&
            (a.zipcode || '') === (b.zipcode || '') &&
            (a.country || '') === (b.country || '') &&
            (a.phone || '') === (b.phone || '')
        )

        const exists = addrList.some(a => isSame(a, address))
        if (!exists) {
            user.addresses = [...addrList, address]
            await user.save()
        }
    } catch (e) {
        console.log('upsertUserAddress error:', e?.message || e)
    }
}

// Helper: increment totalPurchases for each ordered item
const incrementPurchases = async (items) => {
    try {
        for (const item of items) {
            if (item._id) {
                await productModel.findByIdAndUpdate(item._id, { $inc: { totalPurchases: item.quantity || 1 } })
            }
        }
    } catch (e) {
        console.log('incrementPurchases error:', e?.message || e)
    }
}

// Helper: record plastic covers issued for an order
const recordCoversIssued = async (userId, orderId, items) => {
    try {
        const totalCovers = (items || []).reduce((sum, item) => sum + (item.quantity || 1), 0) || 1
        await orderModel.findByIdAndUpdate(orderId, { plasticCovers: totalCovers })
        await userModel.findByIdAndUpdate(userId, { $inc: { coversReceived: totalCovers } })
    } catch (e) {
        console.log('recordCoversIssued error:', e?.message || e)
    }
}

//placing order using cod

const placeOrder = async (req, res) => {

    try {
        const { userId, items, amount, address } = req.body;

        const orderData = {
            userId,
            items,
            address,
            amount,
            paymentMethod: "COD",
            payment: false,
            date: Date.now()
        }

        const newOrder = new orderModel(orderData)
        await newOrder.save()

        // Save address to user's address book
        await upsertUserAddress(userId, address)

        await userModel.findByIdAndUpdate(userId, { cartData: {} })

        // Increment purchase counts for each product
        await incrementPurchases(items)

        // Record plastic covers issued
        await recordCoversIssued(userId, newOrder._id, items)

        res.json({ success: true, message: "Order Placed" })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })

    }



}





//placing order using stripe
const placeOrderStripe = async (req, res) => {

    try {
        const { userId, items, amount, address } = req.body;
        const { origin } = req.headers;

        const orderData = {
            userId,
            items,
            address,
            amount,
            paymentMethod: "Stripe",
            payment: false,
            date: Date.now()
        }

        const newOrder = new orderModel(orderData)
        await newOrder.save()

        const line_items = items.map((item) => ({
            price_data: {
                currency: currency,
                product_data: {
                    name: item.name
                },
                unit_amount: item.price * 100
            },
            quantity: item.quantity
        }))

        line_items.push({
            price_data: {
                currency: currency,
                product_data: {
                    name: 'Delivery Charges'
                },
                unit_amount: deliveryCharge * 100
            },
            quantity: 1

        })
        const session = await stripe.checkout.sessions.create({
            success_url: `${origin}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url: `${origin}/verify?success=false&orderId=${newOrder._id}`,
            line_items,
            mode: 'payment',
        })

        res.json({ success: true, session_url: session.url })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })



    }

}


//verify Stripe
const verifyStripe = async (req, res) => {
    const { orderId, success, userId } = req.body

    try {
        if (success === 'true') {
            await orderModel.findByIdAndUpdate(orderId, { payment: true, paymentStatus: 'success' });
            try {
                const order = await orderModel.findById(orderId, { userId: 1, address: 1, items: 1 })
                if (order?.userId && order?.address) {
                    await upsertUserAddress(order.userId, order.address)
                }
                // Increment purchase counts for each product
                if (order?.items) {
                    await incrementPurchases(order.items)
                    await recordCoversIssued(order.userId, orderId, order.items)
                }
            } catch (e) {
                console.log('verifyStripe upsert address error:', e?.message || e)
            }
            await userModel.findByIdAndUpdate(userId, { cartData: {} })
            res.json({ success: true });

        }
        else {
            await orderModel.findByIdAndDelete(orderId)
            res.json({ success: false })
        }

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })

    }
}

//placing order using Razorpay (Dummy)
const placeOrderRazorpay = async (req, res) => {

    try {
        const { userId, items, amount, address, paymentMethod } = req.body;

        const orderData = {
            userId,
            items,
            address,
            amount,
            paymentMethod: paymentMethod || "Razorpay",
            payment: true,
            paymentStatus: 'success',
            date: Date.now()
        }

        const newOrder = new orderModel(orderData)
        await newOrder.save()

        // Save address to user's address book
        await upsertUserAddress(userId, address)

        // Clear user's cart
        await userModel.findByIdAndUpdate(userId, { cartData: {} })

        // Increment purchase counts for each product
        await incrementPurchases(items)

        // Record plastic covers issued
        await recordCoversIssued(userId, newOrder._id, items)

        res.json({ success: true, message: "Order Placed via Razorpay (Dummy)", orderId: newOrder._id })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })

    }

}

// Get orders by userId (for RESTful GET)
const getOrdersByUserId = async (req, res) => {
    try {
        const { userId } = req.params;
        const orders = await orderModel.find({ userId }).sort({ createdAt: -1 });
        res.json({ success: true, orders });
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}


//All orders data for admin panel
const allOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({})
        res.json({ success: true, orders })
    }
    catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }


}

//user order data for frontend
const userOrders = async (req, res) => {
    try {
        const { userId } = req.body
        const orders = await orderModel.find({ userId })
        res.json({ success: true, orders })
    }
    catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}



//update order status from admin panel
const updateStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body
        await orderModel.findByIdAndUpdate(orderId, { status })
        res.json({ success: true, message: "Order Status Updated" })
    }
    catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}



// Analytics data for admin dashboard
const getAnalytics = async (req, res) => {
    try {
        const now = new Date()
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        const thirtyDaysAgoTs = thirtyDaysAgo.getTime()

        // Total revenue (paid orders only)
        const revenueAgg = await orderModel.aggregate([
            { $match: { payment: true } },
            { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
        ])
        const totalRevenue = revenueAgg[0]?.total || 0
        const paidOrders = revenueAgg[0]?.count || 0

        // Total orders
        const totalOrders = await orderModel.countDocuments({})

        // Orders by status
        const statusAgg = await orderModel.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ])
        const ordersByStatus = statusAgg.map(s => ({ status: s._id, count: s.count }))

        // Revenue per day for last 30 days
        const revenueByDay = await orderModel.aggregate([
            { $match: { payment: true, date: { $gte: thirtyDaysAgoTs } } },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: '%Y-%m-%d',
                            date: { $toDate: '$date' }
                        }
                    },
                    revenue: { $sum: '$amount' },
                    orders: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ])

        // Top 5 selling products by total quantity
        const topProducts = await orderModel.aggregate([
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$items.name',
                    totalQty: { $sum: '$items.quantity' },
                    totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
                }
            },
            { $sort: { totalQty: -1 } },
            { $limit: 5 },
            { $project: { name: '$_id', totalQty: 1, totalRevenue: 1, _id: 0 } }
        ])

        // Payment method breakdown
        const paymentAgg = await orderModel.aggregate([
            { $group: { _id: '$paymentMethod', count: { $sum: 1 } } }
        ])
        const paymentMethods = paymentAgg.map(p => ({ method: p._id, count: p.count }))

        // Average order value
        const avgOrderValue = paidOrders > 0 ? Math.round(totalRevenue / paidOrders) : 0

        res.json({
            success: true,
            analytics: {
                totalRevenue,
                totalOrders,
                paidOrders,
                avgOrderValue,
                ordersByStatus,
                revenueByDay,
                topProducts,
                paymentMethods
            }
        })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

export { verifyStripe, placeOrder, placeOrderStripe, placeOrderRazorpay, allOrders, userOrders, updateStatus, getOrdersByUserId, getAnalytics }

// Get single order by id (for chatbot tracking)
export const getOrderById = async (req, res) => {
    try {
        const { id } = req.params
        const requesterId = req.userId || req.body.userId
        if (!id) return res.status(400).json({ success: false, message: 'Missing order id' })

        if (!requesterId) {
            return res.status(401).json({ success: false, message: 'Unauthorized' })
        }

        const order = await orderModel.findOne({ _id: id, userId: String(requesterId) })
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' })

        return res.json({ success: true, order })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}