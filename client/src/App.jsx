import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import toast, { Toaster } from 'react-hot-toast';
import { useEffect } from 'react'
import Axios from './utils/Custom_Axios'
import SummaryAPI from './comman/summaryAPI'
import fetchUserDetails from './utils/fetchUserDetails'
import { setUserDetail } from './store/userSlice'
import { setAllCategory, setAllSubCategory, setLoadingCategory } from './store/productSlice'
import { handleAddItems } from './store/cartProduct'
import { useDispatch } from 'react-redux'
import AxiosToastError from './utils/AxiosToasterError'
import GlobalProvider from './provider/GlobalProvider'
import { FaCartPlus, FaCartShopping } from 'react-icons/fa6'
import CartMobile from './components/CartMobile'
function App() {
  const dispatch = useDispatch()
  const location = useLocation()

  const fetchUser = async () => {
    const userData = await fetchUserDetails()
    console.log("userta", userData?.data)
    dispatch(setUserDetail(userData?.data))

  }

  const fetchCategory = async () => {
    try {
      const response = await Axios({
        ...SummaryAPI.getCateogary
      })
      const { data: responseData } = response
      // console.log("get category", responseData)
      if (responseData.success) {
        const hi = dispatch(setAllCategory(responseData.data))
        // console.log("redux dispatch", hi)

        // setCategoryData(responseData.data)
      }

    } catch (error) {
      console.log(error)
    } finally {
    }

  }

  const fetchSubCategory = async () => {
    try {
      dispatch(setLoadingCategory(true))
      const response = await Axios({

        ...SummaryAPI.getSubCategory
      })
      const { data: responseData } = response
      // console.log("get category", responseData)
      if (responseData.success) {
        const hi1 = dispatch(setAllSubCategory(responseData.data))
        //  console.log("redux sub dispatch", hi1)

        // setCategoryData(responseData.data)
      }

    } catch (error) {
      console.log(error)
    } finally {
      dispatch(setLoadingCategory(false))
    }
  }




  useEffect(() => {
    if (fetchUser) {
      fetchUser()
    }
    fetchCategory()
    fetchSubCategory()
  }, [])

  return (
    <GlobalProvider>
      <Header />
      <main className=' min-h-[78vh] font-sans '>
        <Outlet />
      </main>
      <Footer />
      <Toaster />
      {
        location.pathname !=='/checkout' && (
           <CartMobile />
        )
      }
     
    </GlobalProvider>

  )
}

export default App
