import React, { useEffect, useState } from 'react'
import UploadSubCategoryModel from '../../components/Admin/UploadSubCategoryModel'
import { useSelector } from 'react-redux'
import AxiosToastError from '../../utils/AxiosToasterError'
import Axios from '../../utils/Custom_Axios'
import SummaryAPI from '../../comman/summaryAPI'
import DisplayTable from '../../components/Admin/DisplayTable'
import { createColumnHelper } from '@tanstack/react-table'
import ViewImage from '../../components/Admin/ViewImage'
import { HiPencil } from "react-icons/hi";
import { MdDelete } from "react-icons/md";
import EditSubCategory from '../../components/Admin/EditSubCategory'
import ConfirmBox from '../../components/Admin/ConfirmBox'
import toast from 'react-hot-toast'

const SubCategory = () => {

  const [openSubCategory, setOpenSubCetagory] = useState(false)
  const [openEdit, setOpenEdit] = useState(false)

  const [editData, setEditData] = useState({
    name: "",
    image: "",
    category: []
  })
  const [deleteSubCetagory, setDeleteSubCategory] = useState({
    _id: ""
  })
  const [openDeleteConfirmBox, setOPenDeleteConfirmBox] = useState(false)
  console.log("edit data subcategory:", editData)
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const columnHelper = createColumnHelper()
  const [Imageurl, setImageurl] = useState("")
// console.log("delete sub",deleteSubCetagory)
   const fetchSubCategory = async () => {
    try {
      setLoading(true)
      const response = await Axios({
        ...SummaryAPI.getSubCategory
      })
      const { data: responseData } = response
      if (responseData.success) {
        setData(responseData.data)


      }

    } catch (error) {
      AxiosToastError(error)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    fetchSubCategory()
  }, [])
  // console.log("Subcate data",data)
  const column = [
    columnHelper.accessor('name', {
      header: "name"
    }),
    columnHelper.accessor('image', {
      id: "image",
      header: "image",
      cell: (info) => {
        // console.log("row",info)
        return <div className='flex justify-center items-center '>
          <img
            onClick={() => {
              setImageurl(info.row.original.image)
            }}
            src={info.row.original?.image}
            alt={info.row.original.name}
            className='w-8 h-8 '
          />
        </div>
      },
    }),
    columnHelper.accessor('category', {

      header: "Category",
      cell: ((info) => {
        return (
          <>{
            info.row.original.category.map((c, index) => {
              return (
                <p key={c._id + "table"} className='shadow-sm px-1 inline m-1'>{c.name}</p>
              )
            })
          }
          </>
        )
      })
    }),
    columnHelper.accessor("_id", {

      header: "Action",
      cell: ({ row }) => {
        return (
          <div className=' flex justify-center items-center gap-3'>
            <button className='p-2  bg-green-200 rounded-full hover:text-green-600'><HiPencil
              onClick={() => {
                setOpenEdit(true)
                setEditData(row.original)
              }
              }
              size={20} /></button>
            <button 
            onClick={()=>{
              setOPenDeleteConfirmBox(true)
              setDeleteSubCategory(row.original)
            }}
            className='p-2 text-red-500 bg-red-200 rounded-full hover:text-red-600'><MdDelete size={20} /></button>
          </div>
        )
      }
    })

  ]
  const handleDeleteCategory = async (e) => {
    e.preventDefault()
    try {
      const response= await Axios({
        ...SummaryAPI.DeleteSubCategory,
        data:deleteSubCetagory
      })
      const {data:responseData}=response
      if(responseData.success){
        toast.success(responseData.message)
        setOPenDeleteConfirmBox(false)
        fetchSubCategory()
        setDeleteSubCategory({_id:""})
      }
       

    } catch (error) {
      AxiosToastError(error)
    }

  }
  return (
    <section>
      <div className='p-2  bg-white shadow-md flex items-center justify-between'>
        <h2 className='font-semibold'>Sub Category</h2>
        <button onClick={() => setOpenSubCetagory(true)} className='text-sm border border-amber-200 hover:bg-amber-300 px-3 py-1 rounded '>Add Sub Category</button>
      </div>

      {
        openSubCategory && (
          <UploadSubCategoryModel
            close={() => setOpenSubCetagory(false)}
            fetchData={fetchSubCategory}
          />
        )
      }
      <div className='overflow-auto'>

        <DisplayTable
          data={data}
          column={column}


        />
        </div>
        {
          Imageurl && <ViewImage url={Imageurl} close={() => setImageurl("")} />
        }
        {
          openEdit && <EditSubCategory
           data={editData} 
           close={() => setOpenEdit(false)} />
        }
        {
          openDeleteConfirmBox && <ConfirmBox
            cancel={() => setOPenDeleteConfirmBox(false)}
            close={() => setOPenDeleteConfirmBox(false)}
            confirm={handleDeleteCategory}
          />
        }
      
    </section>
  )
}

export default SubCategory