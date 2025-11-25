import AddressModel from '../models/adress.model.js'
import UserModel from '../models/user.model.js'
export const addAdressController = async (req, res) => {
    try {
        const { address_line, city, state, pincode, country, mobile } = req.body
        const userId = req.userId
        const createAddress = new AddressModel({
            address_line, city, state, pincode, country, mobile, userId: userId
        })
        const saveAddress = await createAddress.save()
        const adduserAdressId = await UserModel.findByIdAndUpdate(userId, {
            $push: {
                address_detail: saveAddress._id
            }
        })
        return res.json({
            message: "Adress created Successfully",
            error: false,
            success: true,
            data: saveAddress
        })


    } catch (error) {
        res.staus(500).json({
            message: error.message || error,
            error: true,
            success: false
        })
    }
}
export const getAdressController = async (req, res) => {
    try {
        const userId = req.userId
        const data = await AddressModel.find({ userId: userId })
        return res.json({
            message: "adress list",
            error: false,
            success: true,
            data: data
        })
    } catch (error) {
        res.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        })

    }
}
export const updateAdressController = async (req, res) => {
    try {
        const { _id, address_line, city, state, pincode, country, mobile } = req.body
        const userId = req.userId
        const updateAddress = await AddressModel.updateOne({
            _id: _id,
            userId:userId
        },
            {
                address_line,
                city,
                state,
                country,
                mobile,
                pincode
                

            })
            return res.json({
                message:"Adress updated",
                error:false,
                success:true
            })


    } catch (error) {
        return res.status(500).json({
            message: error.message || error,
            success: false,
            error: true
        })
    }
}
export const deleteAdressController= async(req,res)=>{
    try {
        const userId =req.userId
        const {_id}=req.body
        const disableAdress= await AddressModel.updateOne(
            {
                _id:_id,
                userId
            },
            {
                status:false
            }
        )
        return res.json({
            message:"deleted",
            error:false,
            success:true,
            data:disableAdress
        })
    } catch (error) {
        res.status(500).json({
            error:error.message || error,
            success:false,
            error:true
        })

        
    }
}