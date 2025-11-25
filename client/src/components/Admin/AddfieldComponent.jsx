import React from 'react'
import { IoClose } from 'react-icons/io5'

const AddfieldComponent = ({close,value,onChange,submit}) => {
  return (
    <section className='fixed top-0 bottom-0 left-0 right-0 bg-neutral-950 opacity-85 z-50 flex p-4 justify-center items-center'>
        <div className='bg-white rounded p-4 w-full max-w-md'>
            <div className='flex items-center gap-3 justify-between '>
                <h1 className='font-semibold'>Add Field</h1>
                <button onClick={close}>
                    <IoClose size={25}/>
                </button>
            </div>
            <input
            placeholder='Enter Field Name'
            value={value}

            onChange={onChange}
            className='bg-blue-100 my-3  w-full p-2 border outline-none border-amber-200 focus-within:border-amber-400'
            />
            <button
            onClick={submit}
            className='bg-amber-400 px-4 py-2 rounded mx-auto w-fit block hover:bg-amber-300'
            >Add Field</button>

        </div>

    </section>
  )
}

export default AddfieldComponent