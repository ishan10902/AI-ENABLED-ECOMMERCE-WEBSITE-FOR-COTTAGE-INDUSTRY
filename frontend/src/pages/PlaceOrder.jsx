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

  // Coupon state
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null) // { code, reward, discount, isFreeShipping }
  const [applyingCoupon, setApplyingCoupon] = useState(false)
  const [couponError, setCouponError] = useState(null) // { type: 'used'|'expired'|'invalid', message }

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

  const onApplyCoupon = async () => {
    if (!couponCode.trim()) return toast.error('Please enter a coupon code')
    if (!token) return toast.error('Please log in to apply a coupon')
    setCouponError(null)
    setApplyingCoupon(true)
    try {
      const res = await axios.post(backendUrl + '/api/spin/apply', { code: couponCode.trim() }, { headers: { token } })
      if (res?.data?.success) {
        setAppliedCoupon(res.data.coupon)
        setCouponError(null)
        toast.success(`Coupon applied! ${res.data.coupon.isFreeShipping ? 'Free Shipping' : res.data.coupon.discount + '% off'} 🎉`)
      } else {
        const type = res.data.alreadyUsed ? 'used' : res.data.expired ? 'expired' : 'invalid'
        setCouponError({ type, message: res.data.message || 'Invalid coupon code' })
        toast.error(res?.data?.message || 'Invalid coupon code')
      }
    } catch (err) {
      console.error(err)
      setCouponError({ type: 'invalid', message: err.message })
      toast.error(err.message)
    } finally {
      setApplyingCoupon(false)
    }
  }

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    try {
      if (token) {
        try {
          await axios.post(backendUrl + '/api/user/addresses', { address: formData }, { headers: { token } })
        } catch (e) {
          console.error('Save address error', e)
        }
      }

      // Compute discount
      const baseAmount = getCartAmount()
      const discountAmount = appliedCoupon
        ? (appliedCoupon.isFreeShipping ? 0 : Math.round(baseAmount * appliedCoupon.discount / 100))
        : 0
      const effectiveDelivery = (appliedCoupon?.isFreeShipping) ? 0 : delivery_fee
      const finalAmount = baseAmount - discountAmount + effectiveDelivery

      let orderItems = []

      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            const itemInfo = structuredClone(products.find(product => product._id === items))
            if (itemInfo) {
              const productMaskUrl = (typeof itemInfo?.customization?.maskUrl === 'string' ? itemInfo.customization.maskUrl : '').trim()
              // decode composite key: baseSize|c:red|p:floral|t:<b64>|i:<url or tag>
              const parts = String(item).split('|')
              const baseSize = parts[0]
              const meta = parts.slice(1)
              const metaMap = {}
              meta.forEach(m => {
                const idx = m.indexOf(':')
                if (idx > 0) {
                  const k = m.slice(0, idx)
                  const v = m.slice(idx + 1)
                  metaMap[k] = v
                }
              })
              let textDecoded
              if (metaMap['t']) {
                try {
                  textDecoded = decodeURIComponent(escape(atob(metaMap['t'])))
                } catch (e) {
                  textDecoded = undefined
                }
              }
              const textX = metaMap['tx'] !== undefined ? Number(metaMap['tx']) : undefined
              const textY = metaMap['ty'] !== undefined ? Number(metaMap['ty']) : undefined
              const textSize = metaMap['ts'] !== undefined ? Number(metaMap['ts']) : undefined
              let textColor
              if (metaMap['tc']) {
                try {
                  textColor = decodeURIComponent(metaMap['tc'])
                } catch (e) {
                  textColor = metaMap['tc']
                }
              }
              let fontStyle
              if (metaMap['tf']) {
                try {
                  fontStyle = decodeURIComponent(metaMap['tf'])
                } catch (e) {
                  fontStyle = metaMap['tf']
                }
              }
              let designUrl
              if (metaMap['d']) {
                try {
                  designUrl = decodeURIComponent(metaMap['d'])
                } catch (e) {
                  designUrl = metaMap['d']
                }
              }
              itemInfo.size = baseSize
              itemInfo.customization = {
                color: metaMap['c'],
                pattern: metaMap['p'],
                text: textDecoded,
                textX: Number.isFinite(textX) ? textX : undefined,
                textY: Number.isFinite(textY) ? textY : undefined,
                textSize: Number.isFinite(textSize) ? textSize : undefined,
                textColor,
                fontStyle,
                designUrl,
                imageUrl: metaMap['i'],
                maskUrl: productMaskUrl
              }
              itemInfo.quantity = cartItems[items][item]
              orderItems.push(itemInfo)
            }
          }
        }
      }



      let orderData = {
        address: formData,
        items: orderItems,
        amount: finalAmount
      };

      switch (method) {
        case 'cod':
          const response = await axios.post(backendUrl + '/api/order/place', orderData, { headers: { token } });
          if (response.data.success) {
            // Redeem coupon if applied
            if (appliedCoupon && token) {
              try { await axios.post(backendUrl + '/api/spin/redeem', { code: appliedCoupon.code }, { headers: { token } }) } catch (e) { /* non-blocking */ }
            }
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

        {/* Coupon Section */}
        <div className='mt-6 border rounded-xl p-4 bg-gradient-to-r from-purple-50 to-green-50'>
          <p className='text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2'>
            🎡♻️ <span>Have a Spin Wheel or Eco Coupon?</span>
          </p>
          {appliedCoupon ? (
            <div className='flex flex-col gap-2'>
              <div className='flex items-center justify-between bg-purple-600 text-white rounded-lg px-4 py-3'>
                <div>
                  <p className='font-bold text-sm'>{appliedCoupon.reward} Applied!</p>
                  <p className='text-xs opacity-80 font-mono tracking-widest mt-0.5'>{appliedCoupon.code}</p>
                </div>
                <button
                  type='button'
                  onClick={() => { setAppliedCoupon(null); setCouponCode(''); setCouponError(null) }}
                  className='text-white/70 hover:text-white text-xs underline'
                >Remove</button>
              </div>
              {/* Discount breakdown */}
              <div className='flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-4 py-2.5'>
                <div className='flex items-center gap-2 text-green-700'>
                  <span className='text-base'>🏷️</span>
                  <span className='text-sm font-semibold'>
                    {appliedCoupon.isFreeShipping ? 'Shipping Discount' : `${appliedCoupon.discount}% Discount`}
                  </span>
                </div>
                <span className='text-green-700 font-bold text-sm'>
                  {appliedCoupon.isFreeShipping
                    ? '- Free Shipping'
                    : `- ₹${Math.round(getCartAmount() * appliedCoupon.discount / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                </span>
              </div>
              {/* Final price after deduction */}
              <div className='flex items-center justify-between bg-purple-50 border border-purple-200 rounded-lg px-4 py-3'>
                <span className='text-sm font-semibold text-purple-800'>💰 You Pay</span>
                <div className='text-right'>
                  <span className='text-purple-800 font-extrabold text-base'>
                    ₹{(() => {
                      const base = getCartAmount()
                      const discount = appliedCoupon.isFreeShipping ? 0 : Math.round(base * appliedCoupon.discount / 100)
                      const shipping = appliedCoupon.isFreeShipping ? 0 : delivery_fee
                      return (base - discount + shipping).toLocaleString('en-IN', { minimumFractionDigits: 2 })
                    })()}
                  </span>
                  {!appliedCoupon.isFreeShipping && (
                    <p className='text-xs text-purple-500 mt-0.5'>incl. ₹{delivery_fee} shipping</p>
                  )}
                  {appliedCoupon.isFreeShipping && (
                    <p className='text-xs text-green-600 mt-0.5'>Free shipping applied ✓</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className='flex flex-col gap-2'>
              <div className='flex gap-2'>
                <input
                  type='text'
                  value={couponCode}
                  onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(null) }}
                  placeholder='Enter coupon code'
                  className={`border rounded-lg px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 font-mono ${couponError ? 'border-red-400 focus:ring-red-300' : 'border-purple-200 focus:ring-purple-400'}`}
                />
                <button
                  type='button'
                  onClick={onApplyCoupon}
                  disabled={applyingCoupon}
                  className='bg-purple-600 hover:bg-purple-700 text-white text-sm px-4 py-2 rounded-lg font-semibold disabled:opacity-60 whitespace-nowrap'
                >
                  {applyingCoupon ? '…' : 'Apply'}
                </button>
              </div>
              {/* Inline error message */}
              {couponError && (
                <div className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm ${couponError.type === 'used' ? 'bg-red-50 border border-red-200 text-red-700' : couponError.type === 'expired' ? 'bg-orange-50 border border-orange-200 text-orange-700' : 'bg-red-50 border border-red-200 text-red-600'}`}>
                  <span className='mt-0.5 shrink-0'>
                    {couponError.type === 'used' ? '🚫' : couponError.type === 'expired' ? '⏰' : '❌'}
                  </span>
                  <div>
                    <p className='font-semibold text-xs mb-0.5'>
                      {couponError.type === 'used' ? 'Coupon Already Used' : couponError.type === 'expired' ? 'Coupon Expired' : 'Invalid Coupon'}
                    </p>
                    <p className='text-xs leading-snug'>{couponError.message}</p>
                    {(couponError.type === 'used' || couponError.type === 'expired') && (
                      <div className='flex gap-3 mt-1'>
                        <a href='/spin' className='text-xs underline opacity-80 hover:opacity-100 block'>🎡 Spin again →</a>
                        <a href='/eco' className='text-xs underline opacity-80 hover:opacity-100 block'>♻️ Eco Tracker →</a>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className='mt-8'>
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