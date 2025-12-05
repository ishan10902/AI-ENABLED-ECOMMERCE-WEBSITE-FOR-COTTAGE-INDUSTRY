import React, { useContext, useEffect, useState } from 'react'
import Title from '../components/Title'
import CartTotal from '../components/CartTotal'
import stripe from '../assets/stripe_logo.png'
import razorpay from '../assets/razorpay_logo.png'
import { ShopContext } from '../context/ShopContext'
import { data } from 'react-router-dom'
import axios from "axios";
import { toast } from "react-toastify";


const PlaceOrder = () => {

  const [method, setMethod] = useState('cod');
  const { navigate, backendUrl, token, cartItems, setCartItems, getCartAmount, delivery_fee, products } = useContext(ShopContext);

  // Address Book state
  const [addresses, setAddresses] = useState([])
  const [loadingAddresses, setLoadingAddresses] = useState(false)

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipcode: '',
    country: '',
    phone: ''
  })

  // Fetch saved addresses for logged-in user
  useEffect(() => {
    const loadAddresses = async () => {
      if (!token) return
      setLoadingAddresses(true)
      try {
        const res = await axios.get(backendUrl + '/api/user/addresses', { headers: { token } })
        if (res?.data?.success) {
          setAddresses(Array.isArray(res.data.addresses) ? res.data.addresses : [])
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoadingAddresses(false)
      }
    }
    loadAddresses()
  }, [token, backendUrl])

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value

    setFormData(data => ({ ...data, [name]: value }))

  }

  const onSelectAddress = (addr) => {
    setFormData({
      firstName: addr.firstName || '',
      lastName: addr.lastName || '',
      email: addr.email || '',
      street: addr.street || '',
      city: addr.city || '',
      state: addr.state || '',
      zipcode: addr.zipcode || '',
      country: addr.country || '',
      phone: addr.phone || ''
    })
  }

  const onDeleteAddress = async (id) => {
    try {
      const res = await axios.delete(backendUrl + `/api/user/addresses/${id}`, { headers: { token } })
      if (res?.data?.success) {
        setAddresses(prev => prev.filter(a => String(a._id) !== String(id)))
        toast.success('Address deleted')
      } else {
        toast.error(res?.data?.message || 'Failed to delete address')
      }
    } catch (err) {
      console.error(err)
      toast.error(err.message)
    }
  }

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    try {
      let orderItems = []

      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            const itemInfo = structuredClone(products.find(product => product._id === items))
            if (itemInfo) {
              itemInfo.size = item
              itemInfo.quantity = cartItems[items][item]
              orderItems.push(itemInfo)

            }

          }
        }
      }



      let orderData = {
        address: formData,
        items: orderItems,
        amount: getCartAmount() + delivery_fee
      };

      switch (method) {
        case 'cod':
          const response = await axios.post(backendUrl + '/api/order/place', orderData, { headers: { token } });
          if (response.data.success) {
            setCartItems({});
            navigate('/orders');
          } else {
            toast.error(response.data.message);
          }
          break;


        case 'stripe':
          const responseStripe = await axios.post(backendUrl + '/api/order/stripe', orderData, { headers: { token } });
          if (responseStripe.data.success) {
            const { session_url } = responseStripe.data
            window.location.replace(session_url)


          } else {
            toast.error(responseStripe.data.message);
          }




          break;
        case 'razorpay':
          navigate('/razorpay', { state: { orderData } });
          break;
        default:
          break;
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    }
  };



  return (
    <form onSubmit={onSubmitHandler} className='flex flex-col lg:flex-row justify-between gap-8 pt-5 sm:pt-14 min-h-[80vh] border-t'>
      {/*left side  */}
      <div className='flex flex-col gap-4 w-full lg:max-w-[520px]'>
        <div className='text-xl sm:text-2xl my-3'>
          <Title text1={'DELIVERY'} text2={'INFORMATION'} />

        </div>
        {/* Address Book */}
        <div className='space-y-3'>
          <div className='text-sm text-gray-700 font-medium'>Saved Addresses</div>
          {loadingAddresses && (
            <div className='text-xs text-gray-500'>Loading addresses…</div>
          )}
          {!loadingAddresses && addresses.length === 0 && (
            <div className='text-xs text-gray-500'>No saved addresses found. You can add a new one below.</div>
          )}
          <div className='grid gap-3'>
            {addresses.map((addr) => (
              <div key={addr._id} className='border rounded-xl p-3 bg-white shadow-sm'>
                <div className='text-sm font-semibold text-gray-800'>
                  {(addr.firstName || '') + ' ' + (addr.lastName || '')}
                </div>
                <div className='text-xs text-gray-600'>
                  {(addr.email || '')}
                </div>
                <div className='text-xs text-gray-700 mt-1'>
                  {(addr.street || '')}
                </div>
                <div className='text-xs text-gray-700'>
                  {addr.city || ''}{addr.city ? ', ' : ''}{addr.state || ''} {addr.zipcode || ''}
                </div>
                <div className='text-xs text-gray-700'>
                  {addr.country || ''}
                </div>
                <div className='text-xs text-gray-700'>
                  {addr.phone || ''}
                </div>
                <div className='mt-3 flex gap-2'>
                  <button type='button' onClick={() => onSelectAddress(addr)} className='px-3 py-1.5 text-xs rounded bg-indigo-600 text-white hover:bg-indigo-700'>Select</button>
                  <button type='button' onClick={() => onDeleteAddress(addr._id)} className='px-3 py-1.5 text-xs rounded border border-red-200 text-red-600 hover:bg-red-50'>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className='flex gap-3'>
          <input required onChange={onChangeHandler} name='firstName' value={formData.firstName} className='border border-gray-300 rounded py-1.5 px-3 w-full' type="text" placeholder='First name' />
          <input required onChange={onChangeHandler} name='lastName' value={formData.lastName} className='border border-gray-300 rounded py-1.5 px-3 w-full' type="text" placeholder='Last name' />

        </div>
        <input required onChange={onChangeHandler} name='email' value={formData.email} className='border border-gray-300 rounded py-1.5 px-3 w-full' type="email" placeholder='Email address' />
        <input required onChange={onChangeHandler} name='street' value={formData.street} className='border border-gray-300 rounded py-1.5 px-3 w-full' type="text" placeholder='Street' />
        <div className='flex gap-3'>
          <input required onChange={onChangeHandler} name='city' value={formData.city} className='border border-gray-300 rounded py-1.5 px-3 w-full' type="text" placeholder='City' />
          <input required onChange={onChangeHandler} name='state' value={formData.state} className='border border-gray-300 rounded py-1.5 px-3 w-full' type="text" placeholder='State' />

        </div>
        <div className='flex gap-3'>
          <input required onChange={onChangeHandler} name='zipcode' value={formData.zipcode} className='border border-gray-300 rounded py-1.5 px-3 w-full' type="number" placeholder='Zipcode' />
          <input required onChange={onChangeHandler} name='country' value={formData.country} className='border border-gray-300 rounded py-1.5 px-3 w-full' type="text" placeholder='Country' />

        </div>
        <input required onChange={onChangeHandler} name='phone' value={formData.phone} className='border border-gray-300 rounded py-1.5 px-3 w-full' type="number" placeholder='Phone' />


      </div>
      {/*Right side */}
      <div className='mt-8'>
        <div className='mt-8 min-w-80'>
          <CartTotal />

        </div>
        <div className='mt-12'>
          <Title text1={'PAYMENT'} text2={'METHOD'} />
          {/*payment method selection */}
          <div className='flex gap-3 flex-col lg:flex-row'>
            <div onClick={() => setMethod('stripe')} className='flex items-center gap-3 border p-2 px-3 cursor-pointer'>
              <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'stripe' ? 'bg-green-400' : ''}`}></p>
              <img className='h-5 mx-4' src={stripe} alt="" />

            </div>
            <div onClick={() => setMethod('razorpay')} className='flex items-center gap-3 border p-2 px-3 cursor-pointer'>
              <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'razorpay' ? 'bg-green-400' : ''}`}></p>
              <img className='h-5 mx-4' src={razorpay} alt="" />

            </div>
            <div onClick={() => setMethod('cod')} className='flex items-center gap-3 border p-2 px-3 cursor-pointer'>
              <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'cod' ? 'bg-green-400' : ''}`}></p>
              <p className='text-gray-500 text-sm font-medium mx-4'>CASH ON DELIVERY</p>

            </div>

          </div>
          <div className='w-full text-end mt-8'>
            <button type='submit' className='bg-black text-white px-16 py-3 text-sm'>PLACE ORDER</button>

          </div>

        </div>
      </div>

    </form>
  )
}

export default PlaceOrder