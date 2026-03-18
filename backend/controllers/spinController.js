import userModel from '../models/userModel.js'

const REWARDS = [
    { label: '5% Off', discount: 5, isFreeShipping: false },
    { label: '10% Off', discount: 10, isFreeShipping: false },
    { label: '15% Off', discount: 15, isFreeShipping: false },
    { label: 'Free Shipping', discount: 0, isFreeShipping: true },
    { label: 'Better Luck Next Time', discount: 0, isFreeShipping: false, isNoReward: true },
]

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = 'SPIN-'
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return code
}

// POST /api/spin/spin
const spinWheel = async (req, res) => {
    try {
        const userId = req.userId || req.body?.userId
        if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })

        const user = await userModel.findById(userId)
        if (!user) return res.status(404).json({ success: false, message: 'User not found' })

        const now = new Date()

        // Check cooldown
        if (user.lastSpinDate) {
            const elapsed = now - new Date(user.lastSpinDate)
            if (elapsed < SEVEN_DAYS_MS) {
                const nextSpinAt = new Date(new Date(user.lastSpinDate).getTime() + SEVEN_DAYS_MS)
                return res.json({
                    success: false,
                    cooldown: true,
                    nextSpinAt,
                    message: 'You have already spun this week. Come back later!'
                })
            }
        }

        // Pick a reward
        const rewardIndex = Math.floor(Math.random() * REWARDS.length)
        const reward = REWARDS[rewardIndex]

        user.lastSpinDate = now

        let coupon = null
        if (!reward.isNoReward) {
            const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days
            coupon = {
                code: generateCode(),
                reward: reward.label,
                discount: reward.discount,
                isFreeShipping: reward.isFreeShipping,
                expiresAt,
                used: false
            }
            user.coupons.push(coupon)
        }

        await user.save()

        return res.json({
            success: true,
            reward: reward.label,
            rewardIndex,
            coupon: coupon ? {
                code: coupon.code,
                reward: coupon.reward,
                discount: coupon.discount,
                isFreeShipping: coupon.isFreeShipping,
                expiresAt: coupon.expiresAt
            } : null
        })
    } catch (error) {
        console.error(error)
        res.json({ success: false, message: error.message })
    }
}

// GET /api/spin/coupons
const getCoupons = async (req, res) => {
    try {
        const userId = req.userId || req.body?.userId
        if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })

        const user = await userModel.findById(userId, { coupons: 1, lastSpinDate: 1 })
        if (!user) return res.status(404).json({ success: false, message: 'User not found' })

        const now = new Date()
        // Return all coupons (used + unused) that haven't expired, preserving `used` flag
        const allCoupons = (user.coupons || []).filter(c => new Date(c.expiresAt) > now)

        let nextSpinAt = null
        let canSpin = true
        if (user.lastSpinDate) {
            const elapsed = now - new Date(user.lastSpinDate)
            if (elapsed < SEVEN_DAYS_MS) {
                canSpin = false
                nextSpinAt = new Date(new Date(user.lastSpinDate).getTime() + SEVEN_DAYS_MS)
            }
        }

        return res.json({
            success: true,
            coupons: allCoupons,
            lastSpinDate: user.lastSpinDate,
            canSpin,
            nextSpinAt
        })
    } catch (error) {
        console.error(error)
        res.json({ success: false, message: error.message })
    }
}

// POST /api/spin/apply  – validate coupon code and return discount info
const applyCoupon = async (req, res) => {
    try {
        const userId = req.userId || req.body?.userId
        const { code } = req.body
        if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })
        if (!code) return res.status(400).json({ success: false, message: 'No coupon code provided' })

        const user = await userModel.findById(userId)
        if (!user) return res.status(404).json({ success: false, message: 'User not found' })

        const trimmedCode = code.trim().toUpperCase()
        const now = new Date()

        // Find the coupon by code first (regardless of used/expiry status)
        const anyCoupon = (user.coupons || []).find(c => c.code === trimmedCode)

        if (!anyCoupon) {
            return res.json({ success: false, message: 'Coupon code not found. Please check and try again.' })
        }

        // Specific message if already used
        if (anyCoupon.used) {
            return res.json({
                success: false,
                alreadyUsed: true,
                message: 'This coupon has already been used. Each coupon can only be redeemed once.'
            })
        }

        // Specific message if expired
        if (new Date(anyCoupon.expiresAt) <= now) {
            return res.json({
                success: false,
                expired: true,
                message: `This coupon expired on ${new Date(anyCoupon.expiresAt).toLocaleDateString()}. Spin again to get a new one!`
            })
        }

        return res.json({
            success: true,
            coupon: {
                code: anyCoupon.code,
                reward: anyCoupon.reward,
                discount: anyCoupon.discount,
                isFreeShipping: anyCoupon.isFreeShipping
            }
        })
    } catch (error) {
        console.error(error)
        res.json({ success: false, message: error.message })
    }
}

// POST /api/spin/redeem  – mark coupon as used (called by order placement)
const redeemCoupon = async (req, res) => {
    try {
        const userId = req.userId || req.body?.userId
        const { code } = req.body
        if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })
        if (!code) return res.status(400).json({ success: false, message: 'No coupon code provided' })

        const user = await userModel.findById(userId)
        if (!user) return res.status(404).json({ success: false, message: 'User not found' })

        const now = new Date()
        const coupon = (user.coupons || []).find(
            c => c.code === code.trim().toUpperCase() && !c.used && new Date(c.expiresAt) > now
        )

        if (!coupon) {
            return res.json({ success: false, message: 'Invalid or expired coupon code' })
        }

        coupon.used = true
        await user.save()

        return res.json({ success: true, message: 'Coupon redeemed successfully' })
    } catch (error) {
        console.error(error)
        res.json({ success: false, message: error.message })
    }
}

export { spinWheel, getCoupons, applyCoupon, redeemCoupon }
