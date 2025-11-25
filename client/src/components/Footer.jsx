import React from 'react'
import { FaFacebook, FaLinkedin } from "react-icons/fa";
import { FiInstagram } from "react-icons/fi";


const Footer = () => {
    return (
        <footer className='border-t'>
            <div className='container mx-auto text-center flex p-4 lg:flex-row lg:justify-between flex-col gap-2'>
                <p>© all rights reserver 2025</p>
                <div className='flex items-center text-2xl gap-3 justify-center'>
                    <a href='' className='hover:text-blue-700 '><FaFacebook /></a>

                    <a href='' className='hover:text-red-600'><FiInstagram />
                    </a>
                    <a href='' className='hover:text-blue-700'><FaLinkedin />
                        </a>
                </div>
            </div>
        </footer>
    )
}

export default Footer