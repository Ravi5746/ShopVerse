import React from 'react'
import { FaCaretRight, FaCartShopping } from 'react-icons/fa6'
import { useGlobalContext } from '../provider/GlobalProvider'
import { DisplaypriceinRupees } from '../utils/DisplaypriceInRupees'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'


const CartMobile = () => {
    const { totalPrice, totalQty } = useGlobalContext()
    const cartitem=useSelector(state=>state.cartItem.cart)

    return (
        <>
        {
            cartitem[0] && (
                   <div className=' p-2 z-30 sticky bottom-4'>

            <div className='px-2 flex  items-center gap-3 lg:hidden justify-between py-1 bg-green-600 text-neutral-100 rounded '>
                <div className='flex items-center gap-2'>
                    <div className='p-2 bg-green-500 rounded w-fit'>
                        <FaCartShopping />
                    </div>  
                    <div className='text-xs font-normal '>
                        <p>{totalQty} items</p>
                        <p>{DisplaypriceinRupees(totalPrice)}</p>
                    </div>

                </div>
                <Link to={"/cart"} className=' flex items-center gap-1'>
                    <span className='text-sm font-normal'>View Cart</span>
                    <FaCaretRight />
                </Link>
            </div>
        </div>

            )
        }
        </>
     
    )
}

export default CartMobile