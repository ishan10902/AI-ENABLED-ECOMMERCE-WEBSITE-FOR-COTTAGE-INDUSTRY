import express from 'express'
import { getMaintenance, setMaintenance } from '../controllers/settingsController.js'
import authAdmin from '../middleware/auth.js'

const settingsRouter = express.Router()

settingsRouter.get('/maintenance', getMaintenance)
settingsRouter.post('/maintenance', authAdmin, setMaintenance)

export default settingsRouter
