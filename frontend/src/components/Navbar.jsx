import React, { useContext, useState } from 'react'
import logo from '../assets/logo.png'
import searchIcon from '../assets/search_icon.png'
import profileicon from '../assets/profile_icon.png'
import carticon from '../assets/cart_icon.png'
import menuicon from '../assets/menu_icon.png'
import dropdownicon from '../assets/dropdown_icon.png'

import { Link, NavLink } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext'

const Navbar = () => {

    const [visible, setVisible] = useState(false);
    const [exploreOpen, setExploreOpen] = useState(false);

    const { setShowSearch, getCartCount, navigate, token, setToken, setCartItems } = useContext(ShopContext);

    const logout = () => {
        navigate('/login')
        localStorage.removeItem('token')
        setToken('')
        setCartItems({})
    }

    return (
        <div className='relative z-50 flex items-center justify-between px-6 lg:px-16 py-5 font-medium'>

            {/* Logo */}
            <Link to='/'>
                <img src={logo} className='w-48 hover:scale-105 transition duration-300' alt="Logo" />
            </Link>

            {/* Desktop Menu */}
            <ul className='hidden sm:flex gap-10 text-[16px] font-semibold tracking-wide uppercase'>

                {[
                    { path: '/', name: 'Home' },
                    { path: '/collection', name: 'Collection' },
                    { path: '/about', name: 'About' },
                    { path: '/contact', name: 'Contact' },
                ].map((item, index) => (
                    <NavLink
                        key={index}
                        to={item.path}
                        className={({ isActive }) =>
                            `relative group transition duration-300 ${isActive ? 'text-amber-600' : 'text-gray-700'}`
                        }
                    >
                        <span className='hover:text-amber-600 transition duration-300'>
                            {item.name}
                        </span>
                        {/* Animated underline */}
                        <span className='absolute left-0 -bottom-2 w-0 h-[2px] bg-amber-600 transition-all duration-300 group-hover:w-full'></span>
                    </NavLink>
                ))}

                {/* Explore Dropdown */}
                <li className='relative group list-none'>
                    <button className='flex items-center gap-1.5 text-[16px] text-gray-700 hover:text-amber-600 transition duration-300 cursor-pointer'>
                        EXPLORE
                        <span className='inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100 group-hover:bg-amber-500 transition-all duration-300'>
                            <svg className='w-2.5 h-2.5 text-amber-500 group-hover:text-white transition-transform duration-300 group-hover:rotate-180' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={3} d='M19 9l-7 7-7-7' />
                            </svg>
                        </span>
                    </button>
                    {/* Animated underline */}
                    <span className='absolute left-0 -bottom-2 w-0 h-[2px] bg-amber-600 transition-all duration-300 group-hover:w-full'></span>

                    {/* Dropdown panel */}
                    <div className='absolute left-0 top-full pt-4 hidden group-hover:block z-50'>
                        <div className='bg-white shadow-xl rounded-xl border border-gray-100 py-2 w-48 flex flex-col'>
                            <NavLink
                                to='/community'
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-4 py-3 text-sm font-semibold hover:bg-blue-50 hover:text-blue-600 transition duration-200 ${isActive ? 'text-blue-600' : 'text-gray-700'}`
                                }
                            >
                                <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 group-hover:bg-blue-500 transition-all duration-200 text-base'>🌐</span>
                                Community
                            </NavLink>
                            <NavLink
                                to='/auctions'
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-4 py-3 text-sm font-semibold hover:bg-amber-50 hover:text-amber-600 transition duration-200 ${isActive ? 'text-amber-600' : 'text-gray-700'}`
                                }
                            >
                                <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-100 group-hover:bg-amber-500 transition-all duration-200 text-base'>🔨</span>
                                Auctions
                            </NavLink>
                            <NavLink
                                to='/spin'
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-4 py-3 text-sm font-semibold hover:bg-purple-50 hover:text-purple-600 transition duration-200 ${isActive ? 'text-purple-600' : 'text-gray-700'}`
                                }
                            >
                                <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 group-hover:bg-purple-500 transition-all duration-200 text-base'>🎡</span>
                                Spin & Win
                            </NavLink>
                            <NavLink
                                to='/eco'
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-4 py-3 text-sm font-semibold hover:bg-green-50 hover:text-green-700 transition duration-200 ${isActive ? 'text-green-700' : 'text-gray-700'}`
                                }
                            >
                                <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-green-100 transition-all duration-200 text-base'>♻️</span>
                                Eco Tracker
                            </NavLink>
                        </div>
                    </div>
                </li>

            </ul>

            {/* Right Section */}
            <div className='flex items-center gap-6'>

                {/* Search */}
                <img
                    onClick={() => setShowSearch(true)}
                    src={searchIcon}
                    className='w-5 cursor-pointer hover:scale-110 transition duration-200'
                    alt="Search Icon"
                />

                {/* Profile */}
                <div className='group relative'>
                    <img
                        onClick={() => token ? null : navigate('/login')}
                        className='w-5 cursor-pointer hover:scale-110 transition duration-200'
                        src={profileicon}
                        alt="Profile Icon"
                    />

                    {/* Dropdown */}
                    {token && (
                        <div className='group-hover:block hidden absolute right-0 pt-4 z-50'>
                            <div className='flex flex-col gap-1 w-48 py-3 px-3 bg-white shadow-xl rounded-xl text-gray-600 border border-gray-100'>
                                <p onClick={() => navigate('/profile')} className='flex items-center gap-3 px-2 py-2 cursor-pointer hover:bg-amber-50 hover:text-amber-600 rounded-lg transition'>
                                    <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-100 text-amber-500 text-sm flex-shrink-0'>
                                        <svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}>
                                            <path strokeLinecap='round' strokeLinejoin='round' d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' />
                                        </svg>
                                    </span>
                                    My Profile
                                </p>
                                <p onClick={() => navigate('/orders')} className='flex items-center gap-3 px-2 py-2 cursor-pointer hover:bg-blue-50 hover:text-blue-600 rounded-lg transition'>
                                    <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 text-blue-500 text-sm flex-shrink-0'>
                                        <svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}>
                                            <path strokeLinecap='round' strokeLinejoin='round' d='M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' />
                                        </svg>
                                    </span>
                                    Orders
                                </p>
                                <p onClick={() => navigate('/spin')} className='flex items-center gap-3 px-2 py-2 cursor-pointer hover:bg-purple-50 hover:text-purple-600 rounded-lg transition font-medium'>
                                    <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-purple-100 text-base flex-shrink-0'>🎡</span>
                                    Spin & Win
                                </p>
                                <p onClick={() => navigate('/eco')} className='flex items-center gap-3 px-2 py-2 cursor-pointer hover:bg-green-50 hover:text-green-700 rounded-lg transition font-medium'>
                                    <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-green-100 text-base flex-shrink-0'>♻️</span>
                                    Eco Tracker
                                </p>
                                <div className='border-t border-gray-100 my-1' />
                                <p onClick={logout} className='flex items-center gap-3 px-2 py-2 cursor-pointer hover:bg-red-50 hover:text-red-500 rounded-lg transition'>
                                    <span className='inline-flex items-center justify-center w-7 h-7 rounded-full bg-red-100 text-red-400 flex-shrink-0'>
                                        <svg xmlns='http://www.w3.org/2000/svg' className='w-4 h-4' fill='none' viewBox='0 0 24 24' stroke='currentColor' strokeWidth={2}>
                                            <path strokeLinecap='round' strokeLinejoin='round' d='M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1' />
                                        </svg>
                                    </span>
                                    Logout
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Cart */}
                <Link to='/cart' className='relative'>
                    <img src={carticon} className='w-5 min-w-5 hover:scale-110 transition duration-200' alt="Cart" />
                    {getCartCount() > 0 && (
                        <span className='absolute -top-2 -right-2 bg-amber-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full shadow'>
                            {getCartCount()}
                        </span>
                    )}
                </Link>

                {/* Mobile Menu Icon */}
                <img
                    onClick={() => setVisible(true)}
                    src={menuicon}
                    className='w-5 cursor-pointer sm:hidden hover:scale-110 transition duration-200'
                    alt="Menu"
                />
            </div>

            {/* Sidebar menu for small screen */}
            <div
                className={`absolute top-0 right-0 bottom-0 overflow-hidden bg-white transition-all ${visible ? 'w-full' : 'w-0'
                    }`}
            >
                <div className='flex flex-col text-gray-700'>

                    <div
                        onClick={() => setVisible(false)}
                        className='flex items-center gap-4 p-4 cursor-pointer border-b'
                    >
                        <img className='h-4 rotate-180' src={dropdownicon} alt="" />
                        <p className='font-semibold'>Back</p>
                    </div>

                    <NavLink onClick={() => setVisible(false)} className='py-3 pl-6 border-b hover:bg-amber-50 hover:text-amber-600 transition' to='/'>HOME</NavLink>
                    <NavLink onClick={() => setVisible(false)} className='py-3 pl-6 border-b hover:bg-amber-50 hover:text-amber-600 transition' to='/collection'>COLLECTION</NavLink>
                    <NavLink onClick={() => setVisible(false)} className='py-3 pl-6 border-b hover:bg-amber-50 hover:text-amber-600 transition' to='/about'>ABOUT</NavLink>
                    <NavLink onClick={() => setVisible(false)} className='py-3 pl-6 border-b hover:bg-amber-50 hover:text-amber-600 transition' to='/contact'>CONTACT</NavLink>

                    {/* Explore Accordion */}
                    <div className='border-b'>
                        <button
                            onClick={() => setExploreOpen(!exploreOpen)}
                            className='w-full flex items-center justify-between py-3 pl-6 pr-4 text-gray-700 hover:bg-amber-50 hover:text-amber-600 font-semibold uppercase text-[14px] tracking-wide transition'
                        >
                            <span>Explore</span>
                            <svg
                                className={`w-4 h-4 mr-1 transition-transform duration-300 ${exploreOpen ? 'rotate-180' : ''}`}
                                fill='none' stroke='currentColor' viewBox='0 0 24 24'
                            >
                                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2.5} d='M19 9l-7 7-7-7' />
                            </svg>
                        </button>
                        {exploreOpen && (
                            <div className='flex flex-col bg-gray-50'>
                                <NavLink onClick={() => { setVisible(false); setExploreOpen(false); }} className='py-2.5 pl-10 border-t hover:bg-amber-50 hover:text-amber-600 transition text-sm' to='/community'>🌐 Community</NavLink>
                                <NavLink onClick={() => { setVisible(false); setExploreOpen(false); }} className='py-2.5 pl-10 border-t hover:bg-amber-50 hover:text-amber-600 transition text-sm' to='/auctions'>🔨 Auctions</NavLink>
                                <NavLink onClick={() => { setVisible(false); setExploreOpen(false); }} className='py-2.5 pl-10 border-t hover:bg-purple-50 hover:text-purple-600 transition text-sm font-medium' to='/spin'>🎡 Spin & Win</NavLink>
                                <NavLink onClick={() => { setVisible(false); setExploreOpen(false); }} className='py-2.5 pl-10 border-t hover:bg-green-50 hover:text-green-700 transition text-sm font-medium' to='/eco'>♻️ Eco Tracker</NavLink>
                            </div>
                        )}
                    </div>

                </div>
            </div>

        </div>
    )
}


export default Navbar