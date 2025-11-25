import React from 'react'
import { IoClose } from 'react-icons/io5'

const ViewImage = ({url ,close}) => {
  return (
    <div className='fixed top-0 bottom-0 left-0 right-0 z-50 bg-neutral-900 opacity-95 flex justify-center items-center'>
        <div className='w-full max-w-md mx-h-[80vh] p-4 bg-white '>
            <button onClick={close} className='w-fit block ml-auto cursor-pointer'>
                <IoClose size={25}/>
            </button>
        <img
        src={url}
        alt='ful screen'
        className='w-full  h-full object-scale-down'
        />
        </div>


    </div>
  )
}

export default ViewImage