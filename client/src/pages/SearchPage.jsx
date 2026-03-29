import React, { useEffect, useState } from 'react'
import CardProduct from '../components/CardProduct'
import CardLoading from '../components/CardLoading'
import AxiosToastError from '../utils/AxiosToasterError'
import Axios from '../utils/Custom_Axios'
import SummaryAPI from '../comman/summaryAPI'
import InfiniteScroll from 'react-infinite-scroll-component';
import { useLocation } from 'react-router-dom'
import nodataImage from '../assets/no_data.png'
const SearchPage = () => {
  const [data, setData] = useState([])
  const [loading, setloading] = useState(false)
  const [totalpage, setTotalpage] = useState(1)
  const [page, setPage] = useState(1)
  const params = useLocation()
  const searchText = params.search.slice(3)
  const loadingCardArray = new Array(10).fill(null)
  const fetchData = async () => {
    try {
      setloading(true)
      const response = await Axios({
        ...SummaryAPI.searchProduct,
        data: {
          search: searchText,
          page: page
        }
      })
      const { data: responseData } = response
      if (responseData.success) {
        if (responseData.page == 1) {
          setData(responseData.data)
        }
        else {
          setData((prev) => {
            return [
              ...prev,
              ...responseData.data
            ]

          })
        }
        setTotalpage(responseData.totalPage)

        console.log("resss", responseData)
      }
    } catch (error) {
      AxiosToastError(error)
    }
    finally {
      setloading(false)
    }
  }
  useEffect(() => {
    fetchData()
  }, [page, searchText])
  const handleFetchMore = () => {
    if (totalpage > page && !loading) {
      console.log("pageee", page)
      setPage(prev => prev + 1)
    }
  }
  return (
    <section>
      <div className='container mx-auto p-4'>
        <p className='font-semibold'>Search Results:{data.length}</p>
        <InfiniteScroll
          dataLength={data.length}
          next={handleFetchMore}
          hasMore={page < totalpage}
          loader={null}
        >
          <div className='bg-white py-4 grid grid-cols-1 lg:grid-cols-5 md:grid-cols-3 gap-4'>

            {
              data.map((p, index) => {
                return (
                  <CardProduct data={p} key={index + p?._id + "searcproduct"} />
                )
              })
            }




            {/* loading data */}
            {
              loading && (
                loadingCardArray.map((_, index) => {
                  return (
                    <CardLoading key={index + "laodserchpage"} />
                  )
                }

                ))
            }

          </div>
        </InfiniteScroll>
        {
          //no data
          !data[0] && !loading && (
            <div className='flex flex-col bg-white justify-center items-center '>
              <img
                src={nodataImage}
                alt='no_data'
                className='w-full h-full max-w-xs max-h-xs'
              />
              <p className='font-semibold my-2'>No Data Found</p>

            </div>
          )
        }
      </div>
    </section>
  )
}

export default SearchPage