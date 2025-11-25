import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { FaRegEyeSlash } from "react-icons/fa6";
import { FaRegEye } from "react-icons/fa6";
import SummaryAPI from '../comman/summaryAPI';
import AxiosToastError from '../utils/AxiosToasterError';
import toast from 'react-hot-toast';
import Axios from '../utils/Custom_Axios'
const ResetPassword = () => {
  const location = useLocation()
  const navigate = useNavigate()
  console.log("location", location)
  const [data, setData] = useState({
    email: "",
    newPassword: "",
    confirmPassword: ""
  })
  const[showPassword,setShowPassword]=useState(false)
  const[showConfirmPassword,setShowConfirmPassword]=useState(false)
  const validateValue = Object.values(data).every(el => el)

  useEffect(() => {
    if (!location?.state?.data?.success) {
      navigate("/")
    }
    if (location?.state?.email) {
      setData((prev) => ({
        ...prev,
        email: location?.state?.email
      }))
    }

  }, [])
  const handleChange = (e) => {
    const { name, value } = e.target
    setData((prev) => {
      return {
        ...prev,
        [name]: value
      }
    })
  }
  const handleSubmit = async (e) => {
    e.preventDefault()
    if(data.newPassword !== data.confirmPassword){   //optional
      toast.error("New Password and confirm password mus be same")
    }
    try {
      const response = await Axios({
        ...SummaryAPI.reset_password,
        data: data
      })
      if (response.data.error) {
        toast.error(response.data.message)
      }
      if (response.data.success) {
        toast.success(response.data.message)
        navigate("/login")

        setData({
          email: "",
          newPassword:"",
          confirmPassword:""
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
        <p className='font-semibold text-lg mb-2'>Enter your Password</p>
        <form onSubmit={handleSubmit} className='grid gap-1 mt-6'>

          <div className='grid gap-1'>
            <label htmlFor='password'>New Password:</label>
            <div className=' bg-blue-50 p-2 border rounded flex  items-center gap-2 focus-within:border-yellow-500'>
              <input
                id='password'
                name='newPassword'
                type={showPassword ? "text" : "password"}
                autoFocus
                className='w-full outline-none'
                value={data.newPassword}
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
            <label htmlFor='confirmPassword'>Confirm Password:</label>
            <div className=' bg-blue-50 p-2 border rounded flex  items-center gap-2 focus-within:border-yellow-500'>
              <input
                id='confirmPassword'
                name='confirmPassword'
                type={showConfirmPassword ? "text" : "password"}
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


          <button disabled={!validateValue} className={`${validateValue ? "bg-green-800 hover:bg-green-700" : "bg-gray-600"}  text-white py-2 rounded font-semibold my-3 tracking-wide `}>Change Password</button>
        </form>
        <p className=''>Alredy have account? <Link className='font-semibold text-green-800' to={"/login"}>Login</Link></p>

      </div>

    </section>
  )
}

export default ResetPassword