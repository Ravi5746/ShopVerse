// import { Resend } from 'resend';
// import dotenv from 'dotenv'
// dotenv.config()
// if (!process.env.RESEND_API) {
//     console.log("provide RESEND_API inside dot env file")
// }
// const resend = new Resend(process.env.RESEND_API);
// const sendEmail = async ({ sendTo, subject, html }) => {
//     try {
//         const { data, error } = await resend.emails.send({
//             from: 'ShopVerse <onboarding@resend.dev>',
//             to: sendTo,
//             subject: subject,
//             html: html,
//         });
//         if (error) {
//             return console.error({ error })
//         }
//         return data
//     }
//     catch (error) {
//         console.log(error)
//     }
// }
// export default  sendEmail
// mailer/mailConfig.js
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // true for port 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendMail = async ({to, subject, html}) => {
  try {
    console.log("To:", to);

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,                   // e.g. "user@example.com"
      subject,              // e.g. "Welcome to ShopVerse!"
      html                  // HTML content
    });

    // console.log("Message sent: %s", info.messageId);
    return { success: true, messageId: info.messageId };

  } catch (error) {
    console.error("Email error:", error);
    return { success: false, error: error.message };
  }
};

export default sendMail;


