import React, { useEffect, useMemo, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import Contact from './pages/Contact'
import Cart from './pages/Cart'
import Login from './pages/Login'
import PlaceOrder from './pages/PlaceOrder'
import Orders from './pages/Orders'
import Collection from './pages/Collection'
import Home from './pages/Home'
import Product from './pages/Product'
import About from './pages/About'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import SearchBar from './components/SearchBar'
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Verify from './pages/Verify'
import RazorpayDummy from './pages/RazorpayDummy'
import Chatbot from './components/Chatbot'
import axios from 'axios'
import maintancesImage from './assets/maintances.png'
import Profile from './pages/Profile'
import Community from './pages/Community'
import Auctions from './pages/Auctions'
import AuctionDetail from './pages/AuctionDetail'
import SpinWheel from './pages/SpinWheel'
import EcoTracker from './pages/EcoTracker'

const App = () => {
  const [maintenance, setMaintenance] = useState(false)
  const [loadingMaint, setLoadingMaint] = useState(true)

  const backendBaseUrl = useMemo(() => {
    return import.meta.env.VITE_BACKEND_URL?.replace(/\/$/, '') || 'http://localhost:4000'
  }, [])

  useEffect(() => {
    const loadMaint = async () => {
      try {
        const res = await axios.get(backendBaseUrl + '/api/settings/maintenance')
        if (res?.data?.success) {
          setMaintenance(!!res.data.maintenance)
        }
      } catch (err) {
        console.error('maintenance check failed', err)
      } finally {
        setLoadingMaint(false)
      }
    }
    loadMaint()
  }, [backendBaseUrl])

  if (loadingMaint) {
    return (
      <div className='min-h-screen flex items-center justify-center text-gray-600'>Loading...</div>
    )
  }

  if (maintenance) {
    return (
      <div className='min-h-screen flex flex-col items-center justify-center text-center px-4 bg-black'>
        <ToastContainer />
        <div className='mb-6'>
          <img
            src={maintancesImage}
            alt='Site under maintenance'
            className='w-64 sm:w-80 md:w-96 lg:w-[500px] object-contain mx-auto'

          />
        </div>
        <h1 className='text-3xl font-semibold text-white mb-3'>We&apos;ll be back soon</h1>
        <p className='text-gray-300 max-w-md mb-2'>
          Our store is currently under maintenance while we improve your experience.
        </p>
        <p className='text-gray-500 text-sm'>Thank you for your patience.</p>
      </div>
    )
  }

  return (
    <div className='px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw]'>
      <ToastContainer />

      <Navbar />
      <SearchBar />
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/collection' element={<Collection />} />
        <Route path='/about' element={<About />} />
        <Route path='/contact' element={<Contact />} />
        <Route path='/community' element={<Community />} />
        <Route path='/auctions' element={<Auctions />} />
        <Route path='/auctions/:id' element={<AuctionDetail />} />
        <Route path='/spin' element={<SpinWheel />} />
        <Route path='/eco' element={<EcoTracker />} />
        <Route path='/product/:productId' element={<Product />} />
        <Route path='/cart' element={<Cart />} />
        <Route path='/login' element={<Login />} />
        <Route path='/place-order' element={<PlaceOrder />} />
        <Route path='/orders' element={<Orders />} />
        <Route path='/profile' element={<Profile />} />
        <Route path='/verify' element={<Verify />} />
        <Route path='/razorpay' element={<RazorpayDummy />} />
      </Routes>
      <Footer />
      <Chatbot />

    </div>
  )
}

export default App