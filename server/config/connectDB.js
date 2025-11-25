import  dotenv from "dotenv";
import mongoose from "mongoose";
dotenv.config()

    if(!process.env.MONGODB_URI){
        throw new Error("please provide mongodb uri")
    }
 async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI,)
        console.log("database connected");
        
        
    } catch (error) {
        console.log("mongo db failed")
        process.exit(1)
    }
 }
 export default connectDB