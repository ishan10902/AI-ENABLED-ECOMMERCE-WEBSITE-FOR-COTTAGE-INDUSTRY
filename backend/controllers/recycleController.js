import userModel from '../models/userModel.js'
import orderModel from '../models/orderModel.js'

const ECO_POINTS_PER_COVER = 10
const COUPON_THRESHOLD = 50     // eco-points needed to earn a coupon
const COUPON_DISCOUNT = 10      // 10% discount

const generateEcoCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = 'ECO-'
    for (let i = 0; i < 5; i++) code += chars.charAt(Math.floor(Math.random() * chars.length))
    return code
}

// ─── USER: GET /api/recycle/my-stats ────────────────────────────────────────
export const getMyEcoStats = async (req, res) => {
    try {
        const userId = req.userId || req.body?.userId
        if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })

        const user = await userModel.findById(userId, {
            ecoPoints: 1, coversReceived: 1, coversReturned: 1, coupons: 1
        })
        if (!user) return res.status(404).json({ success: false, message: 'User not found' })

        // Eco coupons = coupons whose code starts with ECO-
        const now = new Date()
        const ecoCoupons = (user.coupons || []).filter(
            c => c.code?.startsWith('ECO-') && !c.used && new Date(c.expiresAt) > now
        )

        // Aggregate covers from ALL user orders (includes orders before feature was added)
        // Old orders without plasticCovers set default to 1 cover each
        const allUserOrders = await orderModel.find(
            { userId: String(userId) },
            { plasticCovers: 1, coversReturned: 1, coverReturnedAt: 1, date: 1, amount: 1, _id: 1 }
        ).sort({ coverReturnedAt: -1 })

        const totalCoversReceived = allUserOrders.reduce(
            (sum, o) => sum + (typeof o.plasticCovers === 'number' ? o.plasticCovers : 1), 0
        )
        const totalCoversReturned = allUserOrders.reduce(
            (sum, o) => sum + (o.coversReturned || 0), 0
        )

        // Return history: only orders with covers returned
        const returnedOrders = allUserOrders
            .filter(o => o.coversReturned > 0)
            .slice(0, 20)

        return res.json({
            success: true,
            stats: {
                ecoPoints: user.ecoPoints || 0,
                coversReceived: totalCoversReceived,
                coversReturned: totalCoversReturned,
                pointsToNextCoupon: Math.max(0, COUPON_THRESHOLD - ((user.ecoPoints || 0) % COUPON_THRESHOLD)),
                couponThreshold: COUPON_THRESHOLD,
                // Estimated CO2 saved: ~6g per plastic bag recycled
                co2SavedGrams: totalCoversReturned * 6
            },
            ecoCoupons,
            returnHistory: returnedOrders
        })
    } catch (error) {
        console.error('getMyEcoStats error:', error)
        res.json({ success: false, message: error.message })
    }
}

// ─── ADMIN: POST /api/recycle/record-return ──────────────────────────────────
export const recordReturn = async (req, res) => {
    try {
        const { orderId, coversCount } = req.body
        if (!orderId) return res.status(400).json({ success: false, message: 'orderId is required' })

        const order = await orderModel.findById(orderId)
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' })

        if (order.coversReturned > 0) {
            return res.json({ success: false, message: 'Covers already marked as returned for this order' })
        }

        const numReturned = coversCount || order.plasticCovers || 1

        // Update order
        order.coversReturned = numReturned
        order.coverReturnedAt = new Date()
        await order.save()

        // Update user eco stats
        const user = await userModel.findById(order.userId)
        if (!user) return res.json({ success: false, message: 'User not found for this order' })

        const prevPoints = user.ecoPoints || 0
        const pointsEarned = numReturned * ECO_POINTS_PER_COVER
        const newPoints = prevPoints + pointsEarned

        user.ecoPoints = newPoints
        user.coversReturned = (user.coversReturned || 0) + numReturned

        // Check if crossed a new COUPON_THRESHOLD boundary → issue coupon
        let newCoupon = null
        const prevThresholdCrossings = Math.floor(prevPoints / COUPON_THRESHOLD)
        const newThresholdCrossings = Math.floor(newPoints / COUPON_THRESHOLD)

        if (newThresholdCrossings > prevThresholdCrossings) {
            const numCoupons = newThresholdCrossings - prevThresholdCrossings
            for (let i = 0; i < numCoupons; i++) {
                const expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) // 60 days
                newCoupon = {
                    code: generateEcoCode(),
                    reward: `${COUPON_DISCOUNT}% Off (Eco Reward)`,
                    discount: COUPON_DISCOUNT,
                    isFreeShipping: false,
                    expiresAt,
                    used: false
                }
                user.coupons.push(newCoupon)
            }
        }

        await user.save()

        return res.json({
            success: true,
            message: `${numReturned} cover(s) returned. +${pointsEarned} eco-points awarded.`,
            pointsEarned,
            totalEcoPoints: newPoints,
            couponIssued: newCoupon ? { code: newCoupon.code, reward: newCoupon.reward } : null
        })
    } catch (error) {
        console.error('recordReturn error:', error)
        res.json({ success: false, message: error.message })
    }
}

// ─── ADMIN: POST /api/recycle/cancel-return ──────────────────────────────────
export const cancelReturn = async (req, res) => {
    try {
        const { orderId } = req.body
        if (!orderId) return res.status(400).json({ success: false, message: 'orderId is required' })

        const order = await orderModel.findById(orderId)
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' })

        if (!order.coversReturned || order.coversReturned === 0) {
            return res.json({ success: false, message: 'No return recorded for this order' })
        }

        const numReturned = order.coversReturned
        const pointsToDeduct = numReturned * ECO_POINTS_PER_COVER

        // Reset order fields
        order.coversReturned = 0
        order.coverReturnedAt = null
        await order.save()

        // Deduct eco-points from user
        const user = await userModel.findById(order.userId)
        if (!user) return res.json({ success: false, message: 'User not found for this order' })

        const prevPoints = user.ecoPoints || 0
        const newPoints = Math.max(0, prevPoints - pointsToDeduct)

        // Remove unused ECO- coupons if points no longer justify them
        // (remove one unused ECO coupon per threshold boundary lost)
        const prevCrossings = Math.floor(prevPoints / COUPON_THRESHOLD)
        const newCrossings = Math.floor(newPoints / COUPON_THRESHOLD)
        const couponsToRemove = prevCrossings - newCrossings

        if (couponsToRemove > 0) {
            let removed = 0
            user.coupons = (user.coupons || []).filter(c => {
                if (removed < couponsToRemove && c.code?.startsWith('ECO-') && !c.used) {
                    removed++
                    return false // remove it
                }
                return true
            })
        }

        user.ecoPoints = newPoints
        user.coversReturned = Math.max(0, (user.coversReturned || 0) - numReturned)
        await user.save()

        return res.json({
            success: true,
            message: `Return cancelled. -${pointsToDeduct} eco-points deducted.`,
            pointsDeducted: pointsToDeduct,
            totalEcoPoints: newPoints
        })
    } catch (error) {
        console.error('cancelReturn error:', error)
        res.json({ success: false, message: error.message })
    }
}

// ─── ADMIN: GET /api/recycle/all-stats ───────────────────────────────────────
export const getAllEcoStats = async (req, res) => {
    try {
        // All orders with plastic covers info
        const orders = await orderModel.find(
            {},
            { userId: 1, plasticCovers: 1, coversReturned: 1, coverReturnedAt: 1, status: 1, date: 1, amount: 1 }
        ).sort({ date: -1 })

        // Aggregate totals
        const totalIssued = orders.reduce((sum, o) => sum + (o.plasticCovers || 1), 0)
        const totalReturned = orders.reduce((sum, o) => sum + (o.coversReturned || 0), 0)
        const returnRate = totalIssued > 0 ? Math.round((totalReturned / totalIssued) * 100) : 0

        // Fetch actual user data for all orders (use user account, not shipping address)
        const uniqueUserIds = [...new Set(orders.map(o => String(o.userId)).filter(Boolean))]
        const users = await userModel.find(
            { _id: { $in: uniqueUserIds } },
            { name: 1, email: 1, ecoPoints: 1, coversReceived: 1, coversReturned: 1 }
        )
        const userMap = Object.fromEntries(users.map(u => [String(u._id), u]))

        // Top eco users — aggregate covers from ALL orders per user (includes pre-feature orders)
        const topUserAgg = await orderModel.aggregate([
            {
                $group: {
                    _id: '$userId',
                    coversReceived: {
                        $sum: {
                            $cond: [
                                { $gt: [{ $ifNull: ['$plasticCovers', 0] }, 0] },
                                '$plasticCovers',
                                1  // default 1 for old orders without plasticCovers set
                            ]
                        }
                    },
                    coversReturned: { $sum: { $ifNull: ['$coversReturned', 0] } }
                }
            }
        ])
        // Map userId → aggregated cover counts
        const coversByUser = Object.fromEntries(
            topUserAgg.map(r => [String(r._id), { coversReceived: r.coversReceived, coversReturned: r.coversReturned }])
        )

        // Fetch user profile data for eco users only
        const topUserDocs = await userModel.find(
            { ecoPoints: { $gt: 0 } },
            { name: 1, email: 1, ecoPoints: 1 }
        ).sort({ ecoPoints: -1 }).limit(20)

        const topUsers = topUserDocs.map(u => {
            const covers = coversByUser[String(u._id)] || { coversReceived: 0, coversReturned: 0 }
            return {
                _id: u._id,
                name: u.name,
                email: u.email,
                ecoPoints: u.ecoPoints,
                coversReceived: covers.coversReceived,
                coversReturned: covers.coversReturned
            }
        })

        // Count eco coupons issued across all users (codes starting with ECO-)
        const allUsersWithEco = await userModel.find(
            { 'coupons.code': /^ECO-/ },
            { coupons: 1 }
        )
        const totalEcoCoupons = allUsersWithEco.reduce((sum, u) =>
            sum + (u.coupons || []).filter(c => c.code?.startsWith('ECO-')).length, 0
        )

        return res.json({
            success: true,
            summary: { totalIssued, totalReturned, returnRate, totalEcoCoupons },
            orders: orders.map(o => {
                const user = userMap[String(o.userId)] || {}
                return {
                    _id: o._id,
                    userId: o.userId,
                    customerName: user.name || '—',
                    customerEmail: user.email || '—',
                    plasticCovers: o.plasticCovers || 1,
                    coversReturned: o.coversReturned || 0,
                    coverReturnedAt: o.coverReturnedAt,
                    status: o.status,
                    date: o.date,
                    amount: o.amount
                }
            }),
            topUsers
        })
    } catch (error) {
        console.error('getAllEcoStats error:', error)
        res.json({ success: false, message: error.message })
    }
}
