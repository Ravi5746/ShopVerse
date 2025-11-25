import React, { useState,useEffect } from 'react';
import { IoMdSearch } from "react-icons/io";
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { TypeAnimation } from 'react-type-animation';
import { FaArrowLeft } from "react-icons/fa6";
import useMobile from '../hooks/useMobile';

const Search = () => {
   const navigate=useNavigate()
    const redirecToSearchPage=()=>{
        navigate("/search")
}
const location=useLocation()
const[isSearchPage,setIsSearchPage]=useState(false)
useEffect(() => {
  const isSearch=location.pathname === "/search"
  setIsSearchPage(isSearch)

  }, [location])

const Ismobile=useMobile()
const handleonChange=(e)=>{
    const value=e.target.value
    const url=`/search?q=${value}`
    navigate(url)
}

return (
        <div className='w-full max-w-md border border-gray-300 container min-w-[280px] text-neutral-500 rounded-lg flex items-center h-12 overflow-hidden bg-neutral-100 group focus-within:border-amber-300'>
    {/* <div className={`w-full flex items-center h-12 rounded-lg bg-neutral-100 overflow-hidden text-neutral-500 border border-gray-300 group focus-within:border-amber-300
      ${isSearchPage && Ismobile ? '' : 'max-w-md'} 
      ${!Ismobile ? 'min-w-[300px] lg:min-w-[420px]' : ''}
    `}> */}
           
            {
                (Ismobile && isSearchPage) ?(
                    <Link to={'/'} className='p-3 h-10 m-1.5 justify-center flex items-center lg:h-12 group-focus-within:text-amber-300 bg-white rounded-full shadow-md'>
                <FaArrowLeft size={19}/>
            </Link>

                ):
                 <button className='p-3 h-10 justify-center flex items-center lg:h-12 group-focus-within:text-amber-200'>
                <IoMdSearch size={22} />                
            </button>


            }
            
            <div className='w-full h-full'>
                {!isSearchPage?(
                    //not in search page
                                <div onClick={redirecToSearchPage} className=" w-full  flex items-center h-full text-sm text-neutral-400">
                <TypeAnimation
                    sequence={[
                        'chair', 2000,
                        'sofa', 2000,
                        'desk lamp', 2000,
                        'bookshelf', 2000,
                        'gaming chair', 2000,
                        'mobile',2000,
                        'laptop',2000,
                        'shoes',2000
                    ]}
                    wrapper="span"
                    cursor={true}
                    repeat={Infinity}
                    style={{ display: 'inline-block' }}
                />
            </div>
                ):(
                    //when in search page
                    <div className='w-full h-full'>
                        <input
                        type='text'
                        onChange={handleonChange}
                        placeholder='seach for mobile,furniture,laptop'
                        autoFocus={true}
                        className='bg-transparent   outline-none h-full w-full'
                        />

                        </div>
                )}


            </div>

        </div>
    );
};

export default Search;
