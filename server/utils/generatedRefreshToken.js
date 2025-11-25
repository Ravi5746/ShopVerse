import jwt from "jsonwebtoken";
import UserModel from "../models/user.model.js";

const generatedRefreshToken=async(userId)=>{
    const token = await jwt.sign(
        {id:userId},
        process.env.SECRET_KEY_REFRESH_TOKEN,
        {expiresIn:'30d'}
    )
    return token
    const updateRefreshToken= await UserModel.updateOne(
        {_id:userId},
        {
            refreshToken:token
        }
    )

}
export default generatedRefreshToken
