import React, { useRef } from 'react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AxiosToastError from '../utils/AxiosToasterError'
import Axios from '../utils/Custom_Axios'
import SummaryAPI from '../comman/summaryAPI'
import { useEffect } from 'react'
import CardLoading from './CardLoading'
import CardProduct from './CardProduct'
import { FaAngleLeft, FaAngleRight } from "react-icons/fa6";
import { useSelector } from 'react-redux'
import { validURLConvert } from '../utils/validUrlConvert'

const CategoryWiseProduct = ({ id, name }) => {
    const [data, setdata] = useState([])
    const [loading, setLoading] = useState(false)
    const containerRef = useRef()
    const subCategoryData = useSelector((state) => state.product.allsubCategory)
    const navigate = useNavigate()
    const fetchProductByCategory = async () => {
        try {
            setLoading(true)
            const response = await Axios({
                ...SummaryAPI.getproductByCategory,
                data: {
                    id: id
                }
            })
            const { data: responseData } = response
            if (responseData.success) {
                setdata(responseData.data)
            }

        } catch (error) {
            AxiosToastError(error)
        } finally {
            setLoading(false)
        }

    }
    useEffect(() => {
        fetchProductByCategory()
    }
        , [])


    const loadingcardNumber = new Array(5).fill(null)
    const handleScrollRight = () => {
        containerRef.current.scrollLeft += 200
    }
    const handleScrollLeft = () => {
        containerRef.current.scrollLeft -= 200
    }
//  console.log(subCategoryData,"subdattttta")

    const handleRedirectProductListPage = () => {
        const subcategory =  subCategoryData.find(sub => {
            const filterdata = sub.category.some(c => {
                return c._id == id
            })
            return filterdata ? true : null
        })
        const url = `/${validURLConvert(name)}-${id}/${ subcategory && validURLConvert(subcategory?.name)}-${subcategory &&subcategory?._id}`
        navigate(url)
    }
    
// console.log(redirectURL)

    return (

        <div>
            <div className='container mx-auto p-4 flex items-center justify-between gap-4'>
                <h3 className='font-semibold text-lg md:text-xl '>{name}</h3>
                {/* <Link to="" className='text-green-600 hover:text-green-400'>See All</Link> */}
                <div onClick={()=>handleRedirectProductListPage()} className='text-green-600 cursor-pointer hover:text-green-400'>See All</div>

            </div>
            <div className='relative flex items-center'>
                <div ref={containerRef} className='flex  scroll-smooth overflow-x-scroll scrollbar-none gap-4 md:gap-6 lg:gap-5 container mx-auto px-4 overflow-hidden '>
                    {
                        loading &&
                        loadingcardNumber.map((_, index) => {
                            return (
                                <CardLoading key={index + "catwisproductedisplay"} />
                            )

                        })
                    }
                    {
                        data.map((p, index) => {
                            return (
                                <CardProduct data={p} key={p._id + "catewiseproductdisplay" + index} />
                            )
                        })

                    }

                </div>
                <div className='w-full absolute lg:flex container mx-auto px-2 hidden justify-between  left-0 right-0'>
                    <button className='z-10 relative hover:bg-gray-100 bg-white shadow-lg p-2 rounded-full text-lg' >
                        <FaAngleLeft onClick={handleScrollLeft} />
                    </button>
                    <button className='z-10 relative hover:bg-gray-100 bg-white shadow-lg p-2 rounded-full text-lg'>
                        <FaAngleRight onClick={handleScrollRight} />
                    </button>
                </div>
            </div>


        </div>
    )
}

export default CategoryWiseProduct