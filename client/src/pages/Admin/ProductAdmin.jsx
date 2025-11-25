import React from 'react'
import { useState } from 'react'
import AxiosToastError from '../../utils/AxiosToasterError'
import Axios from '../../utils/Custom_Axios'
import SummaryAPI from '../../comman/summaryAPI'
import { useEffect } from 'react'
import Loading from '../../components/Loading'
import ProdctCardAdmin from '../../components/Admin/ProdctCardAdmin'
import { IoSearchOutline } from "react-icons/io5";

const ProductAdmin =() => {
  const [productData,setProductData]=useState([])
  const[page,setpage]=useState(1)
  const [loading,setLoading]=useState(false)
  const[totalpageCount,setTotalPageCount]=useState(1)
  const [search,setSearch]=useState("")
  const fetchProductData=async()=>{
    try {
      setLoading(true)
      const response = await Axios({
        ...SummaryAPI.getProduct,
        data:{
          page:page,
          limit:18,
          search:search
        }
      })

      const {data:responseData}=response
      // console.log("producr data to get",responseData)
      if(responseData.success){

        setProductData(responseData.data)
        setTotalPageCount(responseData.totalNoPage)
      }
    } catch (error) {
      AxiosToastError(error)
    }finally{
      setLoading(false)
    }
  }
  useEffect(()=>{
    let flag=true
    const interval=setTimeout(() => {
           if(flag){
          fetchProductData()
          flag=false
           }
    }, 300);
    return ()=>{
      clearTimeout(interval)

    }
  },[search])
  useEffect(()=>{
    fetchProductData()
  },[page])
  const handleNext=()=>{
    if(page !==totalpageCount){
    setpage(prev=>prev+1)
    }

    
  }
  const handlePrevious=()=>{
    if(page >1){
    setpage(prev=>prev-1)
    }

    
  }
  const handleonChange=async(e)=>{
    const {value}=e.target
    setpage(1)
    setSearch(value)


  }
  return (
    <section>
      <div className='p-2  bg-white shadow-md flex items-center  justify-between gap-4'>
        <h2 className='font-semibold'>
          Product
        </h2>
        <div className='h-full  flex items-center justify-center bg-blue-50 py-2 px-4 gap-3 border border-blue-50 rounded  focus-within:border-amber-400'>
         <label htmlFor='search'> <IoSearchOutline size={25}/></label>
          <input
          id='search'

          type='text'
          placeholder='Serch product here...'
          className='h-full  bg-transparent border border-blue-50 outline-none'
          onChange={handleonChange}
          />
        </div>
        
      </div>
      {
          loading && <Loading/>
        }
      <div className='p-4  bg-blue-50'>
        <div className=''>
           <div className='grid grid-cols-2 max-h-0h-60  overflow-=y-auto custom-scrollb-ar overflow=-x-hidden  md:grid-cols-4 lg:grid-cols-6 gap-2'>
         {
          productData.map((p,index)=>{
            return (

              !loading &&<ProdctCardAdmin key={p._id+index+"productadmin"}data={p} fetchProductData={fetchProductData}/>
            )
          })
        }
       </div>

        </div>
        
       <div className='flex justify-between my-4'>
        <button onClick={handlePrevious} className='border border-amber-400 px-4 py-1 hover:bg-amber-400'>Previous</button>
        <button className='w-full bg-slate-100'>{page}/{totalpageCount}</button>
        <button onClick={handleNext} className='border border-amber-400 px-4 py-1 hover:bg-amber-400'>Next</button>
       </div>
      </div>
       
      </section>
  )
}

export default ProductAdmin