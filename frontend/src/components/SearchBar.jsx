import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import searchicon from '../assets/search_icon.png'
import crossicon from '../assets/cross_icon.png'
import { useLocation } from 'react-router-dom'

const SearchBar = () => {

    const { search, setSearch, showSearch, setShowSearch } = useContext(ShopContext)
    const [visible, setVisible] = useState(false)

    const location = useLocation()

    useEffect(() => {
        if (location.pathname.includes('collection')) {
            setVisible(true)
        } else {
            setVisible(false)
        }
    }, [location])

    return showSearch && visible ? (
        <div className="relative bg-[#faf6f0] border-t border-b border-gray-200 py-6">

            {/* Decorative Glow */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0 w-72 h-32 bg-amber-200 rounded-full blur-3xl opacity-20"></div>

            <div className="relative flex items-center justify-center px-4">

                {/* Search Box */}
                <div className="flex items-center w-full sm:w-1/2 bg-white rounded-full shadow-md px-6 py-3 border border-gray-200 focus-within:ring-2 focus-within:ring-amber-500 transition">

                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="flex-1 outline-none bg-transparent text-sm text-gray-700 placeholder-gray-400"
                        type="text"
                        placeholder="Search handcrafted items..."
                    />

                    <img
                        className="w-5 opacity-70"
                        src={searchicon}
                        alt=""
                    />
                </div>

                {/* Close Button */}
                <button
                    onClick={() => setShowSearch(false)}
                    className="ml-4 w-9 h-9 flex items-center justify-center rounded-full bg-white shadow-md hover:bg-red-500 hover:text-white transition duration-300"
                >
                    <img className="w-3" src={crossicon} alt="" />
                </button>

            </div>

        </div>
    ) : null
}

export default SearchBar