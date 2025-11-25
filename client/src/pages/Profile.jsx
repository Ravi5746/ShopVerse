import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FaRegUserCircle } from "react-icons/fa";
import UserProfileAvatarEdit from '../components/UserProfileAvatarEdit';
import Axios from '../utils/Custom_Axios';
import SummaryAPI from '../comman/summaryAPI';
import AxiosToastError from '../utils/AxiosToasterError';
import toast from 'react-hot-toast';
import fetchUserDetails from '../utils/fetchUserDetails';
import { setUserDetail } from '../store/userSlice';
const Profile = () => {
  const diaptch=useDispatch()
  const user = useSelector((state) => state?.user)
  // console.log("profile", user)
  const [userData, setUserData] = useState({
    name: user.name,
    email: user.email,
    mobile: user.mobile,
  })

  useEffect(() => {
    setUserData({
      name: user.name,
      email: user.email,
      mobile: user.mobile,
    })
  }, [user])
  const [loading, setLoading] = useState(false)
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {

      setLoading(true)
      const response = await Axios({
        ...SummaryAPI.updateUser,
        data: userData
      }
      )
      const { data: responseData } = response
      if(responseData.success){
        toast.success(responseData.message)
        const userData=await fetchUserDetails()
        diaptch(setUserDetail(userData.data))
      }
    } catch (error) {
      AxiosToastError(error)
    }
    finally {
      setLoading(false)
    }
  }
  const handleonChange = (e) => {
    const { name, value } = e.target
    setUserData((prev) => {
      return {
        ...prev,
        [name]: value
      }
    })

  }
  const [openProfileEdit, setOpenProfileEdit] = useState(false)
  return (
    <div  className='p-4'>
      {/* Profile upload and diplay Image */}
      <div className='w-20 h-20  overflow-hidden drop-shadow-sm flex justify-center items-center rounded-full '>

        {
          user.avatar ? (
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
      <button onClick={() => setOpenProfileEdit((prev) => !prev)}
        className='text-xs border px-3 py-1 rounded-full mt-3 min-w-20 border-amber-200 hover:border-amber-400 hover:bg-amber-400'>
        Edit</button>
      {
        openProfileEdit && (
          <UserProfileAvatarEdit close={() => setOpenProfileEdit(false)} />
        )
      }
      {/* name,mobile ea=mail,change password */}
      <form className='my-4 grid gap-4 ' onSubmit={handleSubmit}>
        <div className='grid'>
          <label htmlFor='name'>Name</label>
          <input
            id='name'
            type='text'
            name='name'
            value={userData.name}
            onChange={handleonChange}
            className='p-2 bg-blue-100 outline-amber-200 rounded'
            placeholder='Enter your Name'
            required
          />
        </div>
        <div className='grid'>
          <label htmlFor='email'>Email</label>
          <input
            id='email'
            type='text'
            name='email'
            value={userData.email}
            onChange={handleonChange}
            className='p-2  bg-blue-100 outline-amber-200 rounded'
            placeholder='Enter your Email'
            required
          />
        </div>
        <div className='grid'>
          <label htmlFor='mobile'>Mobile No.</label>
          <input
            id='mobile'
            type='text'
            name='mobile'
            value={userData.mobile}
            onChange={handleonChange}
            className='p-2 bg-blue-100 outline-amber-200 rounded'
            placeholder='Enter your Mobile'
            required
          />
        </div>
        <button className='border px-4 py-2 font-semibold hover:bg-amber-500 hover:text-neutral-800 rounded text-amber-500 border-amber-500'>
          {
            loading ? ("Loading...") : ("Submit")
          }
        </button>
      </form>
    </div>
  )
}

export default Profile