import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { backendUrl, currency } from '../App';
import { toast } from 'react-toastify';
import { assets } from '../assets/assets';


const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);

  const fetchAllOrders = async () => {
    if (!token) {
      return null;

    }

    try {
      const response = await axios.post(backendUrl + '/api/order/list', {}, { headers: { token } })
      if (response.data.success) {
        setOrders(response.data.orders.reverse());
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong');
    }
  };

  const statusHandler = async (event, orderId) => {
    try {
      const response = await axios.post(backendUrl + '/api/order/status', { orderId, status: event.target.value }, { headers: { token } })
      if (response.data.success) {
        toast.success('Order status updated');
        await fetchAllOrders();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, [token]);

  return (
    <div>
      <h3>Order Page</h3>
      <div>
        {orders.map((order, index) => (
          <div
            key={index}
            className="grid grid-cols-1 sm:grid-cols-[0.5fr_2fr_1fr] lg:grid-cols-[0.5fr_2fr_1fr_1fr_1fr] gap-3 items-start border-2 border-gray-300 p-5 md:p-8 my-3 md:my-4 text-xs sm:text-sm text-gray-700"
          >
            <div className="relative w-16 h-16 rounded-md border overflow-hidden bg-white">
              <img
                className="absolute inset-0 w-full h-full object-contain"
                src={(order?.items?.[0]?.image?.[0]) || assets.parcel_icon}
                alt={order?.items?.[0]?.name || 'Product'}
              />
              {order?.items?.[0]?.customization?.color && (order?.items?.[0]?.customization?.maskUrl ? (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundColor: order.items[0].customization.color,
                    opacity: 0.85,
                    WebkitMaskImage: `url(${order.items[0].customization.maskUrl})`,
                    maskImage: `url(${order.items[0].customization.maskUrl})`,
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
                  className="absolute inset-0 mix-blend-multiply pointer-events-none"
                  style={{ backgroundColor: order.items[0].customization.color, opacity: 0.6 }}
                />
              ))}
              {order?.items?.[0]?.customization?.imageUrl && (() => {
                const thumbnailSize = 64
                const scale = typeof order.items[0].customization.imageScale === 'number' ? order.items[0].customization.imageScale : 1
                // Keep overlay small: base is 30% of thumbnail, max 40%
                const sizePx = Math.min((thumbnailSize * 0.3) * Math.max(scale, 1), thumbnailSize * 0.4)
                return (
                  <img
                    src={order.items[0].customization.imageUrl}
                    alt="Uploaded"
                    className="absolute pointer-events-none object-contain"
                    style={{
                      left: `${typeof order.items[0].customization.imageX === 'number' ? order.items[0].customization.imageX : 50}%`,
                      top: `${typeof order.items[0].customization.imageY === 'number' ? order.items[0].customization.imageY : 50}%`,
                      width: `${sizePx}px`,
                      height: `${sizePx}px`,
                      transform: `translate(-50%, -50%) rotate(${typeof order.items[0].customization.imageRotate === 'number' ? order.items[0].customization.imageRotate : 0}deg)`,
                      transformOrigin: 'center center',
                      opacity: 0.95
                    }}
                  />
                )
              })()}
              {order?.items?.[0]?.customization?.text && (
                <div
                  className={`absolute font-semibold text-center px-1 ${order.items[0].customization.fontStyle === 'serif' ? 'font-serif' : order.items[0].customization.fontStyle === 'mono' ? 'font-mono' : ''}`}
                  style={{
                    left: `${typeof order.items[0].customization.textX === 'number' ? order.items[0].customization.textX : 50}%`,
                    top: `${typeof order.items[0].customization.textY === 'number' ? order.items[0].customization.textY : 50}%`,
                    transform: 'translate(-50%, -50%)',
                    fontSize: `${typeof order.items[0].customization.textSize === 'number' ? order.items[0].customization.textSize : 14}px`,
                    color: order.items[0].customization.textColor || '#111827',
                    lineHeight: 1.1,
                    maxWidth: '90%'
                  }}
                >
                  {order.items[0].customization.text}
                </div>
              )}
              {order?.items?.[0]?.customization?.designUrl && (
                <img
                  src={order.items[0].customization.designUrl}
                  alt="Design"
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  style={{ opacity: 0.95 }}
                />
              )}
            </div>
            <div>
              <div>
                {order.items.map((item, idx) => (
                  <p className="py-0.5" key={idx}>
                    {item.name} x {item.quantity}{' '}
                    <span>({item.size})</span>
                    {item.customization && (item.customization.color || item.customization.pattern || item.customization.text || item.customization.imageUrl) && (
                      <span className="block text-[11px] text-gray-600 ml-1">
                        {item.customization.color && <span>Color: {item.customization.color} </span>}
                        {item.customization.pattern && <span>• Pattern: {item.customization.pattern} </span>}
                        {item.customization.text && <span>• Text: {item.customization.text} </span>}
                        {item.customization.imageUrl && (
                          <span>• Image: <a className='underline' href={item.customization.imageUrl} target='_blank' rel='noreferrer'>view</a></span>
                        )}
                      </span>
                    )}
                  </p>
                ))}
              </div>
              <p className="mt-3 mb-2 font-medium">
                {order.address.firstName + ' ' + order.address.lastName}
              </p>
              <div>
                <p>{order.address.street + ','}</p>
                <p>
                  {order.address.city + ', ' + order.address.state + ', ' + order.address.country + ', ' + order.address.zipcode}
                </p>
              </div>
              <p>{order.address.phone}</p>
            </div>
            <div>
              <p className="text-sm sm:text-[15px]">Items: {order.items.length}</p>
              <p className="mt-3">Method: {order.paymentMethod}</p>
              <p>Payment: {order.payment ? 'Done' : 'Pending'}</p>
              <p>Date: {new Date(order.date).toLocaleDateString()}</p>
            </div>
            <p className="text-sm sm:text-[15px]">
              {currency}
              {order.amount}
            </p>
            <select
              onChange={(event) => statusHandler(event, order._id)}
              value={order.status}
              className="p-2 font-semibold"
            >
              <option value="Order Placed">Order Placed</option>
              <option value="Packed">Packed</option>
              <option value="Shipped">Shipped</option>
              <option value="Out for Delivery">Out for Delivery</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;
