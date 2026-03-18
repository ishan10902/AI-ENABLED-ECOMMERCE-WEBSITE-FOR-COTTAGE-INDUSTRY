import express from 'express';
import { loginUser, registerUser, adminLogin, getAddresses, deleteAddress, addAddress, getProfile, getUserCount } from '../controllers/userController.js';
import authUser from '../middleware/Auth.js';
import adminAuth from '../middleware/adminAuth.js';

const userRouter = express.Router();

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
userRouter.post('/admin', adminLogin)

// Address Book endpoints
userRouter.get('/addresses', authUser, getAddresses)
userRouter.post('/addresses', authUser, addAddress)
userRouter.delete('/addresses/:id', authUser, deleteAddress)

// Profile endpoint
userRouter.get('/me', authUser, getProfile)

// Admin analytics
userRouter.get('/count', adminAuth, getUserCount)


export default userRouter;