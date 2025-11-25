import { createContext, useContext, useEffect } from "react";
import Axios from "../utils/Custom_Axios";
import SummaryAPI from "../comman/summaryAPI";
import { useDispatch, useSelector } from "react-redux";
import { handleAddItems } from "../store/cartProduct";
import AxiosToastError from "../utils/AxiosToasterError";
import toast from "react-hot-toast";
import { useState } from "react";
import { pricewithDiscount } from '../utils/pricewithDiscount';
import { hanldeAddAddress } from "../store/addressSlice";
import { setOrder } from "../store/orderSlice";


export const GlobalContext = createContext(null)
export const useGlobalContext = () => useContext(GlobalContext)

const GlobalProvider = ({ children }) => {
  const dispatch = useDispatch()
  const user = useSelector(state => state.user)


  const [totalPrice, setTotalPrice] = useState(0);
  const [totalQty, setTotalQty] = useState(0)
  const [notDiscountedTotalPrice, setNotDiscountedTotalPrice] = useState(0)
  const cartItem = useSelector(state => state.cartItem.cart)
  

  const fetchCartItem = async () => {
    try {
      const response = await Axios({
        ...SummaryAPI.getCartItem
      })
      const { data: responseData } = response
      if (responseData.success) {
        // console.log("dattata", responseData)

        const data = dispatch(handleAddItems(responseData.data))

      }
      return responseData.data
    } catch (error) {
      console.log(error)
    }
  }

  const updateCartItemQty = async (id, qty) => {

    try {
      const response = await Axios({
        ...SummaryAPI.updateCartqty,
        data: {
          _id: id,
          qty: qty
        }
      })
      const { data: responseData } = response
      if (responseData.success) {
        // toast.success(responseData.message)
        fetchCartItem()
        return responseData
      }
    } catch (error) {
      AxiosToastError(error)
      return error
    }
  }
  const deleteCartItem = async (cartId) => {
    try {
      const response = await Axios({
        ...SummaryAPI.DeleteCartitem,
        data: {
          _id: cartId
        }
      })
      const { data: responseData } = response
      if (responseData.success) {
        toast.success(responseData.message)
        fetchCartItem()

      }
    } catch (error) {
      AxiosToastError(error)
    }

  }
  const fetchAddress = async () => {
    try {

      const response = await Axios({
        ...SummaryAPI.getAddress
      })
      const { data: responseData } = response
      if (responseData.success) {
        dispatch(hanldeAddAddress(responseData.data))


      }

    } catch (error) {
      AxiosToastError(error)
    }
  }

  const fetchOrder= async()=>{
    try {
      const response= await Axios({
        ...SummaryAPI.get_orderDetails

      })
       const {data:responseData}=response
       if(responseData.success){
        dispatch(setOrder(responseData.data))


       }
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    fetchCartItem()
  }, [])
  useEffect(() => {
    fetchCartItem()
    fetchAddress()
    fetchOrder()
  }, [user])

  useEffect(() => {
    const Qty = cartItem.reduce((prev, curr) => {
      return prev + curr.quantity
    }, 0)
    setTotalQty(Qty)

    const tprice = cartItem.reduce((prev, curr) => {
      const discountedPrice = pricewithDiscount(curr?.productId?.price, curr?.productId?.discount)
      return prev + ((discountedPrice) * curr.quantity)
    }, 0)
    const notDiscountedPrice = cartItem.reduce((prev, curr) => {
      return prev + curr.productId.price * curr.quantity
    }, 0)
    setNotDiscountedTotalPrice(notDiscountedPrice)
    setTotalPrice(tprice)

  }, [cartItem])


  return (
    <GlobalContext.Provider value={{
      fetchCartItem,
      updateCartItemQty,
      deleteCartItem,
      totalPrice,
      totalQty,
      notDiscountedTotalPrice,
      fetchAddress,
      fetchOrder
    }}>
      {children}
    </GlobalContext.Provider>

  )

}
export default GlobalProvider