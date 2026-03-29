import React, { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import AxiosToastError from '../utils/AxiosToasterError'
import Axios from '../utils/Custom_Axios'
import SummaryAPI from '../comman/summaryAPI'
import { FaAngleRight, FaAngleLeft, FaStar } from "react-icons/fa";
import { DisplaypriceinRupees } from '../utils/DisplaypriceInRupees'
import Divider from '../components/Divider'
import image1 from '../assets/10_minute_delivery.avif'
import image2 from '../assets/Best_Prices_Offers.png'
import image3 from '../assets/cart_basket.png'
import { pricewithDiscount } from '../utils/pricewithDiscount'
import AddTocartButton from '../components/AddTocartButton'
import ReviewList from '../components/ReviewList'

const ProductDisplay = () => {
  const params = useParams()
  let productId = params?.product?.split("-").slice(-1)[0]
  const [data, setData] = useState({
    name: "",
    image: [],

  })
  const imageContainer = useRef()
  const [image, setImage] = useState(0)
  // console.log("data",data)
  const [loading, setLoading] = useState(false)
  const fetchProuctDetails = async () => {
    try {
      setLoading(true)
      const response = await Axios({
        ...SummaryAPI.getProductDetails,
        data: {
          productId: productId
        }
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
    fetchProuctDetails()
  }, [])
  const handleScrollLeft = () => {
    imageContainer.current.scrollLeft -= 100
  }
  const handleScrollRight = () => {
    imageContainer.current.scrollLeft += 100
  }
  return (
    <section className='container mx-auto p-4'>
      <div className='grid lg:grid-cols-2 bg-white'>
      {/* Left part */}
      <div className=''>
        {/* big image */}
        <div className='bg-white  lg:min-h-[65vh] lg:max-h-[65vh] min-h-56 max-h-56 h-full w-full '>
          <img
            src={data.image[image]}
            className='w-full h-full object-scale-down'
          />
        </div>
        {/* round point */}
        <div className='flex items-center justify-center gap-3 my-2' >
          {
            data.image.map((img, index) => {
              return (
                <div key={img + index + "point"} className={`lg:w-5 lg:h-5 w-4 h-4  rounded-full ${index === image ? "bg-slate-300" : "bg-slate-200"}`}>

                </div>
              )
            })
          }
        </div>
        {/* all images small */}
        <div className='grid relative'>
          <div ref={imageContainer} className='flex  relative z-10 gap-4 w-full overflow-x-auto scrollbar-none '>
            {
              data.image.map((img, index) => {
                return (
                  <div key={index + img} className='w-20 min-h-20 min-w-20  cursor-pointer h-20 shadow-md'>
                    <img
                      src={img}
                      alt='min-product'
                      onClick={() => setImage(index)}
                      className='w-full rounded h-full object-scale-down'
                    />
                  </div>
                )
              })
            }
          </div>
          <div className='w-full hidden lg:flex scroll-smooth  justify-between items-center lg:absolute h-full -ml-3.5'>
            <button onClick={handleScrollLeft} className='bg-white p-1 z-20 relative rounded-full shadow-lg'>
              <FaAngleLeft />

            </button>
            <button onClick={handleScrollRight} className='bg-white p-1  z-20 relative rounded-full shadow-lg'>
              <FaAngleRight />
            </button>
          </div>
        </div>
        <div className='my-4 hidden lg:grid gap-3 '>
          <div>
            <p className='font-semibold '>Description</p>
            <p className=' text-black font-light'>{data.description}</p>
          </div>
          <div>
            <p className='font-semibold '>unit</p>
            <p className=' text-black font-light'>{data.unit}</p>
          </div>
          {
            data.more_details && Object.keys(data?.more_details).map(
              (element, index) => {
                return (
                  <div key={index+"more-detail-data"}>
                    <p className='font-semibold '>{element}</p>
                    <p className=' text-black font-light'>{data?.more_details[element]}</p>
                  </div>
                )
              }
            )
          }


        </div>
      </div>
      {/* right part */}
      <div className='p-4 lg:pl-7 text-base lg:text-lg' >
        <p className='bg-green-300 w-fit rounded-full px-2'>10 Min</p>
        <h2 className='text-lg font-semibold lg:text-3xl'>{data.name}</h2>
        {data.ratings && data.ratings.count > 0 && (
          <div className='flex items-center gap-1 my-1'>
            <FaStar className='text-yellow-500' />
            <span className='font-semibold'>{data.ratings.average}</span>
            <span className='text-gray-500 text-sm'>({data.ratings.count} reviews)</span>
          </div>
        )}
        <p className=''>{data.unit}</p>
        <Divider />
        <div>
          <p className=''>Price</p>
          <div className='flex items-center gap-2'>
            <div className='border border-green-600 px-4 py-2 rounded bg-green-50 w-fit'>
              <p className='font-semibold text-lg lg:text-xl'>
                {
                  data.discount ? DisplaypriceinRupees(pricewithDiscount(data.price, data.discount)) : DisplaypriceinRupees(data.price)
                }
              </p>
            </div>
            {
              (data.discount) ? (
                <p className='line-through'>{DisplaypriceinRupees(data.price)}</p>
              ) : (<></>)
            }

            {
              data.discount > 0 && (
                <p className='font-bold text-green-600 lg:text-2xl'>{data.discount}%
                  <span className='text-base text-neutral-500'> Discount</span>
                </p>
              )
            }
          </div>
        </div>
        {
          data.stock === 0 ? (
            <p className='text-lg text-red-500 my-2'>Out Of Stock</p>
          ) : (
            <div className=' my-4  '>
            <AddTocartButton data={data}/>
            </div>

          )
        }

        <h2 className='font-semibold'>why Shop from shopVerse?</h2>
        <div>
          <div className='flex items-center gap-4 my-4'>
            <img
              src={image1}
              alt='superfast delivery'
              className='w-18 h-18'
            />
            <div className='text-sm '>
              <div className='font-semibold'>Superfast Delivery</div>
              <p>Get your order delivered to your doorstep at the earliest from dark stores near you.</p>
            </div>
          </div>
          <div className='flex items-center gap-4 my-4'>
            <img
              src={image2}
              alt='Best Prices & Offers'
              className='w-18 h-18'
            />
            <div className='text-sm '>
              <div className='font-semibold'>Best Prices & Offers
              </div>
              <p>Best price destination with offers directly from the manufacturers.</p>
            </div>
          </div>
          <div className='flex items-center gap-4 my-4'>
            <img
              src={image3}
              alt='Wide Assortment'
              className='w-17 h-17  rounded-full '
            />
            <div className='text-sm '>
              <div className='font-semibold'>Wide Assortment</div>
              <p>Choose from 5000+ products across food, personal care, household & other categories.</p>
            </div>
          </div>

        </div>
        {/* only for mobile version */}
        <div className='my-4 lg:hidden grid gap-3 '>
          <div>
            <p className='font-semibold '>Description</p>
            <p className=' text-black font-light'>{data.description}</p>
          </div>
          <div>
            <p className='font-semibold '>unit</p>
            <p className=' text-black font-light'>{data.unit}</p>
          </div>
          {
            data.more_details && Object.keys(data?.more_details).map(
              (element, index) => {
                return (
                  <div key={index+"more-detail-data"}>
                    <p className='font-semibold '>{element}</p>
                    <p className=' text-black font-light'>{data?.more_details[element]}</p>
                  </div>
                )
              }
            )
          }


        </div>

      </div>
      </div>

      {/* Reviews Section */}
      <ReviewList productId={productId} />
    </section>
  )
}

export default ProductDisplay