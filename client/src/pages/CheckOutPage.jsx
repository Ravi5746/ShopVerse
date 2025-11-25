import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useGlobalContext } from '../provider/GlobalProvider'
import { DisplaypriceinRupees } from '../utils/DisplaypriceInRupees'
import AddAddress from '../components/AddAddress'
import AxiosToastError from '../utils/AxiosToasterError'
import Axios from '../utils/Custom_Axios'
import SummaryAPI from '../comman/summaryAPI'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import {loadStripe} from '@stripe/stripe-js'

const CheckOutPage = () => {
    const user = useSelector(state => state.user)
    const { notDiscountedTotalPrice, fetchCartItem, totalPrice, totalQty,fetchOrder } = useGlobalContext()
    const [openAddress, setOpenAdress] = useState(false)
    const addressList = useSelector(state => state.address.adressList)
    const [selectedAddress, setSelectedAddress] = useState(0)
    const cartItemsList = useSelector(state => state.cartItem.cart)
    const dispatch =useDispatch()
    const navigate = useNavigate()
    // const 
    console.log("addres", cartItemsList)

    const TotalSaved = notDiscountedTotalPrice - totalPrice
    const handlecashonDelivery = async () => {

        try {
            const response = await Axios(
                {
                    ...SummaryAPI.cashOnDeliveryOrder,
                    data: {
                        list_items: cartItemsList,
                        addressId: addressList[selectedAddress]?._id,
                        totalAmt: totalPrice,
                        subTotalAmt: totalPrice
                    }
                }
            )
            const { data: responseData } = response
            if (responseData.success) {
                toast.success(responseData.message)
                if (fetchCartItem) {
                    fetchCartItem()
                }
                if(fetchOrder){
                    fetchOrder()
                }
                navigate('/success',
                    {
                        state: {
                            text: "order"
                        }
                    }
                )



            }


        } catch (error) {
            AxiosToastError(error)
        }
    }
    const handleonlinePayment = async () => {
        try {
            toast.loading('Loading')
            const stripepublicKey=import.meta.env.VITE_STRIPE_PUBLIC_KEY
            const stripepromise= await loadStripe(stripepublicKey)
            console.log("hello")
            const response = await Axios({
                ...SummaryAPI.payment_url,
                data: {
                    list_items: cartItemsList,
                    addressId: addressList[selectedAddress]?._id,
                    totalAmt: totalPrice,
                    subTotalAmt: totalPrice
                }
            })

            const {data:responseData}=response
            console.log("responsedta",responseData)
    if(responseData){
              window.location.href = responseData.url;
              fetchCartItem()
              fetchOrder()

    }


        } catch (error) {
            console.log(error)
        }
    }
    return (
        <section className='bg-blue-50'>
            <div className='container mx-auto p-4 flex flex-col lg:flex-row w-full gap-5 justify-between'>
                <div className='w-full lg:flex-1'>
                    {/* address */}
                    <h3 className='text-lg font-semibold'>Choose Your adress</h3>
                    <div className='bg-white p-3 grid gap-4'>
                        {
                            addressList.map((address, index) => {
                                return (
                                    <label key={address?._id + "address"} htmlFor={"address" + index} className={`${!address.status && "hidden"}`}>
                                        <div className='border rounded p-3  flex gap-2 hover:bg-blue-50'>
                                            <div>
                                                <input
                                                    onChange={(e) => setSelectedAddress(e.target.value)}
                                                    name='address'
                                                    value={index}
                                                    type='radio'
                                                    id={"address" + index} />
                                            </div>
                                            <div>
                                                <p>{address.address_line}</p>
                                                <p>{address.city}</p>
                                                <p>{address.state}</p>
                                                <p>{address.country} - {address.pincode}</p>
                                                <p>{address.mobile}</p>
                                            </div>
                                        </div>
                                    </label>
                                )
                            })
                        }
                        <div onClick={() => setOpenAdress(true)} className='h-16 bg-blue-50 border-1 border-dashed cursor-pointer flex justify-center items-center'>
                            Add adress
                        </div>
                    </div>

                </div>
                <div className='w-full max-w-md bg-white  lg:flex-1'>
                    {/* summary */}
                    <h3 className='text-lg font-semibold '>Summary</h3>
                    <div className='bg-white p-4'>
                        <h3 className='font-semibold'>Bill Details</h3>
                        <div className='flex gap-4 justify-between ml-1'>
                            <p>Total Price</p>
                            <p className='flex items-center gap-2'>
                                <span className={` line-through  text-neutral-400 ${TotalSaved ? "block" : "hidden"}`}>
                                    {DisplaypriceinRupees(notDiscountedTotalPrice)}</span>
                                <span>{DisplaypriceinRupees(totalPrice)}</span>

                            </p>
                        </div>
                        <div className='flex gap-4 justify-between ml-1'>
                            <p>Total quantity</p>
                            <p>{totalQty} item</p>
                        </div>
                        <div className='flex gap-4 justify-between ml-1'>
                            <p>Delivery  Charge</p>
                            <p><span className='line-through text-neutral-400'>{DisplaypriceinRupees(25)}</span> Free</p>

                        </div>
                        <div className='font-semibold flex items-center justify-between gap-4'>
                            < p >Grand Total</p>
                            <p>{DisplaypriceinRupees(totalPrice)}</p>
                        </div>
                    </div>
                    <div className='w-full flex flex-col gap-4'>
                        <button 
                         onClick={handleonlinePayment}
                        className='py-2 px-4 bg-green-500 text-white hover:bg-green-700 rounded font-semibold'>Online Payment</button>
                        <button
                            onClick={handlecashonDelivery}
                            className='py-2 px-4 font hover:bg-green-600 hover:text-white border-2  text-green-600 font-semibold '>
                            Cash On delivery
                        </button>
                    </div>


                </div>

            </div>
            {
                openAddress && (
                    <AddAddress close={() => setOpenAdress(false)} />
                )
            }

        </section>
    )
}

export default CheckOutPage