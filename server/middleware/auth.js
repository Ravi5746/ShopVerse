import jwt from "jsonwebtoken";
import dotenv from 'dotenv'
dotenv.config()
const auth = async(req,res,next)=>{
    try {
        const token= req.cookies.accessToken || req.headers?.authorization?.split(" ")[1];  //-->["bearer","token"] bearee token
        // console.log('token',token)
        if(!token){
            return res.status(401).json({
                message:"provide token"
            })
        }
            const decode= await jwt.verify(token,process.env.SECRET_KEY_ACCESS_TOKEN)

            console.log("decoded",decode)
            if(!decode){
                res.status(401).json({
                    message:"unauthozied access",
                    error:true,
                    success:false
                })
            }
            req.userId=decode.id
            console.log(req.userId)
            next();

        
    } catch (error) {
        return res.status(500).json({
            message:error.message || error,
            error:true,
            success:false
        })
    }
}
export default auth;