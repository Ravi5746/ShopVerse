import React from 'react'
import { IoClose } from 'react-icons/io5';
import { useState } from 'react'
import UploadImage from '../../utils/UploadImage'
import { useSelector } from 'react-redux'
import Axios from '../../utils/Custom_Axios'
import SummaryAPI from '../../comman/summaryAPI'
import toast from 'react-hot-toast'
import AxiosToastError from '../../utils/AxiosToasterError'

const EditSubCategory = ({ data, close,fetchData }) => {
console.log("edit subcategory data", data)
    const [SubCategoryData, setSubCategoryData] = useState({
        _id:data._id,
        name:data.name,
        image: data.image,
        category:data.category
    })
    // console.log("sub category data", SubCategoryData)
    const allCategory = useSelector(state => state.product.allCategory)

    const handleChange = (e) => {
        const { name, value } = e.target
        setSubCategoryData((prev) => {
            return {
                ...prev,
                [name]: value

            }
        })
    }
    const handleUploadSubCategoryImage = async (e) => {
        const file = e.target.files[0]
        if (!file) {
            return
        }
        const response = await UploadImage(file)
        const { data: responseData } = response
        setSubCategoryData((prev) => {
            return {
                ...prev,
                image: responseData.data.url
            }
        })
    }
    const handleRemoveCategorySelected = (CategoryId) => {
        const index = SubCategoryData.category.findIndex(el => el._id === CategoryId)
        console.log("index", index)
        const filetered = SubCategoryData.category.splice(index, 1)
        setSubCategoryData((prev) => {
            return {
                ...prev,
                category: filetered

            }
        })
    }
    const handleSubmitSubCategory = async (e) => {
        e.preventDefault()
        try {
            const response = await Axios({
                ...SummaryAPI.UpdateSubCategory,
                data: SubCategoryData
            })
            const { data: responseData } = response
            if (responseData.success) {
                toast.success(responseData.message)
                if (close) {
                    close()
                }
                if(fetchData){
                    fetchData()
                }
            }

        } catch (error) {
            AxiosToastError(error)

        }
    }
    return (
        <section className='fixed top-0 bottom-0 left-0 right-0 bg-neutral-800/70 z-50  p-4 bg flex items-center justify-center'>
            <div className='w-full bg-white max-w-6xl p-4 rounded'>
                <div className='flex  items-center gap-3 justify-between'>
                    <h1 className='font-semibold'>Edit Sub Category</h1>
                    <button onClick={close}>
                        <IoClose size={25} />
                    </button>
                </div>
                <form onSubmit={handleSubmitSubCategory} className='my-3 grid gap-3 '>
                    <div className='grid gap-1'>

                        <label htmlFor='name'>Sub Category Name</label>
                        <input
                            id='name'
                            name='name'
                            value={SubCategoryData.name}
                            onChange={handleChange}
                            className='p-3 bg-blue-50 border focus-within:border-amber-400 rounded  outline-none'
                        />
                    </div>
                    <div className='grid gap-1'>
                        <p>Image</p>
                        <div className='flex flex-col lg:flex-row items-center  gap-3'>
                            <div className='border h-36 w-full lg:w-36  bg bg-blue-50 flex items-center justify-center'>
                                {
                                    !SubCategoryData.image ? (
                                        <p className=''>No Image</p>
                                    ) : (
                                        <img
                                            src={SubCategoryData.image}
                                            alt='Category'
                                            className='w-full h-full object-scale-down'

                                        />
                                    )

                                }
                            </div>
                            <label htmlFor='uploadSubCategoryImage' >
                                <div className='px-4 py-1 cursor-pointer border border-amber-200 text-amber-500 rounded hover:bg-amber-400 hover:text-neutral-900'>
                                    upload Image
                                </div>
                            </label>
                            <input
                                id='uploadSubCategoryImage'
                                type='file'
                                onChange={handleUploadSubCategoryImage}
                                className='hidden'
                            />
                        </div>
                    </div>
                    <div className='grid gap-1'>
                        <label>Select Category</label>
                        <div className='border rounded border-amber-300 focus-within:border-amber-400'>
                            {/* diaplay Values of Cetagory */}
                            <div className='flex flex-wrap gap-2'>
                                {
                                    SubCategoryData.category.map((cat, index) => {
                                        return (
                                            <div key={cat._id + "selectValue"} className='bg-white flex justify-center items-center shadow-md px-1 m-1'>
                                                <span>{cat.name}</span>
                                                <div
                                                    className='cursor-pointer ml-2 hover:text-red-600'
                                                    onClick={() => handleRemoveCategorySelected(cat._id)}
                                                >
                                                    <IoClose size={20} />
                                                </div>
                                            </div>
                                        );
                                    })
                                }


                            </div>



                            {/* select Category */}
                            <select onChange={(e) => {
                                const value = e.target.value
                                const categoryToAdd = allCategory.find(el => el._id === value);
                                const alreadySelected = SubCategoryData.category.some(cat => cat._id === value);
                                if (alreadySelected || !categoryToAdd) return;


                                const categoryIndex = allCategory.find(el => el._id == value)
                                setSubCategoryData((prev) => {
                                    return {
                                        ...prev,
                                        category: [...prev.category, categoryIndex]
                                    }
                                })
                            }} className='w-full p-2  outline-none bg-transparent'>
                                <option value={""} disabled >
                                    Select Category
                                </option>
                                {
                                    allCategory.map((category, index) => {
                                        return (
                                            <option value={category?._id} key={category._id}>
                                                {category?.name}
                                            </option>
                                        )
                                    })
                                }
                            </select>
                        </div>
                    </div>
                    <button

                        className={`px-4 py-1 border
                ${!SubCategoryData?.name || !SubCategoryData?.image || !SubCategoryData?.category[0] ? "bg-gray-400 " : "bg-amber-500 hover:bg-amber-400"}
                `}>
                        Submit
                    </button>

                </form>
            </div>

        </section>
    )
}

export default EditSubCategory