import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    cartData: { type: Object, default: {} },
    addresses: [
        {
            firstName: { type: String, required: false },
            lastName: { type: String, required: false },
            email: { type: String, required: false },
            street: { type: String, required: false },
            city: { type: String, required: false },
            state: { type: String, required: false },
            zipcode: { type: String, required: false },
            country: { type: String, required: false },
            phone: { type: String, required: false },
        }
    ],
    lastSpinDate: { type: Date, default: null },
    // Plastic Cover Recycling System
    ecoPoints: { type: Number, default: 0 },
    coversReceived: { type: Number, default: 0 },
    coversReturned: { type: Number, default: 0 },
    coupons: [
        {
            code: { type: String, required: true },
            reward: { type: String, required: true },
            discount: { type: Number, default: 0 }, // percentage, 0 = free shipping
            isFreeShipping: { type: Boolean, default: false },
            expiresAt: { type: Date, required: true },
            used: { type: Boolean, default: false },
            createdAt: { type: Date, default: Date.now }
        }
    ]
}, { minimize: false })

const userModel = mongoose.models.user || mongoose.model('user', userSchema);

export default userModel