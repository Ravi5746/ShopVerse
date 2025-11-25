const forgotPasswordTemplate=({name,otp})=>{
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 20px auto; border: 1px solid #ccc; padding: 20px; border-radius: 8px; background-color: #f9f9f9;">
    <h2 style="color: #333;">Dear ${name},</h2>
    <p style="color: #555; font-size: 14px;">
        You have requested a password reset. Please enter the following OTP code to reset your password.
    </p>
    <div style="background-color: yellow; font-size: 20px; font-weight: bold; padding: 10px; text-align: center; margin: 15px 0;">
        ${otp}
    </div>
    <p style="color: #999; font-size: 12px;">
        This OTP is valid for only 1 hour.
    </p>
</div>

    `
}
export default forgotPasswordTemplate