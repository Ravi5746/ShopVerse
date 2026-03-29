import sendEmail from "../config/sendemail.js";
import UserModel from "../models/user.model.js";
import bcryprjs from 'bcryptjs'
import verifyEmailTemplate from "../utils/verifyEmailTemplate.js";
import generatedAccessToken from "../utils/generatedAccessToken.js";
import generatedRefreshToken from "../utils/generatedRefreshToken.js";
import cookie from 'cookie-parser'
import { json } from "express";
import uploadImageCloudinary from "../utils/uploadImageCloudinary.js";
import generatedotp from "../utils/genratedotp.js";
import forgotPasswordTemplate from "../utils/forgotPasswordTemplate.js";
import jwt from 'jsonwebtoken'
export async function registerUserController(req, res) {
    try {
        const { name, email, password } = req.body
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "provide email,name or password",
                error: true,
                success: false
            })
        }
        const user = await UserModel.findOne({ email })
        console.log(user)
        if (user) {
            return res.json({
                message: "already registered user",
                error: true,
                success: false
            })
        }
        const salt = await bcryprjs.genSalt(10)
        const hashPassword = await bcryprjs.hash(password, salt)
        const playload = {
            name,
            email,
            password: hashPassword
        }

        const newUser = new UserModel(playload)
        const save = await newUser.save()
        const verifyEmailurl = `${process.env.FRONTEND_URL}/verify-email?code=${save._id}`
        console.log(verifyEmailurl);
        console.log(email)
        const verifyEmail = await sendEmail({
            to: email,
            subject: "verify email from ShopVerse",
            html: verifyEmailTemplate({ name, verifyEmailurl })
        })
        console.log(name)
        return res.json({
            message: "user created succesfully",
            error: false,
            success: true,
            data: save
        })

    }
    catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }

}
export async function verifyEmailController(req, res) {

    try {
        const { code } = req.body;
        const user = await UserModel.findOne({ _id: code })
        if (!user) {
            return res.status(400).json({
                message: "invalid Code id",
                error: true,
                success: false
            })
        }
        const updateUser = await UserModel.updateOne({ _id: code }, { varify_email: true })
        return res.json({
            message: "verify email done",
            error: false
        })

    } catch (error) {
        return res.status(500).json({
            message: error,
            error: true,
            success: false
        })
    }
}
//login Controller
export async function loginController(req, res) {
    try {
        const { email, password } = req.body
        if (!email || !password) {
            res.status(400).json({
                message: "email or password not provided from user",
                error: true,
                success: false
            })

        }
        const user = await UserModel.findOne({ email })
        if (!user) {
            return res.status(400).json({
                message: "user not registered",
                error: true,
                success: false
            })
        }
        if (user.status !== "Active") {
            res.status(400).json({
                message: "contact to admin",
                error: true,
                success: false
            })
        }
        const checkPassword = await bcryprjs.compare(password, user.password)
        if (!checkPassword) {
            return res.status(400).json({
                message: "Check your password",
                error: true,
                success: false
            })
        }
        const accessToken = await generatedAccessToken(user._id)
        const refreshToken = await generatedRefreshToken(user._id)
        const CookieOption = {
            httpOnly: true,
            secure: false,
            sameSite: "None"
        }
        const updatUser = await UserModel.findByIdAndUpdate(user._id,
            {
                last_login_date: new Date()
            }
        )
        console.log(user.last_login_date)
        res.cookie('accessToken', accessToken, CookieOption)
        res.cookie('refreshToken', refreshToken, CookieOption)
        return res.json({
            message: "login successfully",
            success: true,
            data: {
                accessToken, refreshToken
            }
        })


    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}
//logout controller
export async function logoutController(req, res) {

    try {
        const userId = req.userId// coming from auth middleware
        console.log(userId)
        const CookieOption = {
            httpOnly: true,
            secure: false,
            sameSite: "None"
        }
        res.clearCookie("accessToken", CookieOption)
        res.clearCookie("refreshToken", CookieOption)

        const removeRefreshToken = await UserModel.findByIdAndUpdate(userId,
            {
                refreshToken: ""
            }
        )
        return res.json({
            message: "loggout successfully",
            error: false,
            success: true
        })



    } catch (error) {
        return res.status(500).json({
            error: error.message || error,
            error: true,
            success: false
        })
    }

}

export async function uplaodAvatar(req, res) {
    try {
        const userId = req.userId//auth middleware
        const image = req.file//multer middleware
        console.log("image", image)
        const upload = await uploadImageCloudinary(image)
        const updateUser = await UserModel.findByIdAndUpdate(userId, {
            avatar: upload.url
        })
        return res.json({
            message: "profile uploaded",
            success: true,
            error: false,
            data: {
                _id: userId,
                avatar: upload.url
            }
        })



    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }

}
//udate user detail
export async function updateUserDetails(req, res) {
    try {
        const userId = req.userId
        const { name, email, mobile, password } = req.body
        let hashPassword = ""
        if (password) {
            const salt = await bcryprjs.genSalt(10)
            hashPassword = await bcryprjs.hash(password, salt)
        }
        const updateUser = await UserModel.findByIdAndUpdate(userId,
            {
                ...(name && { name: name }),
                ...(email && { email: email }),
                ...(mobile && { mobile: mobile }),
                ...(password && { password: hashPassword }),
            }
        )
        return res.json({
            message: "update user succesfully",
            error: false,
            success: true,
            data: updateUser
        })


    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }

}
//forgot password not login
export async function forgotPasswordController(req, res) {
    try {
        const { email } = req.body
        const user = await UserModel.findOne({ email })
        if (!user) {
            return res.status(400).json({
                message: "user not available",
                error: true,
                success: false
            })
        }

        const otp = generatedotp()
        const expireTime = new Date(Date.now() + 60 * 60 * 1000)  //1hr
        const update = await UserModel.findByIdAndUpdate(user._id, {
            forgot_password_otp: otp,
            forgot_password_expiry: new Date(expireTime).toISOString() // or like tis expireTime
        })
        await sendEmail({
            to: email,
            subject: "forgot password from ShopVerse",
            html: forgotPasswordTemplate({ name: user.name, otp: otp })
        })
        return res.json({
            message: "check your email",
            error: false,
            success: true
        })


    } catch (error) {
        res.status(500).json({
            message: error.message || error,
            error: true,
            success: false

        })
    }


}
// verify 
export async function verifyforgotPasswordOtp(req, res) {
    try {
        const { email, otp } = req.body
        if (!email || !otp) {
            return res.status(400).json({
                message: "provide required field email, otp.",
                error: true,
                success: false
            })
        }
        const user = await UserModel.findOne({ email })

        if (!user) {
            return res.status(400).json({
                message: "user not available",
                error: true,
                success: false
            })
        }
        const currentTime = new Date().toISOString()
        // console.log(currentTime, "otp time ->", user.forgot_password_expiry, "normal:", new Date())
        if (user.forgot_password_expiry < currentTime) {
            return res.status(400).json({
                message: "otp expired",
                error: true,
                success: false
            })
        }
        if (otp !== user.forgot_password_otp) {
            return res.status(400).json({
                message: "invalid otp",
                error: true,
                success: false
            })
        }

        const updateUser = await UserModel.findByIdAndUpdate(user?._id, {
            forgot_password_expiry: "",
            forgot_password_otp: ""
        })


        //if otp is not expired
        //otp=== user.forgot_password_otp
        return res.json({
            message: "verified otp successfull",
            error: false,
            success: true
        })


    } catch (error) {
        res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })

    }

}
// reset password

export async function resetPassword(req, res) {
    try {
        const { email, newPassword, confirmPassword } = req.body
        if (!email || !newPassword || !confirmPassword) {
            return res.status(400).json({
                message: "provide required fields email,newpassword or confirmpassword"
            })
        }
        const user = await UserModel.findOne({ email })

        if (!user) {
            return res.status(400).json({
                message: "email not available",
                error: true,
                success: false
            })
        }
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message: "newpassword does not match confirmpassword"
            })
        }
        const salt = await bcryprjs.genSalt(10)
        const hashPassword = await bcryprjs.hash(newPassword, salt)
        const update = await UserModel.findByIdAndUpdate(user._id, {
            password: hashPassword
        })
        return res.json({
            message: "password updated succesully",
            error: false,
            success: true
        })
    } catch (error) {
        return res.status(400).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}
//refresh token controller
export async function refreshToken(req, res) {
    try {
        const refreshToken = req.cookies.refreshToken || req?.headers?.authorization?.split(" ")[1]
        if (!refreshToken) {
            return res.status(401).json({
                message: "invalid token",
                error: true,
                success: false
            })
        }
        console.log("refreshToken: ", refreshToken)
        const verifyToken = await jwt.verify(refreshToken, process.env.SECRET_KEY_REFRESH_TOKEN)
        if (!verifyToken) {
            return res.status(401).json({
                message: "token expired",
                error: true,
                success: false
            })
        }
        const userId = verifyToken._id
        const newAccessToken = await generatedAccessToken(userId)
        const CookieOption = {
            httpOnly: true,
            secure: false,
            sameSite: "None"
        }
        res.cookie("accessToken", newAccessToken, CookieOption)

        return res.json({
            message: "new access token generated",
            error: false,
            success: true,
            data: {
                accessToken: newAccessToken
            }
        })



    } catch (error) {
        res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }

}
//get userlogin details
export async function userDetails(req, res) {
    try {
        const userId = req.userId
        console.log("user", userId)
        const user = await UserModel.findById(userId).select("-password -refreshToken")
        return res.json({
            message: 'user deatail',
            data: user,
            error: false,
            success: true
        })
    } catch (error) {
        return res.status(500).json({
            message: "something is wrong",
            error: true,
            success: false
        })
    }

}