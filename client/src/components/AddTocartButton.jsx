import React, { useEffect, useState } from 'react'
import { useGlobalContext } from '../provider/GlobalProvider'
import Axios from '../utils/Custom_Axios'
import SummaryAPI from '../comman/summaryAPI'
import AxiosToastError from '../utils/AxiosToasterError'
import toast from 'react-hot-toast'
import Loading from './Loading'
import { useSelector } from 'react-redux'
import { FaMinus, FaPlus } from 'react-icons/fa6'

const AddTocartButton = ({ data }) => {

    const { fetchCartItem,updateCartItemQty,deleteCartItem } = useGlobalContext()
    const [loading, setLoading] = useState(false)
    const cartItem = useSelector(state => state.cartItem.cart)
    const [isAvailableCart, setIsAvailableCart] = useState(false)
    const [qty, setQty] = useState(1)
    const[cartItemDetails,setCartItemDetails]=useState()
    


    const handleAddtoCart = async (e) => {
        e.preventDefault()
        e.stopPropagation()
        try {
            setLoading(true)
            const response = await Axios({
                ...SummaryAPI.addCart,
                data: {
                    productId: data?._id
                }
            })
            const { data: responseData } = response
            if (responseData.success) {
                toast.success(responseData.message)
                fetchCartItem()

            }

        } catch (error) {
            AxiosToastError(error)

        } finally {
            setLoading(false)
        }

    }
    //checking this item in cart or not
    useEffect(() => {
        const chekingItem = cartItem.some(item => item.productId._id === data._id)
        setIsAvailableCart(chekingItem)
        const product = cartItem.find(item => item.productId._id === data._id)
        setQty(product?.quantity)
        setCartItemDetails(product)
    }, [data, cartItem])
    const increaseQty =async (e) => {
        e.preventDefault()
        e.stopPropagation()
        const response= await updateCartItemQty(cartItemDetails?._id,qty+1)
        if(response.success){
            toast.success("item added")
        }



        



    }
    const decreaseQty = async(e) => {
        e.preventDefault()
        e.stopPropagation()
        if(qty==1){
            deleteCartItem(cartItemDetails._id)
            
        }
        else{
          const response= await updateCartItemQty(cartItemDetails?._id,qty-1)
        if(response.success){
            toast.success("item removed")
        }        }
    }
    return (
        <div className='w-full max-w-[150px]'>
            {
                isAvailableCart ? (
                    <div className='flex w-full h-full'>
                        <button onClick={decreaseQty} className='bg-green-600 flex-1 flex items-center justify-center hover:bg-green-700 text-white w-full p-1 rounded '><FaMinus /></button>
                        <p className='flex-1 w-full  flex items-center justify-center font-semibold   px-1'>{qty}</p>
                        <button onClick={increaseQty} className=' flex items-center justify-center bg-green-600 flex-1 hover:bg-green-700 text-white w-full p-1 rounded '><FaPlus /></button>

                    </div>
                ) : (
                    <button
                        onClick={handleAddtoCart}
                        className='bg-green-600 font-semibold text-white px-4 py-1 hover:bg-green-700'>
                        {loading ? <Loading /> : "Add"}
                    </button>

                )
            }





        </div>
    )
}

export default AddTocartButton