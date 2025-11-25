import React from 'react'
import noDataImage from '../assets/no_data.png'

const NoData = () => {
  return (
    <div className='flex  flex-col items-center justify-center p-6 gap-0.5'>
    <img
    src={noDataImage}
    alt='no data'
    className='w-32 '
    />
    <p className='text-neutral-600'>No Data</p>
    </div>

  )
}

export default NoData