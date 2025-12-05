import userModel from "../models/userModel.js";
import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";




const createToken=(id)=>{
    return jwt.sign({id},process.env.JWT_SECRET)
}

// Get current user's profile
const getProfile = async (req, res) => {
    try {
        const userId = req.userId || req.body?.userId
        if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })

        const user = await userModel.findById(userId, { name: 1, email: 1, addresses: 1 })
        if (!user) return res.status(404).json({ success: false, message: 'User not found' })

        return res.json({ success: true, user })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}



//Route for user login
const loginUser = async (req,res) =>{

    try{
        const {email,password} = req.body;

        const user = await userModel.findOne({email});

        if(!user){

            return res.json({success:false, message:"User doesnot exists"})
            
            
        }

        const isMatch = await bcrypt.compare(password,user.password);

        if(isMatch){

            const token = createToken(user._id)
            res.json({success:true,token})
        }
        else
        {
            res.json({success:false, message: 'Invalid credential'})
        }
    }catch(error)
    {
        console.log(error);
        res.json({success:false,message:error.message})
    }

}


//Route for user register

const registerUser = async (req,res) =>{
    try{
        const {name, email, password} = req.body;


        //checking user already exist or not

        const exists = await userModel.findOne({email});

        if(exists){
            return res.json({success:false, message:"User already exists"})
        }

        //validating email format and strong password

        if(!validator.isEmail(email)){

            return res.json({success:false, message:"please enter a valid email"})

        }
        if(password.length < 8){

            return res.json({success:false, message:"please enter a strong password"})

        }

        //hashing user password

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password,salt)

        const newUser = new userModel({
            name,
            email,
            password:hashedPassword
        })

        const user = await newUser.save()

        const token = createToken(user._id)
        res.json({success:true,token})



    }catch(error){
        console.log(error);
        res.json({success:false,message:error.message})

    }

}





//Route for admin login
const adminLogin = async (req,res) =>{

    try {

        const {email,password} = req.body

        if(email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {

            const token = jwt.sign(email+password,process.env.JWT_SECRET);

            res.json({success:true,token})


        }
        else{
            res.json({success:false,message:"Invalid credentials"})
        }
        
    } catch (error) {
        console.log(error);
        res.json({success:false,message:error.message})
        
    }



}


// Address Book: get saved addresses for logged-in user
const getAddresses = async (req, res) => {
    try {
        const userId = req.userId || req.body?.userId
        if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })

        const user = await userModel.findById(userId, { addresses: 1 })
        if (!user) return res.status(404).json({ success: false, message: 'User not found' })

        res.json({ success: true, addresses: user.addresses || [] })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// Address Book: delete address by id for logged-in user
const deleteAddress = async (req, res) => {
    try {
        const userId = req.userId || req.body?.userId
        const { id } = req.params
        if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' })
        if (!id) return res.status(400).json({ success: false, message: 'Missing address id' })

        const user = await userModel.findById(userId)
        if (!user) return res.status(404).json({ success: false, message: 'User not found' })

        const before = user.addresses?.length || 0
        user.addresses = (user.addresses || []).filter(a => String(a._id) !== String(id))
        const after = user.addresses.length
        await user.save()

        const removed = before !== after
        return res.json({ success: true, removed })
    } catch (error) {
        console.log(error)
        return res.json({ success: false, message: error.message })
    }
}

export {loginUser,registerUser,adminLogin,getAddresses,deleteAddress,getProfile}