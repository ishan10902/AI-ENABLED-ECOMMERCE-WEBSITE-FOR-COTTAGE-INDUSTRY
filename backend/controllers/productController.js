import { v2 as cloudinary } from "cloudinary"
import productModel from "../models/productModel.js"
//function for add product

const addProduct = async (req, res) => {

    try {
        const { name, description, price, category, sizes, bestseller } = req.body

        const image1 = req.files.image1 && req.files.image1[0]
        const image2 = req.files.image2 && req.files.image2[0]
        const image3 = req.files.image3 && req.files.image3[0]
        const image4 = req.files.image4 && req.files.image4[0]

        const images = [image1, image2, image3, image4].filter((item) => item !== undefined)

        let imagesUrl = await Promise.all(
            images.map(async (item) => {
                let result = await cloudinary.uploader.upload(item.path, { resource_type: 'image' });
                return result.secure_url


            })
        )


        // Customization payload (optional)
        let customization = undefined
        try {
            const enabled = (req.body.customizationEnabled === 'true' || req.body.customizationEnabled === true)
            if (enabled) {
                const colors = (req.body.customizationColors || '').split(',').map(s => s.trim()).filter(Boolean)
                const patterns = (req.body.customizationPatterns || '').split(',').map(s => s.trim()).filter(Boolean)
                const maxTextLength = Number(req.body.customizationMaxTextLength) || 0
                const allowImage = (req.body.customizationAllowImage === 'true' || req.body.customizationAllowImage === true)
                const maskUrl = typeof req.body.customizationMaskUrl === 'string' ? req.body.customizationMaskUrl.trim() : ''
                customization = { enabled, colors, patterns, maxTextLength, allowImage, ...(maskUrl ? { maskUrl } : {}) }
            }
        } catch (e) {
            customization = undefined
        }

        const productData = {
            name,
            description,
            category,
            price: Number(price),
            bestseller: bestseller === "true" ? true : false,
            sizes: JSON.parse(sizes),
            image: imagesUrl,
            date: Date.now(),
            ...(customization ? { customization } : {})
        }

        console.log(productData);

        const product = new productModel(productData);
        await product.save()

        res.json({ success: true, message: "Product Added" })
    } catch (error) {

        console.log(error)

        res.json({ success: false, message: error.message })
    }



}

//function for list product

const listProducts = async (req, res) => {

    try {
        const products = await productModel.find({});
        res.json({ success: true, products })

    } catch (error) {

        console.log(error)

        res.json({ success: false, message: error.message })

    }

}

//function for remove product

const removeProduct = async (req, res) => {

    try {

        await productModel.findByIdAndDelete(req.body.id)
        res.json({ success: true, message: "Product Removed" })

    } catch (error) {

        console.log(error)

        res.json({ success: false, message: error.message })

    }

}

//function for singgle product info

const singleProduct = async (req, res) => {

    try {
        const { productId } = req.body
        const product = await productModel.findById(productId)
        res.json({ success: true, product })

    } catch (error) {
        console.log(error)

        res.json({ success: false, message: error.message })

    }

}

// function for searching products with filters

// Helper to coerce potential string numbers like "50,000" or with currency to Number
const toNumber = (val) => {
    if (typeof val === 'number') return val
    if (typeof val !== 'string') return undefined
    const cleaned = val.replace(/[^0-9.]/g, '')
    if (!cleaned) return undefined
    const num = Number(cleaned)
    return Number.isFinite(num) ? num : undefined
}

const searchProducts = async (req, res) => {
    try {
        const { q, category, minPrice, maxPrice, limit, sort } = req.query

        const query = {}

        // Category filter (explicit param wins)
        if (category && typeof category === 'string') {
            query.category = { $regex: new RegExp(category.trim(), 'i') }
        }

        // Free-text q can try to match name/description and maybe infer category
        if (q && typeof q === 'string' && q.trim()) {
            const qTrim = q.trim()
            // Basic text match on name/description
            query.$or = [
                { name: { $regex: new RegExp(qTrim, 'i') } },
                { description: { $regex: new RegExp(qTrim, 'i') } }
            ]
        }

        // Price range
        const min = toNumber(minPrice)
        const max = toNumber(maxPrice)
        if (min != null || max != null) {
            query.price = {}
            if (min != null) query.price.$gte = min
            if (max != null) query.price.$lte = max
        }

        // Sorting: e.g., price_asc, price_desc, latest
        let sortSpec = { date: -1 }
        if (sort === 'price_asc') sortSpec = { price: 1 }
        else if (sort === 'price_desc') sortSpec = { price: -1 }
        else if (sort === 'latest') sortSpec = { date: -1 }

        const lim = Math.min(Number(limit) || 20, 50)

        const products = await productModel.find(query)
            .sort(sortSpec)
            .limit(lim)

        return res.json({ success: true, products })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}

// Increment totalViews when a user opens a product page
const incrementView = async (req, res) => {
    try {
        const { productId } = req.params
        if (!productId) return res.status(400).json({ success: false, message: 'Missing productId' })
        await productModel.findByIdAndUpdate(productId, { $inc: { totalViews: 1 } })
        res.json({ success: true })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

export { listProducts, addProduct, removeProduct, singleProduct, searchProducts, incrementView }