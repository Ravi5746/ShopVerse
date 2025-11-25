import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const Success = () => {
  const location=useLocation()
  console.log("loc",location)
  return (
    <div className='m-2 w-fu;; max-w-md bg-green-200 rounded p-4  py-5 mx-auto  flex flex-col justify-center items-center gap-5 '>
      <p className='text-green-800 font-bold text-lg text-center  '>{Boolean(location?.state?.text) ? location.state.text :"payment"} successfull</p>
      <Link to={"/"} className='border border-green-900  text-green-900 hover:bg-green-900 hover:text-white transition-all px-4 py-1'>Go To Home</Link>
    </div>
  )
}

export default Success