import React from 'react'

import { useForm} from "react-hook-form"
import Axios from '../utils/Custom_Axios'
import AxiosToastError from '../utils/AxiosToasterError'
import SummaryAPI from '../comman/summaryAPI'
import toast from 'react-hot-toast'
import { IoClose } from 'react-icons/io5'
import { useDispatch } from 'react-redux'
import { useGlobalContext } from '../provider/GlobalProvider'



    

const EditAdressDetails = ({close,data}) => {

    const {fetchAddress}=useGlobalContext()
    
      const { register, handleSubmit } = useForm({
        defaultValues:{
             address_line:data.address_line,
                city:data.city,
                state:data.state,
                pincode:data.pincode,
                country:data.country,
                mobile:data.mobile,
                _id:data._id,
                userId:data.userId


        }
      })
      const onSubmit=async(data)=>{
    //   console.log(data)
      try {
        const response= await Axios({
            ...SummaryAPI.updateAdress,
            data:{
                address_line:data.address_line,
                city:data.city,
                state:data.state,
                pincode:data.pincode,
                country:data.country,
                mobile:data.mobile,
                _id:data._id,
                userId:data.userId
            }
        })
        const {data:responsedata}=response
        if(responsedata.success){
        

            toast.success(responsedata.message)
            fetchAddress()
            
            if(close){
                close()  

            }
        }

      } catch (error) {
        AxiosToastError(error)
        
      }

      }
  return (
     <section className='bg-neutral-900/70 fixed top-0 left-0  z-50 right-0 h-[100vh] bottom-0 overflow-auto'>
        <div className='bg-white p-4 w-full max-w-lg mt-8 mx-auto rounded'>
            <div className='flex items-center justify-between'>
                <h2 className='font-semibold'> Edit Address</h2>
                <IoClose onClick={close} size={25}/>
            </div>
            <form className='mt-4 grid gap-4 font-normal' onSubmit={handleSubmit(onSubmit)}>
                <div className='grid gap-1'>
                    <label htmlFor='address_line'>Address Line:</label>
                    <input
                     type='text'
                     id='address_line'
                     className='border bg-blue-50 p-2 rounded'
                     {...register("address_line",{required:true})}
                    />
                </div>
              <div className='grid gap-1'>
                    <label htmlFor='city'>City:</label>
                    <input
                     type='text'
                     id='city'
                     className='border bg-blue-50 p-2 rounded'
                     {...register("city",{required:true})}
                    />
                </div>
                <div className='grid gap-1'>
                    <label htmlFor='state'>State:</label>
                    <input
                     type='text'
                     id='state'
                     className='border bg-blue-50 p-2 rounded'
                     {...register("state",{required:true})}
                    />
                </div>
                <div className='grid gap-1'>
                    <label htmlFor='pincode'>Pincode:</label>
                    <input
                     type='text'
                     id='pincode'
                     className='border bg-blue-50 p-2 rounded'
                     {...register("pincode",{required:true})}
                    />
                </div>
                <div className='grid gap-1'>
                    <label htmlFor='country'>Country:</label>
                    <input
                     type='text'
                     id='country'
                     className='border bg-blue-50 p-2 rounded'
                     {...register("country",{required:true})}
                    />
                </div>
                <div className='grid gap-1'>
                    <label htmlFor='mobile'>Mobile No :</label>
                    <input
                     type='text'
                     id='mobile'
                     className='border bg-blue-50 p-2 rounded'
                     {...register("mobile",{required:true})}
                    />
                </div>
                <button type='submit' className=' bg-amber-400 w-full py-2 font-semibold hover:bg-amber-300'>Submit</button>
            </form>
            

        </div>

    </section>
  )
}

export default EditAdressDetails