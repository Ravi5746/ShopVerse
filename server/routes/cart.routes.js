import { Router } from "express";
import auth from "../middleware/auth.js";
import { addtoCartItemController, DeleteCartitemQtyController, getCartItemController, updateCartItemQtyController } from "../controllers/cart.controller.js";
const cartRouter=Router()
cartRouter.post('/create',auth,addtoCartItemController)
cartRouter.get('/get',auth,getCartItemController)
cartRouter.put('/update-qty',auth,updateCartItemQtyController)
cartRouter.delete('/delete-cart-item',auth,DeleteCartitemQtyController)
export default cartRouter