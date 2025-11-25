import React, { useState } from 'react'
import EditProductAdmn from './EditProductAdmn'
import ConfirmBox from './ConfirmBox'
import { IoClose } from 'react-icons/io5'
import AxiosToastError from '../../utils/AxiosToasterError'
import Axios from '../../utils/Custom_Axios'
import SummaryAPI from '../../comman/summaryAPI'
import toast from 'react-hot-toast'
const ProdctCardAdmin = ({data,fetchProductData}) => {
  const [editOpen,setEditOpen]=useState(false)
  const [openDelete,setopenDelete]=useState(false)
  const handleDelete=async()=>{
    try {
      const response=await Axios({
        ...SummaryAPI.deleteproduct,
        data:{
          _id:data._id
        }
      })
      if(response.data.success){
        toast.success(response.data.message)
        if(fetchProductData){
          fetchProductData()

        }
        setopenDelete(false)
      }
      
    } catch (error) {
      AxiosToastError(error)
    }

  }
  return (
    <div  className='w-29  p-2 bg-white rounded'>
        <div className=''>
            <img
            src={data?.image[0]}
            alt={data.name}
            className='w-full h-full object-scale-down'
            />
        </div>
        <p className='text-ellipsis line-clamp-2 font-medium'>{data?.name}</p>
        <p className='text-slate-400'>{data?.unit}</p>
        <div className='grid grid-cols-2 gap-3 py-2'>
          <button  onClick={()=>setEditOpen(true)} className='border px-1 py-1 border-green-600 bg-green-100 text-green-800 hover:bg-green-200 rounded text-sm'>Edit</button>
          <button onClick={()=>setopenDelete(true)} className='border px-1 py-1 border-red-600 bg-red-100 text-red-800 hover:bg-red-200 rounded text-sm'>Delete</button>
        </div>
        {
          editOpen && <EditProductAdmn fetchProductData={fetchProductData} data={data} close={()=>setEditOpen(false)}/>
        }
        {
           openDelete && (
            <section className='fixed top-0 right-0  p-4 flex justify-center items-center bottom-0 left-0 bg-neutral-600/60 z-50'>
              <div className=' bg-white p-4 max-w-md w-full rounded-md'>
                <div className='flex items-center justify-between ' >
                  <h3 className='font-semibold'>Permenent Delete</h3>
                  <button onClick={()=>setopenDelete(false)}><IoClose/></button>
                </div>
                <p className='my-2'> Do you want to delete Permenently ? </p>
                <div className='flex justify-end gap-5 '>
                  <button onClick={()=>setopenDelete(false)} className='border px-3 py-1 rounded bg-red-100 cursor-pointer text-red-500 hover:bg-red-200 border-red-500 '>Cancel</button>
                  <button  onClick={handleDelete} className='border px-3 py-1 rounded bg-green-100 cursor-pointer text-green-500 border-green-500 hover:bg-green-200'>Delete</button> 
                  </div>
              </div>
            </section>
           )
        }
      
    </div>
  )
}

export default ProdctCardAdmin