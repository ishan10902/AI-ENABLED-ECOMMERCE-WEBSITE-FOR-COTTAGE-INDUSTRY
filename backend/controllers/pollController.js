import pollModel from '../models/pollModel.js'

// ── Admin: create a poll ───────────────────────────────────────────────────
export const createPoll = async (req, res) => {
    try {
        const { question, description, options, endsAt } = req.body || {}

        if (!question || !Array.isArray(options) || options.length < 2) {
            return res.status(400).json({ success: false, message: 'A poll needs a question and at least 2 options' })
        }

        const cleanOptions = options.map(o => ({
            name: String(o.name || '').trim(),
            imageUrl: String(o.imageUrl || '').trim(),
            votes: []
        })).filter(o => o.name)

        if (cleanOptions.length < 2) {
            return res.status(400).json({ success: false, message: 'At least 2 valid option names are required' })
        }

        const poll = await pollModel.create({
            question: String(question).trim(),
            description: String(description || '').trim(),
            options: cleanOptions,
            endsAt: endsAt ? new Date(endsAt) : null
        })

        return res.json({ success: true, poll })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}

// ── Public: list all polls (newest first) ──────────────────────────────────
export const listPolls = async (req, res) => {
    try {
        const polls = await pollModel.find({}).sort({ createdAt: -1 }).limit(20)
        return res.json({ success: true, polls })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}

// ── Auth user: cast a vote ─────────────────────────────────────────────────
export const castVote = async (req, res) => {
    try {
        const { id } = req.params          // poll id
        const { optionId } = req.body      // option _id
        const userId = String(req.userId || req.body.userId || '')

        if (!userId) return res.status(401).json({ success: false, message: 'Login to vote' })

        const poll = await pollModel.findById(id)
        if (!poll) return res.status(404).json({ success: false, message: 'Poll not found' })
        if (poll.status === 'closed') return res.json({ success: false, message: 'This poll is closed' })

        // Check if user already voted in any option
        const alreadyVoted = poll.options.some(o => o.votes.includes(userId))
        if (alreadyVoted) return res.json({ success: false, message: 'You have already voted in this poll', alreadyVoted: true })

        // Find target option
        const option = poll.options.id(optionId)
        if (!option) return res.status(404).json({ success: false, message: 'Option not found' })

        option.votes.push(userId)
        await poll.save()

        return res.json({ success: true, poll })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}

// ── Admin: close a poll and declare winner ─────────────────────────────────
export const closePoll = async (req, res) => {
    try {
        const { id } = req.params
        const poll = await pollModel.findById(id)
        if (!poll) return res.status(404).json({ success: false, message: 'Poll not found' })

        // Find option with most votes
        let winnerName = ''
        let maxVotes = -1
        poll.options.forEach(o => {
            if (o.votes.length > maxVotes) {
                maxVotes = o.votes.length
                winnerName = o.name
            }
        })

        poll.status = 'closed'
        poll.winner = winnerName
        await poll.save()

        return res.json({ success: true, poll })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}

// ── Admin: delete a poll ───────────────────────────────────────────────────
export const deletePoll = async (req, res) => {
    try {
        const { id } = req.params
        const removed = await pollModel.findByIdAndDelete(id)
        if (!removed) return res.status(404).json({ success: false, message: 'Poll not found' })
        return res.json({ success: true })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}

// ── Auth user: cancel (retract) a vote ────────────────────────────────────
export const cancelVote = async (req, res) => {
    try {
        const { id } = req.params          // poll id
        const userId = String(req.userId || req.body.userId || '')

        if (!userId) return res.status(401).json({ success: false, message: 'Login required' })

        const poll = await pollModel.findById(id)
        if (!poll) return res.status(404).json({ success: false, message: 'Poll not found' })
        if (poll.status === 'closed') return res.json({ success: false, message: 'Cannot retract vote — poll is closed' })

        // Remove userId from whichever option contains it
        let removed = false
        poll.options.forEach(o => {
            const idx = o.votes.indexOf(userId)
            if (idx !== -1) {
                o.votes.splice(idx, 1)
                removed = true
            }
        })

        if (!removed) return res.json({ success: false, message: 'No vote found to cancel' })

        await poll.save()
        return res.json({ success: true, poll })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: error.message })
    }
}
