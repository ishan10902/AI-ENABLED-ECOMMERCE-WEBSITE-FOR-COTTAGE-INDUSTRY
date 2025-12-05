import jwt from 'jsonwebtoken'

const authUser = async (req,res,next) =>{

    const {token} =req.headers;


    if (!token) {
        return res.json({success:false,message: 'Not Authorized Login Again'});
        
    }
    try {
        const token_decode = jwt.verify(token, process.env.JWT_SECRET)

        // Ensure req.body exists even for GET requests
        if (!req.body) req.body = {}
        req.body.userId = token_decode.id
        // Also set on request object for handlers that don't read body on GET
        req.userId = token_decode.id
        next()


        
    } catch (error) {
        console.log(error)
        res.json({success:false, message: error.message})
        
    }

}

export default authUser