import React, { useState } from 'react'
import { IoClose } from 'react-icons/io5'
import AxiosToastError from '../../utils/AxiosToasterError'
import UploadImage from '../../utils/UploadImage'
import SummaryAPI from '../../comman/summaryAPI'
import Axios from '../../utils/Custom_Axios'
import toast from 'react-hot-toast'
//same ui as uploadcategorymodel

const EditCategory = ({ close, fetchData, data: categoryData }) => {
    const [data, setData] = useState({
        categoryId: categoryData._id,
        name: categoryData.name,
        image: categoryData.image
    })
    console.log("update data", data)
    const [loading, setLoading] = useState(false)
    const handleonChange = (e) => {
        const { name, value } = e.target
        setData((prev) => {
            return {
                ...prev,
                [name]: value

            }
        })

    }
    const handleSubmit = async (e) => {
        e.preventDefault()
        try {

            const response = await Axios({
                ...SummaryAPI.UpdateCategory,
                data: data

            })

            const { data: responseData } = response
            console.log("categroy", responseData)
            if (responseData.success) {
                toast.success(responseData.message)
                close()
                fetchData()

            }
        } catch (error) {
            console.log(error)
            AxiosToastError(error)
        } finally {
        }

    }

    const HandleUploadCategoryImage = async (e) => {
        const file = e.target.files[0]
        if (!file) {
            return
        }
        setLoading(true)
        const response = await UploadImage(file)
        const { data: imageResponse } = response
        setLoading(false)

        // console.log("image", imageResponse)
        setData((prev) => {
            return {
                ...prev,
                image: imageResponse?.data.url
            }
        })
        console.log("data image", data)


    }
    return (
        <section className='fixed top-0 bottom-0 left-0 right-0 bg-gray-800 opacity-95 flex items-center justify-center'>
            <div className='bg-white mx-2 p-4  max-w-5xl  w-full rounded-sm '>

                <div className=' flex items-center justify-center'>
                    <h2 className='font-semibold'> Update Category</h2>
                    <button onClick={close} className='w-fit block ml-auto'>
                        <IoClose size={25} />
                    </button>
                </div>
                <form className='py-3 grid gap-2' onSubmit={handleSubmit}>
                    <div className='grid gap-1'>
                        <label htmlFor='categoryName'>Name</label>
                        <input
                            type='text'
                            id='categoryName'
                            placeholder='Enter Category Name'
                            value={data.name}
                            name='name'
                            className='bg-blue-50 p-2 border border-blue-100 outline-none focus-within:border-amber-200'
                            onChange={handleonChange}
                        />
                    </div>


                    <div className='grid gap-1 '>
                        <p>Image</p>
                        <div className='flex gap-4 flex-col lg:flex-row items-center'>

                            <div className='border bg-blue-50 h-36 w-full lg:w-36 flex items-center justify-center'>
                                {
                                    data.image ? (
                                        <img
                                            alt='category'
                                            src={data.image}
                                            className='w-full h-full object-scale-down '
                                        />
                                    ) : (
                                        <p className=' text-sm text-neutral-500 rounded-sm'>No Image</p>

                                    )
                                }

                            </div>
                            <label htmlFor='uploadCategoryImage'>
                                <div


                                    className={` ${!data.name ? "bg-gray-400 " : "border border-amber-400 outline-none "} px-4 hover:bg-amber-400 font-medium  cursor-pointer py-2 rounded select-none `} >
                                    {
                                        loading ? "Loading..." : "Upload Image"
                                    }
                                </div>
                                <input onChange={HandleUploadCategoryImage} disabled={!data.name} type='file' id='uploadCategoryImage' className='hidden ' />
                            </label>
                        </div>
                    </div>


                    <button
                        className={`${data.name && data.image ? "bg-amber-500 hover:bg-amber-400" : "bg-gray-400"} 
                          py-2  font-semibold 
                          `}>
                        Update Category</button>

                </form>

            </div>

        </section>
    )
}

export default EditCategory