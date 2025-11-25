import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import Divider from './Divider'
import Axios from '../utils/Custom_Axios'
import SummaryAPI from '../comman/summaryAPI'
import { logout } from '../store/userSlice'
import toast from 'react-hot-toast'
import AxiosToastError from '../utils/AxiosToasterError'
import { HiOutlineExternalLink } from "react-icons/hi";
import isAdmin from '../utils/isAdmin'
import { useGlobalContext } from '../provider/GlobalProvider'
import { handleAddItems } from '../store/cartProduct'

const UserMenu = ({ close }) => {
  const user = useSelector((state) => state.user)
  const dispatch = useDispatch();
  const navigate = useNavigate()
  const {fetchCartItem}=useGlobalContext()
  const handleclose = () => {
    if (close) {
      close()
    }
  }
  const handleLogout = async () => {
    try {
      const response = await Axios({
        ...SummaryAPI.logout
      })
      // console.log("Logout response", response.data)

      if (response.data.success) {
        if (close) {
          close()
        }

        dispatch(logout())
        // console.log("logout id",user?._id)
        localStorage.clear()
    dispatch(handleAddItems([]))// to empty cart

        toast.success(response.data.message)
        window.history.back()

      }
    } catch (error) {
      AxiosToastError(error)
    }


  }
  return (
    <div>
      <div className='font-semibold'>My Account</div>
      <div className='text-sm flex items-center gap-1.5'>
        <span className='max-w-52 text-ellipsis line-clamp-1 font-normal'>{user.name || user.mobile} <span className='text-1xl text-red-700'>{user.role==='ADMIN'?"(Admin)":""}</span> </span>
        <Link onClick={handleclose} to="/dashboard/profile" className='hover:text-amber-500'>
          <HiOutlineExternalLink size={15} />
        </Link></div>

      <Divider />
      <div className='text-sm grid gap-2 font-normal'>
        {
          isAdmin(user.role) && (
            <Link onClick={handleclose} to={"/dashboard/category"} className='px-2 hover:bg-orange-200 py-1' >Category</Link>
          )
        }
         {
          isAdmin(user.role) && (
        <Link onClick={handleclose} to={"/dashboard/subcategory"} className='px-2 hover:bg-orange-200 py-1' >Sub Category</Link>

          )
        }
        {
        isAdmin(user.role) && (
        <Link onClick={handleclose} to={"/dashboard/upload-product"} className='px-2 hover:bg-orange-200 py-1' >Upload Product</Link>

          )
        }
        {
        isAdmin(user.role) && (
        <Link onClick={handleclose} to={"/dashboard/product"} className='px-2 hover:bg-orange-200 py-1' >Product</Link>

          )
        }

        <Link onClick={handleclose} to={"/dashboard/myorders"} className='px-2 hover:bg-orange-200 py-1' >My Orders</Link>
        <Link onClick={handleclose} to={"/dashboard/address"} className='px-2 hover:bg-orange-200 py-1'>Save Address</Link>
        <button onClick={handleLogout} className='text-left px-2 hover:bg-orange-200 py-1'>logout</button>
      </div>




    </div>
  )
}

export default UserMenu