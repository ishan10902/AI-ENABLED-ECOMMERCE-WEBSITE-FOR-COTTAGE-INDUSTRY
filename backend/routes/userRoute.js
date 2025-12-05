import express from 'express';
import { loginUser,registerUser,adminLogin, getAddresses, deleteAddress, getProfile } from '../controllers/userController.js';
import authUser from '../middleware/Auth.js';

const userRouter = express.Router();

userRouter.post('/register',registerUser)
userRouter.post('/login',loginUser)
userRouter.post('/admin',adminLogin)

// Address Book endpoints
userRouter.get('/addresses', authUser, getAddresses)
userRouter.delete('/addresses/:id', authUser, deleteAddress)

// Profile endpoint
userRouter.get('/me', authUser, getProfile)


export default userRouter;