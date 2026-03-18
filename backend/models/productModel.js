import mongoose from "mongoose"

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: Array, required: true },
    category: { type: String, required: true },
    sizes: { type: Array, required: true },
    bestseller: { type: Boolean, required: true },
    date: { type: Number, required: true },
    customization: {
        enabled: { type: Boolean, default: false },
        colors: { type: [String], default: [] },
        patterns: { type: [String], default: [] },
        maxTextLength: { type: Number, default: 0 },
        allowImage: { type: Boolean, default: false },
        maskUrl: { type: String, default: '' }
    },
    totalViews: { type: Number, default: 0 },
    totalPurchases: { type: Number, default: 0 }

})

const productModel = mongoose.models.product || mongoose.model("product", productSchema);

export default productModel
