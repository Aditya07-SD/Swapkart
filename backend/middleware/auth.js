import jwt from 'jsonwebtoken'

const authUser = async (req, res, next) => {
    

    try {
        const token = req.headers.token;
        // console.log("auth middleware bhaiya :",req.headers)
        if(!token){
            return res.json({ success:false, message:'Not authorized Login Again'})
        }

        const token_decode = jwt.verify(token, process.env.JWT_SECRET)
        // console.log("auth middleware wala token_decode userId :",token_decode)
        req.body.userId = token_decode.id
        next()
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message})
    }
}

export default authUser