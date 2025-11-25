import React, { useState } from 'react'
import { FaRegEyeSlash } from "react-icons/fa6";
import { FaRegEye } from "react-icons/fa6";
import toast from 'react-hot-toast';
import SummaryAPI from '../comman/summaryAPI';
import AxiosToastError from '../utils/AxiosToasterError';
import Axios from '../utils/Custom_Axios'
import { Link, useNavigate } from 'react-router-dom';
import fetchUserDetails from '../utils/fetchUserDetails';
import { useDispatch } from 'react-redux';
import { setUserDetail } from '../store/userSlice';
import { useGlobalContext } from '../provider/GlobalProvider';

const Login = () => {
   const navigate=useNavigate()
   const dispatch=useDispatch()
   const {fetchCartItem}=useGlobalContext()
  const [data, setData] = useState({
    email: "",
    password: "",
  })
  const handleChange = (e) => {
    const { name, value } = e.target
    setData((prev) => {
      return {
        ...prev,
        [name]: value
      }
    })
  }
  const [showPassword, setShowPassword] = useState(false)
  const validateValue=Object.values(data).every(el=>el)
  const handleSubmit=async(e)=>{
   e.preventDefault()
   
      try {
        const response=await Axios({
          ...SummaryAPI.login,
          data:data
        })
        if(response.data.error){
          toast.error(response.data.message)
        }
         if(response.data.success){
          toast.success(response.data.message)
          localStorage.setItem('accessToken',response.data.data.accessToken)
          localStorage.setItem('refreshToken',response.data.data.refreshToken)
          fetchCartItem()
          const userDetails= await fetchUserDetails()
          // console.log("login dispatch", userDetails.data)
          dispatch(setUserDetail(userDetails.data))
          setData({
        email:"",
        password:"",
      })
      navigate("/")
  }
        }
      catch (error) {
        AxiosToastError(error)
      }
  } 


  return (
    <section className='container mx-auto  px-2 w-full'>
      <div className=' my-4 mx-auto w-full max-w-lg bg-white rounded p-7 '>
        <p>Welcome to ShopVerse</p>
        <form  onSubmit={handleSubmit} className='grid gap-1 mt-6'>
          
          <div className='grid gap-1'>
            <label htmlFor='email'>Email:</label>
            <input
              id='email'
              name='email'
              type='text'
              autoFocus
              className='bg-blue-50 p-2 border rounded outline-none focus:border-yellow-500'
              value={data.email}
              onChange={handleChange}
              placeholder='enter your email'
            />
          </div>

          <div className='grid gap-1'>
            <label htmlFor='password'>Password:</label>
            <div className=' bg-blue-50 p-2 border rounded flex  items-center gap-2 focus-within:border-yellow-500'>
              <input
                id='password'
                name='password'
                type={showPassword ? "text" : "password"}
                autoFocus
                className='w-full outline-none'
                value={data.password}
                onChange={handleChange}
                placeholder='enter your password'
              />
              <div onClick={() => setShowPassword((prev) => !prev)} className='cursor-pointer'>
                {
                  showPassword ? (<FaRegEye />) : (<FaRegEyeSlash size={19} />)

                }


              </div>
            </div>
           <Link to={"/forgot-password" } className='block ml-auto hover:text-green-700'>Forgot password?</Link>
          </div>
         
          <button disabled={!validateValue} className={`${validateValue ? "bg-green-800 hover:bg-green-700":"bg-gray-600"}  text-white py-2 rounded font-semibold my-3 tracking-wide `}>Login</button>
        </form>
      <p className=''>New User ? <Link className='font-semibold text-green-800'to={"/register"}>Register</Link></p>

      </div>

    </section>
  )
}
export default Login