import React, { useEffect, useState } from 'react'
import UploadCategoryModel from '../../components/Admin/UploadCategoryModel'
import Loading from '../../components/Loading'
import NoData from '../../components/NoData'
import Axios from '../../utils/Custom_Axios'
import EditCategory from '../../components/Admin/EditCategory'
import ConfirmBox from '../../components/Admin/ConfirmBox'
import SummaryAPI from '../../comman/summaryAPI'
import toast from 'react-hot-toast'
import AxiosToastError from '../../utils/AxiosToasterError'
import { useSelector } from 'react-redux'
const Category = () => {
  const [openUloadCategory, setopenUploadCategory] = useState(false)
  const [loading, setLoading] = useState(false)
  const [categoryData, setCategoryData] = useState([])
  const [openedit,setOpenedit]=useState(false)
  const [openConfirmBox,setOpenConfirmBox]=useState(false)
  const[deleteCetagory,setDeleteCetagory]=useState({
    CetagoryId:""
  })
  const[editData,setEditData]=useState({
    name:"",
    image:""
  })
  const allCategory=useSelector(state=>state.product.allCategory)
  console.log("all actegory",allCategory)
  useEffect(()=>{
    setCategoryData(allCategory)
   },[allCategory])
  // below fectch category is now in app.jsx
  const fetchCategory = async () => {
    try {
      setLoading(true)
      const response = await Axios({
        ...SummaryAPI.getCateogary
      })
      const { data: responseData } = response
      console.log("get category", responseData)
      if (responseData.success) {
        setCategoryData(responseData.data)
      }

    } catch (error) {
      console.log(error)
    } finally {
      setLoading(false)
    }

  }
  useEffect(() => {
    fetchCategory()
  }, [])

//delete cetagory
  const handleDeleteCetagory=async()=>{
    try {
      const response=await Axios({
        ...SummaryAPI.DeleteCategory,
        data:deleteCetagory
      })
      const {data:responseData}=response
      console.log("Delete if",deleteCetagory)
      console.log("deleted res",response)
      if(responseData.success){
        toast.success(responseData.message)
        fetchCategory()
        setOpenConfirmBox(false)
      }

    } catch (error) {
      AxiosToastError(error)
    }



  }
  return (
    <section>
      <div className='p-2  bg-white shadow-md flex items-center justify-between'>
        <h2 className='font-semibold'>Category</h2>
        <button onClick={() => setopenUploadCategory(true)} className='text-sm border border-amber-200 hover:bg-amber-300 px-3 py-1 rounded '>Add Category</button>
      </div>

      {
        openUloadCategory && (
          <UploadCategoryModel  fetchData={()=>{fetchCategory()}} close={() => setopenUploadCategory(false)} />
        )
      }
      {

      }

      {
        !categoryData[0] && !loading &&
        (<NoData />)
      }
      <div className='p-4 grid  md:grid-cols-4 grid-cols-2 lg:grid-cols-6 gap-2 '>
        {

          categoryData && categoryData.map((category) => {
            return (
              <div key={category._id} className='w-29  h-56  overflow-hidden   rounded shadow-md  bg--[#edf4ff]' >
                <img
                  alt={category.name}
                  src={category.image}
                  className='w-40 object-scale-down bg--[#edf4ff] '
                />
                <div className='  flex  items-center  m-1 gap-2 h-9 justify-center'>
                  <button onClick={()=>{setOpenedit(true)
                     setEditData(category)
                     }}
                     className='flex-1 rounded font-medium py-1  bg-green-100 hover:bg-green-200 text-green-600'>
                    Edit
                    </button>
                  <button onClick={()=>{
                    setOpenConfirmBox(true)
                    setDeleteCetagory({categoryId:category._id})
                  }}
                   className='flex-1 font-medium py-1  rounded bg-red-100 hover:bg-red-200 text-red-600'>Delete</button>
                </div>

              </div>
            )
          })
        }
      </div>

      {
        loading && (
          <Loading />
        )
      }
      {/* //edit category */}
      {
        openedit && (
          <EditCategory  data={editData} fetchData={fetchCategory} close={()=>setOpenedit(false)}/>

        )
      }
      {
        openConfirmBox && (
          <ConfirmBox close={()=>setOpenConfirmBox(false)}  cancel={()=>setOpenConfirmBox()} confirm={handleDeleteCetagory} />
        )
      }
    </section>
  )
}

export default Category