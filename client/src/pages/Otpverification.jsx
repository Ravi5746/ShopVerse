import React, { useEffect, useRef, useState } from 'react'
import { FaRegEyeSlash } from "react-icons/fa6";
import { FaRegEye } from "react-icons/fa6";
import toast from 'react-hot-toast';
import Axios from '../utils/Custom_Axios'
import SummaryAPI from '../comman/summaryAPI';
import AxiosToastError from '../utils/AxiosToasterError';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Otpverification = () => {
    const navigate = useNavigate()

    const [data, setData] = useState(["", "", "", "", "", ""])
   const inputRef=useRef([])
   const location=useLocation()
    const validateValue = data.every(el => el)
    useEffect(()=>{
        if(!location?.state?.email){
            navigate("/forgot-password")

        }

    },[])
    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const response = await Axios({
                ...SummaryAPI.verify_otp,
                data: {
                    otp:data.join(""),
                    email:location.state?.email
                }
            })

            if (response.data.error) {
                toast.error(response.data.message)
            }
            if (response.data.success) {

                toast.success(response.data.message)
                navigate("/reset-password",{
                    state:{
                        data:response.data,
                        email:location.state?.email
                        
                    }
                })
                setData(
                    ["", "", "", "", "", ""]
                )
                
            }
        }
        catch (error) {
            AxiosToastError(error)
        }
    }


    return (
        <section className='container mx-auto  px-2 w-full'>
            <div className=' my-4 mx-auto w-full max-w-lg bg-white rounded p-7 '>
                <p className='font-semibold text-lg mb-2'>Enter OTP</p>
                <form onSubmit={handleSubmit} className='grid gap-1 mt-6'>
                    <div className='grid gap-1'>
                        <label htmlFor='otp'>Enter Your OTP:</label>

                    <div className='flex gap-1 w-full items-center justify-between mt-3'>
                        {
                            data.map((element, index) => (
                                <input
                                    id={'otp'+index}
                                    key={index}
                                    name='otp'
                                    type='text'
                                    ref={(ref)=>{
                                        inputRef.current[index]=ref
                                        return ref

                                    }}
                                    value={data[index]}
                                    onChange={(e)=>{
                                        const value=e.target.value
                                        const newData=[...data]
                                        newData[index]=value
                                        setData(newData)

                                        if(value && index<5){
                                            inputRef.current[index+1].focus()
                                        }
                                    }}
                                    className='bg-blue-50 w-full max-w-16 p-2 border text-center font-semibold rounded outline-none focus:border-yellow-500'
                                     maxLength={1}
                                />
                            ))
                        }

                    </div>
                    </div>



                    <button disabled={!validateValue} className={`${validateValue ? "bg-green-800 hover:bg-green-700" : "bg-gray-600"}  text-white py-2 rounded font-semibold my-3 tracking-wide `}>Verify OTP</button>
                </form>
                <p className=''>Alredy have account? <Link className='font-semibold text-green-800' to={"/login"}>Login</Link></p>

            </div>

        </section>
    )
}
export default Otpverification