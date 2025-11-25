import React, { useEffect, useState } from 'react';
import Search from './Search';
import { Link, redirect, useLocation, useNavigate } from 'react-router-dom';
import { FaUserCircle } from "react-icons/fa";
import useMobile from '../hooks/useMobile';
import { BsCart4 } from "react-icons/bs";
import { useSelector } from 'react-redux';
import { GoTriangleDown, GoTriangleUp } from "react-icons/go";
import UserMenu from './UserMenu';
import {DisplaypriceinRupees} from '../utils/DisplaypriceInRupees'
import { useGlobalContext } from '../provider/GlobalProvider';
import DisplayCartItem from './DisplayCartItem';


const Header = () => {
  const navigate = useNavigate()
  const [isMobile] = useMobile()
  const location = useLocation()
  const isSearchPage = location.pathname === "/search"
  const user = useSelector(state => state?.user)
  const cartItem = useSelector(state => state.cartItem.cart)
  // const [totalPrice,setTotalPrice]=useState(0);
  // const[totalQty,setTotalQty]=useState(0)  

  const {totalPrice,totalQty}=useGlobalContext()
    
    
  const[openCartsection,setOpenCartsection]=useState(false)
  const [openUsermenu, setOpenUserMenu] = useState(false)
  
  const handlecloseUserMenu = () => { setOpenUserMenu(false) }
  // console.log("user id",user)
  const handleMobileUser = () => {
    if (!user?._id) {
      navigate("/login")
      return
    }
    navigate("/user")
  }
  const redirectLogin = () => {
    navigate("/login")

  }
  
  
  //total items and total price
// useEffect(()=>{
//     const Qty=cartItem.reduce((prev,curr)=>{
//       return prev+curr.quantity
//     },0)
//     setTotalQty(Qty)
    
//     const tprice=cartItem.reduce((prev,curr)=>{
//       const discountedPrice=pricewithDiscount(curr?.productId?.price,curr?.productId?.discount)
//       console.log("sicountsdprice",discountedPrice)
//       return prev+((discountedPrice)*curr.quantity)
//     },0)
//  setTotalPrice(tprice)

//   },[cartItem])

  return (
    <header className=" top-0 z-50 lg:shadow-md lg:gap-5  lg:justify-center re=lative sticky  bg-white">
      {
        !(isSearchPage && isMobile) && (
          <div className="container mx-auto flex g items-center justify-between px-2  lg:h-20">


            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold text-gray-800">
                <span className="text-blue-600">Shop</span>Verse
              </h1>
            </Link>

            {/* Desktop Search */}
            <div className="hidden lg:block absolute left-1/2 transform -translate-x-1/2 w-1/2">
              <Search />
            </div>

            {/* Icons: Mobile User & Desktop Cart */}
            <div className="flex items-center space-x-4">
              {/* Mobile: User Icon */}
              <button className="lg:hidden text-neutral-700" onClick={handleMobileUser}>
                <FaUserCircle size={26} />
              </button>

              {/* Desktop: Cart */}
              <div className="hidden items-center gap-10 lg:flex">

                {
                  user?._id ? (
                    <div className='relative'>
                      <div onClick={() => setOpenUserMenu((prev) => !prev)} className='flex  select-none items-center gap-1 cursor-pointer'>
                        <p className='font-normal'> Account</p>
                        {
                          openUsermenu ? (
                            <GoTriangleUp size={25} />

                          ) : (
                            <GoTriangleDown size={25} />
                          )
                        }

                      </div>
                      {
                        openUsermenu && (
                          <div className='absolute right-0  top-12'>
                            <div className='bg-white lg:shadow-lg rounded p-4 min-w-52'>
                              <UserMenu close={handlecloseUserMenu} />
                            </div>

                          </div>
                        )

                      }

                    </div>
                  ) : (

                    <button onClick={redirectLogin} className='text-lg px-2 font-normal ' >Login</button>
                  )
                }
                <button onClick={()=>setOpenCartsection(true)} className='flex items-center gap-2 bg-green-700  hover:bg-green-800 px-3 py-2 rounded text-white'>
                  <div className='animate-bounce'>
                    {/* add to cart icon */}
                    <BsCart4 size={26} />
                  </div>
                  <div className='font-semibold text-xs'>
                    {
                      cartItem[0] && user?._id ? (
                        <div>
                          <p className=''>{totalQty} Items</p>
                          <p className=''>{DisplaypriceinRupees(totalPrice)}</p>

                        </div>
                      ) :
                        (
                          <p className='font-semibold'>My Cart</p>

                        )
                    }


                  </div>
                </button>
                {
                  openCartsection && (
                  <DisplayCartItem close={()=>setOpenCartsection(false)}/>
                  )
                }
              </div>
            </div>

          </div>
        )
      }
      {/* Top Section: Logo, Search (desktop), User/Cart */}

      <div className="container mx-auto w-fit p-2 lg:hidden">
        <Search />
      </div>
      {/* Mobile Search */}

    </header>
  );
};

export default Header;
