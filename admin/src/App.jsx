import React, { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Siderbar from './components/Siderbar'
import { Routes, Route } from 'react-router-dom'
import Add from './pages/Add'
import List from './pages/List'
import Orders from './pages/Orders';
import Settings from './pages/Settings';
import Analytics from './pages/Analytics';
import Polls from './pages/Polls';
import CommunityList from './pages/CommunityList'
import CommunityForm from './pages/CommunityForm'
import Auctions from './pages/Auctions'
import Recycling from './pages/Recycling'
import Login from './components/Login'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';




export const backendUrl = import.meta.env.VITE_BACKEND_URL

export const currency = '₹'


const App = () => {

  const [token, setToken] = useState(localStorage.getItem('token') ? localStorage.getItem('token') : '');

  useEffect(() => {
    localStorage.setItem('token', token)

  }, [token])



  return (
    <div className='bg-gray-50 min-h-screen'>

      <ToastContainer />
      {token === ""
        ? <Login setToken={setToken} />
        : <>
          <Navbar setToken={setToken} />
          <hr />
          <div className='flex w-full'>
            <Siderbar />

            <div className='w-[70%] mx-auto ml-[max(5vw,25px)] my-8 text-gray-600 text-base'>
              <Routes>
                <Route path='/add' element={<Add token={token} />} />
                <Route path='/list' element={<List token={token} />} />
                <Route path='/orders' element={<Orders token={token} />} />
                <Route path='/analytics' element={<Analytics token={token} />} />
                <Route path='/polls' element={<Polls token={token} />} />
                <Route path='/community' element={<CommunityList token={token} />} />
                <Route path='/community/new' element={<CommunityForm token={token} />} />
                <Route path='/community/edit/:id' element={<CommunityForm token={token} />} />
                <Route path='/auctions' element={<Auctions token={token} />} />
                <Route path='/recycling' element={<Recycling token={token} />} />
                <Route path='/settings' element={<Settings token={token} />} />
              </Routes>


            </div>

          </div>


        </>
      }


    </div>
  )
}

export default App