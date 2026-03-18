import React from 'react'
import { NavLink } from 'react-router-dom'

const Siderbar = () => {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l transition-colors ${isActive ? 'bg-indigo-50 border-indigo-300 text-indigo-700 font-semibold' : 'hover:bg-gray-50'
    }`

  return (
    <div className='w-[18%] min-h-screen border-r-2'>
      <div className='flex flex-col gap-4 pt-6 pl-[20%] text-[15px]'>

        <NavLink className={linkClass} to="/add">
          <span className='text-lg'>➕</span>
          <p className='hidden md:block'>Add Items</p>
        </NavLink>

        <NavLink className={linkClass} to="/list">
          <span className='text-lg'>📦</span>
          <p className='hidden md:block'>List Items</p>
        </NavLink>

        <NavLink className={linkClass} to="/orders">
          <span className='text-lg'>🛒</span>
          <p className='hidden md:block'>Orders</p>
        </NavLink>

        <NavLink className={linkClass} to="/auctions">
          <span className='text-lg'>🔨</span>
          <p className='hidden md:block'>Auctions</p>
        </NavLink>

        <NavLink className={linkClass} to="/polls">
          <span className='text-lg'>🗳️</span>
          <p className='hidden md:block'>Polls</p>
        </NavLink>

        <NavLink className={linkClass} to="/community">
          <span className='text-lg'>🤝</span>
          <p className='hidden md:block'>Community</p>
        </NavLink>

        <NavLink className={linkClass} to="/recycling">
          <span className='text-lg'>♻️</span>
          <p className='hidden md:block'>Recycling</p>
        </NavLink>

        <NavLink className={linkClass} to="/analytics">
          <span className='text-lg'>📊</span>
          <p className='hidden md:block'>Analytics</p>
        </NavLink>

        <NavLink className={linkClass} to="/settings">
          <span className='text-lg'>⚙️</span>
          <p className='hidden md:block'>Settings</p>
        </NavLink>

      </div>
    </div>
  )
}

export default Siderbar