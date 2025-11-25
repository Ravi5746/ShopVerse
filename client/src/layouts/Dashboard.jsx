import React from 'react'
import UserMenu from '../components/UserMenu'
import { Outlet, useSearchParams } from 'react-router-dom'

const Dashboard = () => {
  const user=useSearchParams
  return (
    <section className='bg-white'>
        <div className='container mx-auto p-3  grid lg:grid-cols-[250px_1fr] '>
             {/* left part for menu */}
             <div className='py-4 sticky ma-x-h-[calc(100vh-120px)] top-24 overflow-auto hidden lg:block border-r-slate-300 border-r'>
               <UserMenu/>
             </div>

             {/* right part for content */}
             <div className='bg-white min-h-[75vh]'>
                <Outlet/>
             </div>
             
           
        </div>
    </section>
  )
}

export default Dashboard