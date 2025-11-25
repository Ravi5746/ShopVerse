import React from 'react'
import SummaryAPI from '../comman/summaryAPI'
import { useState } from 'react'
import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import NoData from '../components/NoData'
const MyOrders = () => {

  const[data,setData]=useState([])
  const orders=useSelector(state=>state.orders.order)

   console.log(orders)
  return (

    <div >

      <div className=' bg-white shadow-md font-semiboldp-2 '>
        <h1> Order</h1>
      </div>
      {
        !orders[0] && (
          <NoData/>
        )
      }
      {
        orders.map((order,index)=>{
          return(
            <div className='rounded p-4 text-sm border shadow-sm ' key={order?.orderId+index+"order"}>
              <p > Order No: {order?.orderId}</p>
              <div className=' flex gap-2  '>
                <img
                 src={order.productid.image[0]}
                 className='h-14 w-14'
                />
                <p className='font-medium'>{order.productid.name}</p>
                </div>
                



              </div>
          )

        })
      }



    </div>
  )
}

export default MyOrders