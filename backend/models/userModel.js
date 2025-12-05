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
    ]
}, { minimize: false })

const userModel = mongoose.models.user || mongoose.model('user',userSchema);

export default userModel