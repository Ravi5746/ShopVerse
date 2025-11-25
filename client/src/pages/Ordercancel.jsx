import React from 'react'
import { Link } from 'react-router-dom'

const Ordercancel = () => {
  return (
    <div className='bg-red-200 w-full max-w-md p-6 flex flex-col justify-center items-center mx-auto m-2'>
        <p className='text-red-900 text-lg font-bold text-center'>Order Cancel</p>
              <Link to={"/"} className='border border-red-900 font-semibold text-red-900 hover:bg-red-900 hover:text-white transition-all px-4 py-1'>Go To Home</Link>
        
        </div>
  )
}

export default Ordercancel