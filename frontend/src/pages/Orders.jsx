import React, { useContext, useEffect, useMemo, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title'
import axios from 'axios'
import { toast } from 'react-toastify'

const Orders = () => {
  const { backendUrl, token, currency } = useContext(ShopContext)
  const [orders, setOrders] = useState([])
  const statusSteps = useMemo(() => ['Order Placed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'], [])

  const getStatusStep = (status = '') => {
    const idx = statusSteps.findIndex(s => status.toLowerCase().includes(s.toLowerCase()))
    if (idx === -1) return status?.toLowerCase().includes('cancel') ? -1 : 0
    return idx
  }

  const loadOrders = async () => {
    try {
      if (!token) return
      // Keep using existing POST endpoint for compatibility
      const response = await axios.post(backendUrl + '/api/order/userorders', {}, { headers: { token } })
      if (response.data.success) {
        // Sort by createdAt/date desc
        const sorted = [...response.data.orders].sort((a, b) => (b.createdAt ? new Date(b.createdAt) : b.date) - (a.createdAt ? new Date(a.createdAt) : a.date))
        setOrders(sorted)
      }
    } catch (error) {
      console.error(error)
    }
  }

  const handleTrack = async (order) => {
    toast.info(`Tracking Order: ${order._id} • Status: ${order.status}`)
    await loadOrders()
  }

  useEffect(() => { loadOrders() }, [token])

  return (
    <div className='border-t pt-16'>
      <div className='text-2xl mb-6'>
        <Title text1={'MY'} text2={'ORDERS'} />
      </div>

      {orders.length === 0 && (
        <div className='border rounded-lg p-10 text-center text-gray-600'>
          <div className='mx-auto mb-3 h-14 w-14 rounded-full bg-gray-100 flex items-center justify-center'>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h18v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3zm2 0l2.5 4H20M8 21h8" />
            </svg>
          </div>
          <p className='font-medium'>No orders yet</p>
          <p className='text-sm'>When you place orders, they will appear here.</p>
        </div>
      )}

      <div className='grid gap-6'>
        {orders.map((order) => (
          <div key={order._id} className='border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow bg-white'>
            <div className='flex flex-col md:grid md:grid-cols-5 md:items-start gap-4 mb-5'>
              <div>
                <p className='text-sm text-gray-600'>Order ID</p>
                <p className='font-medium break-all'>{order._id}</p>
              </div>
              <div>
                <p className='text-sm text-gray-600'>Date</p>
                <p className='font-medium'>{new Date(order.createdAt || order.date).toLocaleString()}</p>
              </div>
              <div>
                <p className='text-sm text-gray-600'>Amount</p>
                <p className='font-medium'>{currency}{order.amount}</p>
              </div>
              <div>
                <p className='text-sm text-gray-600'>Payment</p>
                <div className='flex items-center gap-2'>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${(order.paymentStatus || (order.payment ? 'success' : 'pending')) === 'success' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                    {order.paymentStatus || (order.payment ? 'success' : 'pending')}
                  </span>
                  <span className='text-sm'>{order.paymentMethod}</span>
                </div>
              </div>
              <div className='flex items-center gap-2'>
                <span className={`inline-block w-2 h-2 rounded-full ${order.status?.toLowerCase().includes('cancel') ? 'bg-red-500' : 'bg-green-500'}`}></span>
                <span className='font-medium'>{order.status}</span>
              </div>
              <div>
                <button onClick={() => handleTrack(order)} className='border px-4 py-2 text-sm font-medium rounded-sm'>
                  Track Order
                </button>
              </div>
            </div>

            {/* Progress Stepper */}
            <div className='mb-5'>
              {order.status && !order.status.toLowerCase().includes('cancel') && (
                <div className='flex items-center justify-between'>
                  {statusSteps.map((label, idx) => {
                    const activeIdx = getStatusStep(order.status)
                    const reached = idx <= activeIdx
                    return (
                      <div key={label} className='flex-1 flex items-center'>
                        <div className={`flex flex-col items-center text-xs ${reached ? 'text-green-700' : 'text-gray-400'}`}>
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${reached ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-gray-300'}`}>{idx + 1}</div>
                          <span className='mt-1 hidden sm:block'>{label}</span>
                        </div>
                        {idx < statusSteps.length - 1 && (
                          <div className={`h-0.5 flex-1 mx-2 ${activeIdx >= idx + 1 ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
              {order.status?.toLowerCase().includes('cancel') && (
                <div className='px-3 py-2 bg-red-50 border border-red-100 rounded text-red-700 text-sm'>
                  This order was cancelled.
                </div>
              )}
            </div>

            <div className='divide-y'>
              {order.items.map((item, idx) => (
                <div key={idx} className='py-3 flex items-start gap-4'>
                  <div className='relative w-16 h-16 rounded border overflow-hidden flex-shrink-0 bg-white'>
                    <img className='absolute inset-0 w-full h-full object-contain' src={item.image[0]} alt={item.name} />
                    {item?.customization?.color && (item?.customization?.maskUrl ? (
                      <div
                        className='absolute inset-0 pointer-events-none'
                        style={{
                          backgroundColor: item.customization.color,
                          opacity: 0.85,
                          WebkitMaskImage: `url(${item.customization.maskUrl})`,
                          maskImage: `url(${item.customization.maskUrl})`,
                          WebkitMaskRepeat: 'no-repeat',
                          maskRepeat: 'no-repeat',
                          WebkitMaskPosition: 'center',
                          maskPosition: 'center',
                          WebkitMaskSize: 'contain',
                          maskSize: 'contain'
                        }}
                      />
                    ) : (
                      <div
                        className='absolute inset-0 mix-blend-multiply pointer-events-none'
                        style={{ backgroundColor: item.customization.color, opacity: 0.6 }}
                      />
                    ))}
                    {item?.customization?.imageUrl && (() => {
                      const thumbnailSize = 64
                      const scale = typeof item.customization.imageScale === 'number' ? item.customization.imageScale : 1
                      // Keep overlay small: base is 30% of thumbnail, max 40%
                      const sizePx = Math.min((thumbnailSize * 0.3) * Math.max(scale, 1), thumbnailSize * 0.4)
                      return (
                        <img
                          src={item.customization.imageUrl}
                          alt='Uploaded'
                          className='absolute pointer-events-none object-contain'
                          style={{
                            left: `${typeof item.customization.imageX === 'number' ? item.customization.imageX : 50}%`,
                            top: `${typeof item.customization.imageY === 'number' ? item.customization.imageY : 50}%`,
                            width: `${sizePx}px`,
                            height: `${sizePx}px`,
                            transform: `translate(-50%, -50%) rotate(${typeof item.customization.imageRotate === 'number' ? item.customization.imageRotate : 0}deg)`,
                            transformOrigin: 'center center',
                            opacity: 0.95
                          }}
                        />
                      )
                    })()}
                    {item?.customization?.text && (
                      <div
                        className={`absolute font-semibold text-center px-1 ${item.customization.fontStyle === 'serif' ? 'font-serif' : item.customization.fontStyle === 'mono' ? 'font-mono' : ''}`}
                        style={{
                          left: `${typeof item.customization.textX === 'number' ? item.customization.textX : 50}%`,
                          top: `${typeof item.customization.textY === 'number' ? item.customization.textY : 50}%`,
                          transform: 'translate(-50%, -50%)',
                          fontSize: `${typeof item.customization.textSize === 'number' ? item.customization.textSize : 14}px`,
                          color: item.customization.textColor || '#111827',
                          lineHeight: 1.1,
                          maxWidth: '90%'
                        }}
                      >
                        {item.customization.text}
                      </div>
                    )}
                    {item?.customization?.designUrl && (
                      <img
                        src={item.customization.designUrl}
                        alt='Design'
                        className='absolute inset-0 w-full h-full object-contain pointer-events-none'
                        style={{ opacity: 0.95 }}
                      />
                    )}
                  </div>
                  <div className='flex-1'>
                    <p className='font-medium'>{item.name}</p>
                    <div className='text-sm text-gray-700 flex gap-4 mt-1'>
                      <span>{currency}{item.price}</span>
                      <span>Qty: {item.quantity}</span>
                      <span>Size: {item.size}</span>
                    </div>
                    {item.customization && (item.customization.color || item.customization.pattern || item.customization.text || item.customization.imageUrl) && (
                      <div className='text-xs text-gray-600 space-y-0.5 mt-2'>
                        {item.customization.color && <div>Color: {item.customization.color}</div>}
                        {item.customization.pattern && <div>Pattern: {item.customization.pattern}</div>}
                        {item.customization.text && <div>Text: {item.customization.text}</div>}
                        {item.customization.imageUrl && <div>Image: <a className='underline' href={item.customization.imageUrl} target='_blank' rel='noreferrer'>view</a></div>}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Orders