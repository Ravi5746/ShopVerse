import OrderModel from "../models/order.model.js";
import UserModel from "../models/user.model.js";
import CartProductModel from "../models/cartProduct.model.js"

import mongoose from "mongoose";
import stripe from "../config/stripe.js";

export const pricewithDiscount = (price, dis = 1) => {
    // if(dis==0){
    //     dis=1;
    // }
    const discountAmount = Math.ceil((Number(price) * Number(dis)) / 100)
    const actualPrice = Number(price) - Number(discountAmount)
    return actualPrice

}
export async function cashOndeliveryOrderController(req, res) {
    try {
        const userId = req.userId
        const { list_items, totalAmt, addressId, subTotalAmt } = req.body
        // console.log("list itemns", list_items)
        // console.log("totsl", totalAmt, subTotalAmt)
        // console.log("address", addressId)
        const payload = list_items.map(el => {
            return ({
                userId: userId,
                orderId: `ORD-${new mongoose.Types.ObjectId()}`,
                productid: el.productId._id,
                product_details:
                {
                    name: el.productId.name,
                    image: el.productId.image
                },
                paymentId: "",
                paymentStatus: "CASH ON DELIVERY",
                delivery_address: addressId,
                subTotalAmt: subTotalAmt,
                totalAmt: totalAmt,

            })



        })
        // console.log("order payload", payload)
        const genertedOrder = await OrderModel.insertMany(payload)

        //remove from cart
        const removeCartitem = await CartProductModel.deleteMany({ userId: userId })

        const updateInUser = await UserModel.updateOne({ _id: userId }, { shopping_cart: [] })
        return res.json({
            message: "order successfull",
            error: false,
            success: true,
            data: genertedOrder

        })

    } catch (error) {
        res.status(500).json({
            message: error.message || error,
            success: true,
            error: false
        })

    }
}
export async function paymetController(req, res) {
    try {
        const userId = req.userId
        const { list_items, totalAmt, addressId, subTotalAmt } = req.body
        const user = await UserModel.findById(userId)
        const line_items = list_items.map(item => {
            return {
                price_data: {
                    currency: 'inr',
                    product_data: {
                        name: item.productId.name,
                        image:[item?.productId?.images],
                        metadata: {
                            productId: item.productId._id
                        }
                    },
                    unit_amount: pricewithDiscount(item.productId.price, item.productId.discount) * 100
                },
                adjustable_quantity: {
                    enabled: true,
                    minimum: 1
                },
                quantity: item.quantity,


            }
        })
        const params = {
            submit_type: 'pay',
            mode: 'payment',
            customer_email: user.email,
            metadata: {
                userId: userId,
                addressId: addressId
            },
            line_items: line_items,
            success_url: `${process.env.FRONTEND_URL}/success`,
            cancel_url: `${process.env.FRONTEND_URL}/cancel`

        }

        const session = await stripe.checkout.sessions.create(params)
        return res.status(200).json({
            success: true,
            url: session.url
        });



    } catch (error) {
        res.status(500).json({
            message: error.message || error,
            success: false,
            error: false
        })
    }

}

const getOrderProductItems = async ({lineItems,addressId,userId, paymentId,paymentStatus}) => {
    const productList = []
    if (lineItems?.data?.length) {
        for (const item of lineItems.data) {
            const product = await stripe.products.retrieve(item.price.product)
            const payload = {
                userId: userId,
                orderId: `ORD-${new mongoose.Types.ObjectId()}`,
                productid: product.metadata.productId,
                product_details:
                {
                    name: product.name,
                    image:product.image    

                },
                paymentId,
                paymentStatus,
                delivery_address:addressId,
                subTotalAmt: Number(item.amount_subtotal) / 100,
                totalAmt: Number(item.amount_total) / 100,
            }


            productList.push(payload)
        }
    }
    return productList

}

// http://localhost:8000/api/order/webhook
export async function webhookStripe(req, res) {
    const event = req.body
    const endpoint = process.env.STRIPE_ENDPOINT_WEBHOOK_SECRET
    console.log("event", event)

    try {
        switch (event.type) {
            case 'checkout.session.completed':
                console.log("hello")
                const session = event.data.object;
                const userId = session.metadata.userId

                const lineItems = await stripe.checkout.sessions.listLineItems(session.id)



                const orderProduct = await getOrderProductItems({
                    lineItems:lineItems,
                    addressId:session.metadata.addressId,
                    userId:userId,
                    paymentId:session.payment_intent,
                    paymentStatus:session.payment_status,
                })
                console.log("order product", orderProduct)
                 const order = await OrderModel.insertMany(orderProduct)
                  if( order){
                     const removeCartItems = await UserModel.findByIdAndUpdate(userId,{
                        shopping_cart:[]
                     })
                      const removeCartProductDB= await CartProductModel.deleteMany({userId:userId})
                      console.log("removeCartItems",removeCartProductDB)
                  }

                // console.log("linewebhook",lineItems)
                // Then define and call a method to handle the successful payment intent.
                // handlePaymentIntentSucceeded(paymentIntent);
                break;

            // ... handle other event types
            default:
                console.log(`Unhandled event type ${event.type}`);
        }
        res.json({ received: true })

    } catch (error) {
        console.log(error)
    }



}

export async function getOrderController(req,res) {
    try {

      const userId=req.userId
      const data = await OrderModel.find({
        userId:userId
      }).sort({createAt:-1}).populate('productid')


      return res.json({
        message:"order data",
        error:false,
        success:true,
        data:data
      })


        
    } catch (error) {
        res.status(500).json({
            message:error.message || error,
            error:true,
            success:false
        })
    }
    
}

export async function deleteOrdercontroller(req,res) {
    try {
            } catch (error) {
        res.json({
            message:error.message || error,
            error:true,
            success:false
        })
    }
    
}