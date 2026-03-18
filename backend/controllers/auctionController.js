import auctionModel from '../models/auctionModel.js'
import userModel from '../models/userModel.js'

// ── Auto-close expired auctions (called on every read) ────────────────────
const autoCloseIfExpired = async (auction) => {
    if (auction.status !== 'active') return auction
    if (new Date() < new Date(auction.endsAt)) return auction

    // Time is up — find the highest bid and declare winner
    if (auction.bids.length === 0) {
        auction.status = 'unsold'
    } else {
        const winningBid = auction.bids.reduce((max, b) => b.amount > max.amount ? b : max, auction.bids[0])
        auction.status = 'sold'
        auction.winnerId = winningBid.userId
        auction.winnerName = winningBid.userName
        auction.currentBid = winningBid.amount
    }

    await auction.save()
    return auction
}

// ── Public: list all auctions (newest first) ───────────────────────────────
export const listAuctions = async (req, res) => {
    try {
        const auctions = await auctionModel.find({}).sort({ createdAt: -1 })
        // Auto-close any that have expired while status is still 'active'
        await Promise.all(auctions.map(a => autoCloseIfExpired(a)))
        return res.json({ success: true, auctions })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}

// ── Public: get a single auction ───────────────────────────────────────────
export const getAuction = async (req, res) => {
    try {
        const { id } = req.params
        let auction = await auctionModel.findById(id)
        if (!auction) return res.status(404).json({ success: false, message: 'Auction not found' })
        auction = await autoCloseIfExpired(auction)
        return res.json({ success: true, auction })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}

// ── Admin: create an auction ───────────────────────────────────────────────
export const createAuction = async (req, res) => {
    try {
        const { title, description, imageUrl, startingBid, endsAt } = req.body || {}
        if (!title || !startingBid || !endsAt) {
            return res.status(400).json({ success: false, message: 'title, startingBid and endsAt are required' })
        }
        const auction = await auctionModel.create({
            title: String(title).trim(),
            description: String(description || '').trim(),
            imageUrl: String(imageUrl || '').trim(),
            startingBid: Number(startingBid),
            currentBid: Number(startingBid),
            endsAt: new Date(endsAt)
        })
        return res.json({ success: true, auction })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}

// ── Admin: update auction details ──────────────────────────────────────────
export const updateAuction = async (req, res) => {
    try {
        const { id } = req.params
        const { title, description, imageUrl, endsAt } = req.body || {}
        const auction = await auctionModel.findById(id)
        if (!auction) return res.status(404).json({ success: false, message: 'Auction not found' })
        if (title) auction.title = String(title).trim()
        if (description !== undefined) auction.description = String(description).trim()
        if (imageUrl !== undefined) auction.imageUrl = String(imageUrl).trim()
        if (endsAt) auction.endsAt = new Date(endsAt)
        await auction.save()
        return res.json({ success: true, auction })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}

// ── Admin: delete an auction ───────────────────────────────────────────────
export const deleteAuction = async (req, res) => {
    try {
        const { id } = req.params
        const removed = await auctionModel.findByIdAndDelete(id)
        if (!removed) return res.status(404).json({ success: false, message: 'Auction not found' })
        return res.json({ success: true })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}

// ── Auth user: place a bid ─────────────────────────────────────────────────
export const placeBid = async (req, res) => {
    try {
        const { id } = req.params
        const amount = Number(req.body?.amount || 0)
        const userId = String(req.userId || req.body?.userId || '')

        if (!userId) return res.status(401).json({ success: false, message: 'Login to bid' })
        if (!amount || isNaN(amount)) return res.status(400).json({ success: false, message: 'Invalid bid amount' })

        const auction = await auctionModel.findById(id)
        if (!auction) return res.status(404).json({ success: false, message: 'Auction not found' })
        if (auction.status !== 'active') return res.json({ success: false, message: 'This auction is no longer active' })
        if (new Date() > new Date(auction.endsAt)) return res.json({ success: false, message: 'Auction has ended' })
        if (amount <= auction.currentBid) {
            return res.json({ success: false, message: `Bid must be higher than current bid of ₹${auction.currentBid}` })
        }

        // Get user name for display
        let userName = 'Anonymous'
        try {
            const user = await userModel.findById(userId).select('name email')
            if (user) userName = user.name || user.email || 'Anonymous'
        } catch (_) { /* ignore */ }

        auction.bids.push({ userId, userName, amount, bidAt: new Date() })
        auction.currentBid = amount
        await auction.save()

        return res.json({ success: true, auction })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}

// ── Admin: close an auction and set winner ────────────────────────────────
export const closeAuction = async (req, res) => {
    try {
        const { id } = req.params
        const auction = await auctionModel.findById(id)
        if (!auction) return res.status(404).json({ success: false, message: 'Auction not found' })

        if (auction.bids.length === 0) {
            auction.status = 'unsold'
        } else {
            // Highest bid is the last one (bids are appended in ascending order)
            const winningBid = auction.bids.reduce((max, b) => b.amount > max.amount ? b : max, auction.bids[0])
            auction.status = 'sold'
            auction.winnerId = winningBid.userId
            auction.winnerName = winningBid.userName
        }

        await auction.save()
        return res.json({ success: true, auction })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}
