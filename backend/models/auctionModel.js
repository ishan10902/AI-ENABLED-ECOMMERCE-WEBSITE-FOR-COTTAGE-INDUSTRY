import mongoose from 'mongoose'

const bidSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    userName: { type: String, default: '' },
    amount: { type: Number, required: true },
    bidAt: { type: Date, default: Date.now }
}, { _id: true })

const auctionSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '', trim: true },
    startingBid: { type: Number, required: true, min: 0 },
    currentBid: { type: Number, default: 0 },
    bids: { type: [bidSchema], default: [] },
    endsAt: { type: Date, required: true },
    status: { type: String, enum: ['active', 'sold', 'unsold'], default: 'active' },
    winnerId: { type: String, default: '' },
    winnerName: { type: String, default: '' }
}, { timestamps: true })

const auctionModel = mongoose.models.auction || mongoose.model('auction', auctionSchema)

export default auctionModel
