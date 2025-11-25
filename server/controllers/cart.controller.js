import CartProductModel from "../models/cartProduct.model.js"
import UserModel from "../models/user.model.js";

export const addtoCartItemController = async (req, res) => {
    try {
        const userId = req.userId
        const { productId } = req.body
        if (!productId) {
            return res.status(402).json({
                message: "provide product Id",
                error: true,
                success: false
            })
        }
        const checkItem = await CartProductModel.findOne({
            userId: userId,
            productId: productId
        })
        if (checkItem) {
            return res.status(400).json({
                message: "item alreday in cart",
                error: true,
                success: false
            })
        }
        const cartItem = new CartProductModel({
            quantity: 1,
            userId: userId,
            productId: productId

        })
        const save = await cartItem.save()
        const updateCartUser = await UserModel.updateOne({ _id: userId },
            {
                $push: {
                    shopping_cart: productId
                }

            })
        console.log(updateCartUser, "u[fateeeeeeeed")
        return res.json({
            message: "Item added succesfully",
            data: save,
            error: false,
            success: true
        })
    } catch (error) {
        return res.status(500).json({
            message: "You have not login",//error.message || error,
            error: true,
            success: false
        })
    }
}

export const getCartItemController = async (req, res) => {
    try {
        const userId = req.userId;
        const cartItem = await CartProductModel.find({
            userId: userId
        }).populate('productId')
        return res.json({
            data: cartItem,
            error: false,
            success: true
        })

    } catch (error) {
        res.status(500).json({
            message: error.message || error,
            success: false,
            error: true
        })
    }
}
export const updateCartItemQtyController = async (req, res) => {

    try {

        const userId = req.userId
        const { _id, qty } = req.body

        if (!_id || !qty) {
            return res.status(400).json({
                error: "provide id and quantity",
                error: true,
                success: false
            })
        }
        const updateCartItem = await CartProductModel.updateOne(
            {
                _id,

            },
            {
                quantity: qty
            }
        )
        return res.json({
            message: "cart Updated",
            success: true,
            error: false,
            data: updateCartItem
        })

    } catch (error) {
        res.status(500).json({
            error: error.message || "server err",
            success: false,
            error: true
        })
    }

}
export const DeleteCartitemQtyController = async (req, res) => {
    try {
        const  userId  = req.userId
        const { _id } = req.body
        if (!_id) {
            return res.status(400).json({
                message: "provid _id",
                error: true,
                success: false
            })
        }
        console.log("userrrr",userId)
        const deleteCartItem = await CartProductModel.deleteOne({
            _id: _id,
            userId: userId
        })
        
        if (deleteCartItem.deletedCount === 0) {
            return res.status(404).json({
                message: "Item not found",
                success: false,
                error: true,
                data:deleteCartItem
            });
        }
        return res.json({
            message: "Item removed",
            success: true,
            error: false
        })

    } catch (error) {
        res.status(500).json({
            error: error.message || error,
            success: false,
            error: true

        })
    }
}