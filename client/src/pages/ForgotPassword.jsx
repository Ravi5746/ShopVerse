import React, { useState } from 'react'
import { FaRegEyeSlash } from "react-icons/fa6";
import { FaRegEye } from "react-icons/fa6";
import toast from 'react-hot-toast';
import Axios from '../utils/Custom_Axios';
import SummaryAPI from '../comman/summaryAPI';
import AxiosToastError from '../utils/AxiosToasterError';
import { Link, useNavigate } from 'react-router-dom';

const ForgotPassword = () => {
   const navigate=useNavigate()

  const [data, setData] = useState({
    email: "",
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
  const validateValue=Object.values(data).every(el=>el)
  const handleSubmit=async(e)=>{
   e.preventDefault()
   
      try {
        const response=await Axios({
          ...SummaryAPI.forgot_Password,
          data:data
        })
        if(response.data.error){
          toast.error(response.data.message)
        }
         if(response.data.success){
          toast.success(response.data.message)
      navigate("/verfication-otp",
        {
            state:data
        }
      )

           setData({
        email:""
      })
  }
        }
      catch (error) {
        AxiosToastError(error)
      }
  } 


  return (
    <section className='container mx-auto  px-2 w-full'>
      <div className=' my-4 mx-auto w-full max-w-lg bg-white rounded p-7 '>
        <p className='font-semibold text-lg mb-2'>Forgot Password</p>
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

          
         
          <button disabled={!validateValue} className={`${validateValue ? "bg-green-800 hover:bg-green-700":"bg-gray-600"}  text-white py-2 rounded font-semibold my-3 tracking-wide `}>Send OTP</button>
        </form>
      <p className=''>Alredy have account? <Link className='font-semibold text-green-800'to={"/login"}>Login</Link></p>

      </div>

    </section>
  )
}
export default ForgotPassword