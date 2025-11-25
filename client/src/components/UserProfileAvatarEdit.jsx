import React, { useState } from 'react'
import { FaRegUserCircle } from 'react-icons/fa'
import { useDispatch, useSelector } from 'react-redux'
import SummaryAPI from '../comman/summaryAPI'
import Axios from '../utils/Custom_Axios'
import AxiosToasterError from '../utils/AxiosToasterError'
import {updateAvatar} from '../store/userSlice' 
import { IoCloseCircleOutline } from "react-icons/io5";

const UserProfileAvatarEdit = ({close}) => {
  const user = useSelector(state => state?.user)
  console.log("user",user)
  const [loading, setLoading] = useState(false)
  const dispatch=useDispatch()
  const handleSubmit = (e) => {
    e.preventDefault()

  }
  const handleUploadAvatar = async (e) => {
    const file = e.target.files[0]
    if(!file){
      return
    }
    const formData = new FormData()
    formData.append('avatar', file)
    setLoading(true)
    try {
      const response = await Axios({
        ...SummaryAPI.uplaodAvatar,
        data: formData
      })
      console.log("response upload",response)
      const {data:resposeData}=response
      dispatch(updateAvatar(resposeData.data))

    } catch (error) {
      AxiosToasterError(error)
    }
    finally {
      setLoading(false)
    }
  }
  console.log("user avtar",user.avatar)
  return (
    <section className='fixed  top-0 bottom-0 left-0 right-0  bg-neutral-900 opacity-90
    p-4  flex items-center justify-center'>

      <div className='bg-white max-w-sm w-full rounded p-4  flex flex-col items-center  '>
        <button onClick={close} className='text-shadow-neutral-800 w-fit block ml-auto'>
    <IoCloseCircleOutline size={28} />

        </button>
        <div className='w-20 h-20 bg-red-500 overflow-hidden drop-shadow-sm flex justify-center items-center rounded-full '>

          {
            user?.avatar ? (
              <img
                alt={user.name}
                src={user.avatar}
                className='h-full w-full'
              />
            ) : (
              <FaRegUserCircle size={65} />
            )
          }

        </div>
        <form onSubmit={handleSubmit}>
          <label htmlFor='profile'>
            <div className='border cursor-pointer  border-amber-200 hover:bg-amber-400 px-4 py-1 rounded text-sm my-3'>
              {
                loading ? "Loading..." : "Upload"
              }
            </div>

          </label>

          <input
            id='profile'
            onChange={handleUploadAvatar}
            className='hidden'
            type='file' />

        </form>
      </div>
    </section>
  )
}

export default UserProfileAvatarEdit