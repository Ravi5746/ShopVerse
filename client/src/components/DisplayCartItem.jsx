import React from 'react'
import { IoClose } from 'react-icons/io5'
import { Link, useNavigate } from 'react-router-dom'
import { useGlobalContext } from '../provider/GlobalProvider'
import { DisplaypriceinRupees } from '../utils/DisplaypriceInRupees'
import { FaCaretRight } from 'react-icons/fa'
import { useSelector } from 'react-redux'
import AddTocartButton from './AddTocartButton'
import { pricewithDiscount } from '../utils/pricewithDiscount'
import imageEmptyCart from '../assets/empty_cart.png'
import toast from 'react-hot-toast'
const DisplayCartItem = ({ close }) => {
    const { notDiscountedTotalPrice, totalPrice, totalQty } = useGlobalContext()
    const TotalSaved = notDiscountedTotalPrice - totalPrice

    const cartItem = useSelector(state => state.cartItem.cart)
    const user=useSelector(state=>state.user)
    const navigate=useNavigate()

    const redirectToCheckOutPage=()=>{
        if(user?._id){
            navigate("/checkout")
            close()
            return
        }
        toast("please login")

    }
    return (
        <section className=' bg-neutral-900/70 fixed top-0 bottom-0 right-0 z-50 left-0'>
            <div className='font-normal bg-white w-full max-w-sm min-h-screen max-h-screen ml-auto'>
                <div className='flex items-center justify-between  gap-3 p-4  shadow-md'>
                    <h2 className='font-semibold'>Cart</h2>
                    <Link to={"/"} className='lg:hidden'>
                        <IoClose size={25} />
                    </Link>
                    <button onClick={close} className='hidden lg:block'>
                        <IoClose size={25} />
                    </button>
                </div>
                <div className='lg:min-h-[78vh] min-h-[75vh] max-h-[calc(100vh-150px)] p-2 flex flex-col gap-4 bg-blue-50'>
                    {/* display items */}
                    {
                        cartItem[0] ? (
                            <>
                                <div className='flex items-center p-2 bg-blue-100 text-blue-500 rounded-full px-4 py-2 justify-between'>
                                    <p>Your Total Savings</p>
                                    <p>{DisplaypriceinRupees(TotalSaved)}</p>
                                </div>
                                <div className='bg-white rounded-lg p-4 grid  overflow-auto gap-5 '>
                                    {
                                        cartItem[0] && (
                                            cartItem.map((item, index) => {
                                                return (
                                                    <div key={index + item._id + "cartproduct"} className='flex gap-4 w-full' >
                                                        <div className='w-16 h-16 min-h-16 min-w-16 bg-red-4-00 border outline-none border-gray-200 rounded '>
                                                            <img
                                                                src={item.productId?.image[0]}
                                                                alt='cartProduct'
                                                                className='object-scale-down  w-full h-full'
                                                            />
                                                        </div>
                                                        <div className='w-full max-w-sm text-xs'>
                                                            <p className='text-xs text-ellipsis line-clamp-2'>{item.productId.name}</p>
                                                            <p className='text-neutral-400'>{item?.productId?.unit}</p>
                                                            <p className='font-semibold'>{DisplaypriceinRupees(pricewithDiscount(item.productId.price, item.productId.discount))}</p>
                                                        </div>
                                                        <div>
                                                            <AddTocartButton data={item.productId} />
                                                        </div>

                                                    </div>
                                                )
                                            })
                                        )
                                    }


                                </div>
                                <div className='bg-white p-4'>
                                    <h3 className='font-semibold'>Bill Details</h3>
                                    <div className='flex gap-4 justify-between ml-1'>
                                        <p>Total Price</p>
                                        <p className='flex items-center gap-2'>
                                            <span className={` line-through  text-neutral-400 ${TotalSaved ? "block" : "hidden"}`}>
                                                {DisplaypriceinRupees(notDiscountedTotalPrice)}</span>
                                            <span>{DisplaypriceinRupees(totalPrice)}</span>

                                        </p>
                                    </div>
                                    <div className='flex gap-4 justify-between ml-1'>
                                        <p>Total quantity</p>
                                        <p>{totalQty} item</p>

                                    </div>
                                    <div className='flex gap-4 justify-between ml-1'>
                                        <p>Delivery  Charge</p>
                                        <p><span className='line-through text-neutral-400'>{DisplaypriceinRupees(25)}</span>Free</p>

                                    </div>
                                    <div className='font-semibold flex items-center justify-between gap-4'>
                                        < p >Grand Total</p>
                                        <p>{DisplaypriceinRupees(totalPrice)}</p>
                                    </div>
                                </div>
                            </>

                        ) : (
                            <div className='bg-white flex flex-col justify-center items-center'>
                                <img
                                    src={imageEmptyCart}
                                    className='w-full h-full object-scale-down'
                                />
                                <Link to={"/"} onClick={close} className='bg-green-600 px-4 py-2 text-white rounded'> Shop Now</Link>

                            </div>
                        )
                    }



                </div>
                {
                    cartItem[0] && (
                        <>
                            {/* pricing part */}
                            <div className='p-2'>
                                <div className='flex items-center gap-4 justify-between bg-green-700  text-neutral-100 p-2 py-4 px-4 font-bold text-base rounded static bottom-3'>
                                    <div>
                                        {DisplaypriceinRupees(totalPrice)}

                                    </div>
                                    
                                    <button  onClick={redirectToCheckOutPage} className='flex items-center   gap-1'>
                                        Proceed<span className='-mb-0.5'><FaCaretRight /></span>
                                    </button>
                                </div>
                            </div>
                        </>

                    )
                }



            </div>

        </section>
    )
}

export default DisplayCartItem