import React, { useState } from 'react'
import { FaRegEyeSlash } from "react-icons/fa6";
import { FaRegEye } from "react-icons/fa6";
import toast from 'react-hot-toast';
import Axios from '../utils/Custom_Axios'
import SummaryAPI from '../comman/summaryAPI';
import AxiosToastError from '../utils/AxiosToasterError';
import { Link, useNavigate } from 'react-router-dom';
const Register = () => {
   const navigate=useNavigate()

  const [data, setData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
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
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const validateValue=Object.values(data).every(el=>el)
  const handleSubmit=async(e)=>{
   e.preventDefault()
   
   if(data.password!==data.confirmPassword){
      toast.error(
        "Password and ConfirmPassword must be same"
      )
       return
   }
      try {
        const response=await Axios({
          ...SummaryAPI.register,
          data
        })
        if(response.data.error){
          toast.error(response.data.message)
        }
         if(response.data.success){
          toast.success(response.data.message)
           setData({
        name:"",
        email:"",
        password:"",
        confirmPassword:""
      })
      navigate("/login")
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
            <label htmlFor='name'>Name:</label>
            <input
              id='name'
              name='name'
              type='text'
              autoFocus
              className='bg-blue-50 p-2 border rounded outline-none focus:border-yellow-500'
              value={data.name}
              onChange={handleChange}
              placeholder='enter your name'
            />
          </div>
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

          </div>
          <div className='grid gap-1'>
            <label htmlFor='confirmPassword'>ConfirmPassword:</label>
            <div className=' bg-blue-50 p-2 border rounded flex  items-center gap-2 focus-within:border-yellow-500'>
              <input
                id='confirmPassword'
                name='confirmPassword'
                type={showPassword ? "text" : "password"}
                autoFocus
                className='w-full outline-none'
                value={data.confirmPassword}
                onChange={handleChange}
                placeholder='confirm your password'
              />
              <div onClick={() => setShowConfirmPassword((prev) => !prev)} className='cursor-pointer'>
                {
                  showConfirmPassword ? (<FaRegEye />) : (<FaRegEyeSlash size={19} />)

                }
              </div>
            </div>
          </div>
          <button disabled={!validateValue} className={`${validateValue ? "bg-green-800 hover:bg-green-700":"bg-gray-600"}  text-white py-2 rounded font-semibold my-3 tracking-wide `}>Register</button>
        </form>
      <p className=''>Alredy have account ? <Link className='font-semibold text-green-800'to={"/login"}>login</Link></p>

      </div>

    </section>
  )
}

export default Register