import { Router } from "express";
import auth from "../middleware/auth.js";
import { cashOndeliveryOrderController, getOrderController, paymetController, webhookStripe } from "../controllers/order.controller.js";
 const orderRouter=Router()
  orderRouter.post('/cash-on-delivery',auth,cashOndeliveryOrderController)
  orderRouter.post('/checkout',auth,paymetController)
  orderRouter.post('/webhook',webhookStripe)
  orderRouter.get('/get-order',auth,getOrderController)

 export default orderRouter