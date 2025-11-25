import React from 'react'
import { IoClose } from 'react-icons/io5'

const ConfirmBox = ({cancel, confirm,close}) => {
    return (
        <div className='fixed top-0 left-0 right-0 bottom-0 z-50 bg-neutral-800 opacity-95  p-4 flex justify-center items-center'>
            <div className=' bg-black w-full max-w-md p-4  rounded '>
                <div className=' flex justify-between items-center gap-3'>
                    <h1 className='font-semibold text-red-700 '>Permenent Delete</h1>
                    <button onClick={close}>
                        <IoClose size={25} />
                    </button>
                </div>
                <p className='my-4 text-white'> Are you sure about Permenent delete ?</p>
                <div className=' w-fit ml-auto flex items-center gap-3 '>
                <button onClick={cancel}  className=' border px-4 py-1  border-red-500 text-red-500 hover:bg-red-500 hover:text-white   rounded'>Cancel</button>
                <button onClick={confirm} className='px-4 py-1 border  border-green-600 text-green-600 hover:bg-green-700 hover:text-white rounded'>Confirm</button>
</div>
            </div>
        </div>
    )
}

export default ConfirmBox