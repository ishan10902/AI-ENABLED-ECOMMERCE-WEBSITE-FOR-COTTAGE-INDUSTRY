import mongoose from 'mongoose'

const optionSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    imageUrl: { type: String, default: '', trim: true },
    votes: { type: [String], default: [] }   // array of userIds
}, { _id: true })

const pollSchema = new mongoose.Schema({
    question: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    options: { type: [optionSchema], required: true },
    status: { type: String, enum: ['active', 'closed'], default: 'active' },
    endsAt: { type: Date, default: null },
    winner: { type: String, default: '' }       // winning option name
}, { timestamps: true })

const pollModel = mongoose.models.poll || mongoose.model('poll', pollSchema)

export default pollModel
