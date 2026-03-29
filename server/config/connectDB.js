import dotenv from "dotenv";
import mongoose from "mongoose";
dotenv.config()

if (!process.env.MONGODB_URI) {
    throw new Error("please provide mongodb uri")
}
async function connectDB() {
    try {
        await mongoose.connect("mongodb://ravi:123@ac-pro10wd-shard-00-00.im9b4vk.mongodb.net:27017,ac-pro10wd-shard-00-01.im9b4vk.mongodb.net:27017,ac-pro10wd-shard-00-02.im9b4vk.mongodb.net:27017/ShopVerse?ssl=true&replicaSet=atlas-pvyfj4-shard-0&authSource=admin&retryWrites=true&w=majority")
        console.log("database connected");


    } catch (error) {
        console.log("mong db failed error", error)
        process.exit(1)
    }
}
export default connectDB