import React, { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import AxiosToastError from '../utils/AxiosToasterError'
import Axios from '../utils/Custom_Axios'
import SummaryAPI from '../comman/summaryAPI'
import Loading from '../components/Loading'
import CardProduct from '../components/CardProduct'
import { useSelector } from 'react-redux'
import { validURLConvert } from '../utils/validUrlConvert'
const ProductList = () => {
  const params = useParams()
  const [data, setData] = useState([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [totalPage, setTotalPage] = useState(1)

  const AllSubCategory = useSelector((state) => state.product.allsubCategory)
  const [DisplaySubCategory, setDisplaySubCategory] = useState([])

  const subName = params.subcategory?.split("-").slice(0, -1)?.join().replace("-", " ")
  const categoryId = params.category.split("-").slice(-1)[0]
  const subCategoryId = params.subcategory?.split("-").slice(-1)[0]
  // console.log("cateid",categoryId ,  "   ",subCategoryId)
  const fetchProductData = async () => {

    try {
      setLoading(true)
      const response = await Axios({
        ...SummaryAPI.getProductBycategoryAndSubCategory,
        data: {
          categoryId: categoryId,
          subCategoryId: subCategoryId,
          page: page,
          limit: 10
        }
      })
      const { data: responseData } = response
      // console.log("resoponese data",response)
      if (responseData.success) {
        if (responseData.page == 1) {
          setData(responseData.data)
        } else {
          setData([...data, ...responseData.data])
        }
      }

    } catch (error) {
      AxiosToastError
    } finally {
      setLoading(false)
    }

  }

  useEffect(() => {
    fetchProductData()
  }, [params])
  useEffect(() => {
    const sub = AllSubCategory.filter(sub => {
      const filterData = sub.category.some(cat => {
        return cat._id == categoryId
      })
      return filterData ? filterData : false
    })
    setDisplaySubCategory(sub)
    //  console.log('sss',sub)
  }, [params, AllSubCategory])
  return (

    <section className='sticky top-24 lg:top-20'>
      <div className='container  bg-b-lue-100 sticky mx-auto grid grid-cols-[90px_1fr] md:grid-cols-[200px_1fr] lg:grid-cols-[250px_1fr]  '>
        {/* sidebar sub category */}
        <div className='h-full  bg-white  py-3 min-h-[79vh]  max-h-[79vh] overflow-y-scroll custom-scrollbar   grid gap-1  shadow-md'>
          {
            DisplaySubCategory.map((s, index) => {
              const link=`/${validURLConvert(s.category[0].name)}-${s?.category[0]._id}/${validURLConvert(s?.name)}-${s._id}`
              return (
                <Link to={link} className={`w-full p-2 lg:flex items-center lg:w-full lg:gap-4 lg:h-16 box-border border-b border-slate-700
                  hover:bg-green-200 cursor-pointer
                  ${subCategoryId == s._id ? 'border-r-4 border-r-green-600 rounded shadow-md' : "shadow"}
                `}>
                  <div className='w-fit max-w-28 mx-auto lg:mx-0 bg-white rounded   box-border'>
                    <img
                      src={s.image}
                      alt={s.name}
                      className='w-14 lg:w-12 lg:h-14 h-full object-scale-down '
                    />
                  </div>
                  <p className='text-xs lg:text-left lg:font-normal text-center -mt-6 lg:mt-0'>{s.name}</p>
                </Link>
              )
            })
          }
        </div>



        {/* product */}
        <div className=' '>
          <div className='bg-white shadow-md p-4 z-10'>
            <h3 className='font-semibold'>{subName}</h3>

          </div>

          <div>
            <div className='min-h-[70vh] max-h-[70vh] overflow-y-auto'>
            <div className='bg-whoite  grid grid-cols-1 lg:grid-cols-4 p-4 gap-4'>
              {
                data.map((p, index) => {
                  return (
                    <CardProduct data={p} key={p?._id + "productsucates" + index} />
                  )
                })
              }
            </div>
            {
              loading && (
                <Loading />
              )
            }
          </div>
          </div>
        </div>


      </div>
    </section>
  )
}

export default ProductList