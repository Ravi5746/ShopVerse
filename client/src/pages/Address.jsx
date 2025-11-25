
import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import AddAddress from '../components/AddAddress'
import { MdDelete, MdEdit } from "react-icons/md";
import EditAdressDetails from '../components/EditAdressDetails';
import { Form } from 'react-hook-form';
import Axios from '../utils/Custom_Axios';
import SummaryAPI from '../comman/summaryAPI';
import toast from 'react-hot-toast';
import { useGlobalContext } from '../provider/GlobalProvider';
import AxiosToastError from '../utils/AxiosToasterError';


const Address = () => {
    const addressList = useSelector(state => state.address?.adressList)
    const [openAdress, setOpenAdress] = useState(false)
    const [openEdit, setOpenEdit] = useState(false)
    const [editData, setEditData] = useState({})
    const { fetchAddress } = useGlobalContext()
    const handleDisableAdress = async (id) => {
        try {
            const response = await Axios({
                ...SummaryAPI.DisableAdress,
                data: {
                    _id: id
                }
            })
            const { data: responseData } = response
            if (responseData.success) {
                toast.success("Address removed")
                if (fetchAddress) {
                    fetchAddress()
                }

            }
        } catch (error) {
            AxiosToastError(error)
        }

    }

    return (
        <div className=''>
            <div className='bg-white flex justify-between items-center shadow-lg px-2 py-2'>
                <h2 className='font-semibold'>Address</h2>
                <button className='border border-amber-400 rounded-full font-semibold hover:bg-amber-400 hover:text-black text-amber-400 px-2 py-1' onClick={() => setOpenAdress(true)}>
                    Add Address

                </button>
            </div>
            <div className='bg-blue-50 p-3 grid gap-4'>
                {
                    addressList?.map((address, index) => {
                        return (
                            <div key={address?._id + "address"} className={`border rounded p-3 bg-white flex gap-2 ${!address .status && "hidden"} `}>

                                <div className='w-full'>
                                    <p>{address.address_line}</p>
                                    <p>{address.city}</p>
                                    <p>{address.state}</p>
                                    <p>{address.country} - {address.pincode}</p>
                                    <p>{address.mobile}</p>
                                </div>
                                <div className='grid gap-10 items-center'>
                                    <button
                                        onClick={() => {
                                            setOpenEdit(true)
                                            setEditData(address)
                                        }
                                        } className=' bg-green-400 p-1 rounded hover:text-white hover:bg-green-600'>
                                        <MdEdit size={20} /></button>
                                    <button 
                                     onClick={()=>handleDisableAdress(address._id)}
                                    className='bg-red-400 p-1 rounded hover:text-white hover:bg-red-600'>
                                        <MdDelete size={20} /></button>
                                </div>
                            </div>
                        )
                    })
                }

            </div>
            {
                openAdress && (
                    <AddAddress close={() => setOpenAdress(false)} />
                )
            }
            {
                openEdit && (
                    <EditAdressDetails close={() => setOpenEdit(false)} data={editData} />
                )
            }
        </div>

    )
}

export default Address