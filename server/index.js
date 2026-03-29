import express from 'express';
import cors from 'cors'
import dotenv from 'dotenv'
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import helmet from 'helmet'
import connectDB from './config/connectDB.js';
import UserRouter from './routes/user.routes.js';
import categoryRouter from './routes/category.routes.js';
import uploadRouter from './routes/upload.routes.js';
import SubCategoryRouter from './routes/subCategory.routes.js';
import ProductRouter from './routes/product.routes.js';
import cartRouter from './routes/cart.routes.js';
import adressRouter from './routes/address.routes.js';
import orderRouter from './routes/order.routes.js';
import reviewRouter from './routes/review.routes.js';
dotenv.config();
const app = express()
app.use(cors(
    {
        origin: process.env.FRONTEND_URL,

        credentials: true
    }
))
app.use(express.json())
app.use(cookieParser())
app.use(morgan())
app.use(helmet({
    crossOriginResourcePolicy: false
}))
const PORT = 8000 || process.env.PORT
app.get("/", (req, res) => {
    res.json({
        name: "ravi"
    })
})
app.use('/api/user', UserRouter)
app.use("/api/file", uploadRouter)
app.use('/api/category', categoryRouter)
app.use('/api/subcategory', SubCategoryRouter)
app.use('/api/product', ProductRouter)
app.use('/api/cart', cartRouter)
app.use('/api/address', adressRouter)
app.use('/api/review', reviewRouter)
app.use('/api/order', orderRouter)
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log("server is running: ", PORT);

    })
})