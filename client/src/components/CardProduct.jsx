import React, { useState } from 'react'
import { DisplaypriceinRupees } from '../utils/DisplaypriceInRupees'
import { Link } from 'react-router-dom'
import { validURLConvert } from '../utils/validUrlConvert'
import { pricewithDiscount } from '../utils/pricewithDiscount'
import AxiosToastError from '../utils/AxiosToasterError'
import Axios from'../utils/Custom_Axios'
import SummaryAPI from '../comman/summaryAPI'
import toast from 'react-hot-toast'
import { useGlobalContext } from '../provider/GlobalProvider'
import AddTocartButton from './AddTocartButton'
import { FaStar } from 'react-icons/fa'

const CardProduct = ({ data }) => {
    //     const nameSlug = data?.name ? validURLConvert(data.name) : "no-name";
    // const url = `/product/${nameSlug}-${data?._id || "unknown"}`;
       
    const url = `/product/${data ? validURLConvert(data?.name) : "nothing"}-${data?._id}`
    const {fetchCartItem}=useGlobalContext()


    return (
        <Link to={url} className='bg-white border shadow-md border-none lg:p-2  py-2 m-0.5  min-w-36 grid gap-1 lg:gap-3 m-ax-w-36 lg:max-w-52 rounded'>
            <div className='min-h-2s0 w-full max-h--24  lg:max-h-28 rounded'>
                <img
                    src={data.image[0]}
                    alt={data.name}
                    className='w-full h-full object-scale-down lg:scale-100 '
                />
            </div >
            <div className='flex items-center justify-between'>
                <div className=' text-green-600  bg-green-100 rounded ml-1 text-xs w-fit h-fit py-1 px-2 '>
                    10min


                </div>
                <div>
                    {
                        data.discount > 0 && (
                            <p className='text-green-700 bg-green-100 py-1 mr-1  px-2 w-fit text-xs rounded-full'>{data.discount}% Discount</p>

                        )
                    }
                </div>
            </div>
            <div className=' text-sm lg:text-base px-2 lg:px-0 font-normal text-ellipsis line-clamp-2 '>
                {data.name}
            </div>
            {data.ratings && data.ratings.count > 0 && (
                <div className='flex items-center gap-1 px-2 lg:px-0 text-sm'>
                    <FaStar className='text-yellow-500 w-3 h-3' />
                    <span className='font-semibold text-xs'>{data.ratings.average}</span>
                    <span className='text-gray-500 text-xs'>({data.ratings.count})</span>
                </div>
            )}
            <div className='w-fit px-2 lg:px-0 text-sm lg:text-base'>
                {data.unit}
            </div>
            <div>
                <div className='flex px-2 lg:px-0 text-sm lg:text-base items-center justify-between gap-2'>
                    <div className='flex items-center gap-1'>
                        <div className='font-semibold'>
                            {DisplaypriceinRupees(pricewithDiscount(data.price, data.discount))}
                        </div>

                    </div>
                    <div className=''>
                        {
                            data.stock == 0 ? (<p className='text-red-500 text-sm text-center'>Out Of Stock</p>) :
                                (
                               <AddTocartButton data={data} />
                                )
                        }

                    </div>
                </div>
            </div>
        </Link>)
}

export default CardProduct