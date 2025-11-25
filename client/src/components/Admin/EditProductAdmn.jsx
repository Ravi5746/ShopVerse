import React, { useState } from 'react'
import { FaCloudUploadAlt } from 'react-icons/fa'
import { MdDelete } from 'react-icons/md'
import UploadImage from '../../utils/UploadImage'
import Loading from '../../components/Loading'
import ViewImage from '../../components/Admin/ViewImage'
import { useSelector } from 'react-redux'
import { IoClose } from 'react-icons/io5'
import AddfieldComponent from '../../components/Admin/AddfieldComponent'
import Axios from '../../utils/Custom_Axios'
import SummaryAPI from '../../comman/summaryAPI'
import toast from 'react-hot-toast'
import AxiosToastError from '../../utils/AxiosToasterError'
import successAlert from '../../utils/SuccessAlert'
const EditProductAdmn = ({data:propsData,close,fetchProductData}) => {
      const [data, setData] = useState({
    _id:propsData._id,    
    name: propsData.name , 
    image: propsData.image,
    category: propsData.category,
    subCategory: propsData.subCategory,
    unit: propsData.unit,
    stock: propsData.stock,
    price: propsData.price,
    discount: propsData.discount,
    description: propsData.description,
    more_details: propsData?.more_details || {},
  })
console.log("dattaa",propsData)
  const [imgloading, setImgLoading] = useState(false)
  const [viewImageURL, setViewImageURL] = useState("")
  const [selectCategory, setSelectCategory] = useState("")
  const [selectSubCategory, setSelectSubCategory] = useState("")
  const [openAddField, setOpenAddField] = useState(false)
  const [openother,setopenother]=useState(false)
  const [fieldName, setFieldName] = useState("")
  const allCategory = useSelector(state => state.product.allCategory)
  const allSubCategory = useSelector(state => state.product.allsubCategory)

  const handleChange = (e) => {
    const { name, value } = e.target
    setData((prev) => {
      return {
        ...prev,
        [name]: value

      }

    })
  }
  const handleUploadImage = async (e) => {
    const file = e.target.files[0]
    if (!file) {
      return
    }
    setImgLoading(true)
    const response = await UploadImage(file)
    const { data: ImageResponse } = response

    const imageurl = ImageResponse.data.url
    setData((prev) => {
      return {
        ...prev,
        image: [...prev.image, imageurl]
      }
    })
    setImgLoading(false)


  }
  const handleDeleteImage = async (index) => {
    setData((prev) => ({
      ...prev,
      image: prev.image.filter((_, i) => i !== index)
    }));
  };

  const handleRemoveCategory = async (index) => {
    setData((prev) => {
      return {
        ...prev,
        category: data.category.filter((_, i) => i !== index)
      }
    })

  }
  const handleRemoveSubCategory = async (index) => {
    setData((prev) => {
      return {
        ...prev,
        subCategory: data.subCategory.filter((_, i) => i !== index)
      }
    })
  }
  const handleAddfield = async () => {

    setData((prev) => {
      return {
        ...prev,
        more_details: {
          ...prev.more_details,
          [fieldName]: ""
        }
      }
    })
    setFieldName("")
    setOpenAddField(false)

  }
  const handleSubmit = async (e) => {
    e.preventDefault()
    console.log("product data", data)
    try {
      const response = await Axios({
        ...SummaryAPI.updateProductDetails,
        data: data
      })
    
    const { data: responseData } = response
    if (responseData.success) {
      successAlert(responseData.message)
      
      if(close){
        close()
      }

      fetchProductData()
       setData({
        name: "",
        image: [],
        category: [],
        subCategory: [],
        unit: [],
        stock: "",
        price: "",
        discount: "",
        description: "",
        more_details: {},

      })
      
    }
  }
       catch (error) {
      AxiosToastError(error)
    
    }



  }
  return (
    <section className='fixed top-0 bottom-0 left-0 right-0 z-50 bg-gray-900/20  p-4'> 
    <div className='bg-white w-full p-4 max-w-2xl mx-auto rounded overflow-y-auto h-full max-h-[90vh'>
            <section>
      <div className='p-2  bg-white shadow-md flex items-center  justify-between'>

        <h2 className='font-semibold '>Upload Product</h2>
        <button onClick={close}> <IoClose size={20}/></button>
      </div>
      <div>
        <form className='grid gap-2 p-3' onSubmit={handleSubmit}>
          <div className='grid gap-1 '>
            <label htmlFor='name' className='font-medium'>Name</label>
            <input
              name='name'
              type='text'
              placeholder='Enter Product Name'
              value={data.name}
              onChange={handleChange}
              required
              className='bg-blue-100 p-2 border outline-none border-blue-100  focus-within:border-amber-500 rounded'
            />
          </div>
          <div className='grid gap-1'>
            <label htmlFor='description' className='font-medium'>Description</label>
            <textarea
              name='description'
              type='text'
              placeholder='Enter Product description'
              value={data.description}
              onChange={handleChange}

              rows={2}

              required
              className='bg-blue-100 p-2 border outline-none border-blue-100  focus-within:border-amber-500 rounded'
            />
          </div>
          <div>
            <p className='font-medium'>Image</p>
            <div>
              <label htmlFor='productImage' className=' bg-blue-100 border-blue-50 flex justify-center items-center h-24 border rounded cursor-pointer '>
                <div>
                  {
                    imgloading ? <Loading /> : <div className=' flex justify-center items-center select-none  flex-col'><FaCloudUploadAlt size={35} /><span>Upload Image</span></div>
                  }


                </div>
                <input
                  type='file'
                  accept='image/*'
                  className='hidden'
                  id='productImage'

                  onChange={handleUploadImage}
                />
              </label>
            </div>

            {/* display uloaded */}
            <div className=' flex flex-wrap gap-4 select-none'>
              {
                data.image.map((img, index) => {
                  return (
                    <div className='h-20 mt-1 w-20 min-w-20 bg-blue-50 border relative group' key={img + index}>
                      <img
                        src={img}
                        alt={img}
                        onClick={() => setViewImageURL(img)}
                        className='w-full cursor-pointer h-full object-scale-down'
                      />
                      <div onClick={() => handleDeleteImage(index)} className='absolute cursor-pointer bg-red-600 rounded hidden group-hover:block hover:text-white p-1 bottom-0 right-0'>

                        <MdDelete size={20} />
                      </div>


                    </div>
                  )

                })
              }
            </div>
          </div>
          <div className='grid gap-1'>
            <label className='font-medium'>Category</label>
            <div>

              <select
                value={selectCategory}


                onChange={(e) => {
                  const value = e.target.value
                  if(value=="others"){
                    setopenother(true)
                    return
                  }
                  setSelectCategory(value)
                  console.log(value)
                  const category = allCategory.find(el => el._id === value)
                  setData((prev) => {
                    return {
                      ...prev,
                      category: [...prev.category, category]

                    }
                  })
                  setSelectCategory("")
                }}
                className='bg-blue-100  border border-blue-100 w-full p-2 rounded'>
                <option value={""}>Select Category</option>
                <option value={"others"}>others</option>

                {
                  allCategory.map((c, index) => {

                    return <option key={c._id + index} value={c._id}>{c.name}</option>
                  })
                }
              </select>
              {
                openother && <div className='flex items-center justify-center bg-blue-100 mt-3'> <input type='text' 
                className='w-full  bg-blue-100 border outline-none border-blue-100'
                
                placeholder='enter category'/>
                <button className='bg-green-600 text-white px-3 py-1 ' onClick={()=>setopenother(false)}>Add</button>
                </div>
                
              }
              <div className='flex flex-wrap gap-3'>
                {
                  data.category.map((c, index) => {
                    return (
                      <div key={c._id + index + "productcat"} className='text-sm shadow-sm mt-1 bg-blue-100 flex items-center gap-1'>
                        <p>{c.name}</p>
                        <div className='hover:text-red-500 cursor-pointer' onClick={() => handleRemoveCategory(index)}>
                          <IoClose size={20} />
                        </div>
                      </div>

                    )
                  })
                }
              </div>


            </div>


          </div>
          <div className='grid gap-1'>
            <label className='font-medium'>Sub Category</label>
            <div>

              <select
                value={selectSubCategory}


                onChange={(e) => {
                  const value = e.target.value
                  setSelectSubCategory(value)
                  const subcategory = allSubCategory.find(el => el._id === value)
                  setData((prev) => {
                    return {
                      ...prev,
                      subCategory: [...prev.subCategory, subcategory]

                    }
                  })
                  setSelectSubCategory("")
                }}
                className='bg-blue-100   border border-blue-100 w-full p-2 rounded'>
                <option value={""}>Select Sub Category</option>

                {
                  allSubCategory.map((c, index) => {

                    return <option key={c._id + index} value={c._id}>{c.name}</option>
                  })
                }
              </select>
              <div className='flex flex-wrap gap-3'>
                {
                  data.subCategory.map((c, index) => {
                    return (
                      <div key={c._id + index + "productcat"} className='text-sm shadow-sm mt-1 bg-blue-100 flex items-center gap-1'>
                        <p>{c.name}</p>
                        <div className='hover:text-red-500 cursor-pointer' onClick={() => handleRemoveSubCategory(index)}>
                          <IoClose size={20} />
                        </div>
                      </div>

                    )
                  })
                }
              </div>
            </div>
          </div>
          <div className='grid gap-1 '>
            <label htmlFor='unit' className='font-medium'>Unit</label>
            <input
              name='unit'
              id='unit'
              type='text'
              placeholder='Enter Product unit'
              value={data.unit}
              onChange={handleChange}
              required
              className='bg-blue-100 p-2 border outline-none border-blue-100  focus-within:border-amber-500 rounded'
            />
          </div>
          <div className='grid gap-1 '>
            <label htmlFor='stock' className='font-medium'>Number of Stock</label>
            <input
              name='stock'
              id='stock'
              type='number'
              placeholder='Enter Product stock'
              value={data.stock}
              onChange={handleChange}
              required
              defaultValue={0}
              className='bg-blue-100 p-2 border outline-none border-blue-100  focus-within:border-amber-500 rounded'
            />
          </div>
          <div className='grid gap-1 '>
            <label htmlFor='price' className='font-medium'>Price</label>
            <input
              name='price'
              id='price'
              type='number'
              placeholder='Enter Product price'
              value={data.price}
              onChange={handleChange}
              required
              className='bg-blue-100 p-2 border outline-none border-blue-100  focus-within:border-amber-500 rounded'
            />
          </div>
          <div className='grid gap-1 '>
            <label htmlFor='discount' className='font-medium'>Discount</label>
            <input
              name='discount'
              id='discount'
              type='number'
              placeholder='Enter Product discount'
              value={data.discount}
              defaultValue={0}
              onChange={handleChange}
              required
              className='bg-blue-100 p-2 border outline-none border-blue-100  focus-within:border-amber-500 rounded'
            />
          </div>
          {/* add more fields */}
          {
            Object.keys(data?.more_details)?.map((k, index) => {
              return (
                <div key={index + k + "fieldname"} className='grid gap-1 '>
                  <label htmlFor={k} className='font-medium'>{k}</label>
                  <input
                    name={k}
                    id={k}
                    type='text'
                    value={data?.more_details[k]}
                    onChange={(e) => {
                      const value = e.target.value
                      setData((prev) => {
                        return {
                          ...prev,
                          more_details: {
                            ...prev.more_details,
                            [k]: value
                          }
                        }

                      })

                    }}
                    required
                    className='bg-blue-100 p-2 border outline-none border-blue-100  focus-within:border-amber-500 rounded'
                  />
                </div>
              )

            })
          }

          <div onClick={() => setOpenAddField(true)} className='inline-block border border-amber-500 hover:bg-amber-400 bg-white hover:text-neutral-900 py-1 px-3 w-32 text-center cursor-pointer rounded  font-semibold'>
            Add Fields
          </div>
          {
            openAddField && (
              <AddfieldComponent
                close={() => setOpenAddField(false)}
                value={fieldName}
                onChange={(e) => setFieldName(e.target.value)}
                submit={handleAddfield}

              />
            )
          }



          <button className='bg-amber-300 hover:bg-amber-400 py-2 rounded font-semibold'>
            Update Product
          </button>

        </form>
      </div>
      {
        viewImageURL && <ViewImage url={viewImageURL} close={() => setViewImageURL("")} />
      }
    </section>

     

    </div>
    </section>

)
}

export default EditProductAdmn
