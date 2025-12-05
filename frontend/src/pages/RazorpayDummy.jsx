import React, { useContext, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext'
import axios from 'axios'
import { toast } from 'react-toastify'

const banks = ['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak Mahindra']

const RazorpayDummy = () => {
  const location = useLocation()
  const { backendUrl, token, navigate, setCartItems } = useContext(ShopContext)

  const orderData = useMemo(() => location.state?.orderData, [location.state])

  const [tab, setTab] = useState('card')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [paidWith, setPaidWith] = useState({ method: '', identifier: '' })

  // Card fields
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [cardName, setCardName] = useState('')

  // UPI field
  const [upiId, setUpiId] = useState('')

  // Netbanking
  const [bank, setBank] = useState(banks[0])

  const maskCard = (num) => {
    const digits = (num || '').replace(/\s+/g, '')
    if (digits.length < 4) return '••••'
    return `•••• •••• •••• ${digits.slice(-4)}`
  }

  const validate = () => {
    if (tab === 'card') {
      if (!cardNumber || !expiry || !cvv || !cardName) return 'Please fill all card details'
      if (!/^\d{16}$/.test(cardNumber.replace(/\s+/g, ''))) return 'Invalid card number'
      if (!/^(0[1-9]|1[0-2])\/(\d{2})$/.test(expiry)) return 'Invalid expiry format (MM/YY)'
      if (!/^\d{3,4}$/.test(cvv)) return 'Invalid CVV'
      return null
    }
    if (tab === 'upi') {
      if (!upiId) return 'Please enter UPI ID'
      if (!/^[\w.-]+@[\w.-]+$/.test(upiId)) return 'Invalid UPI ID'
      return null
    }
    if (tab === 'netbanking') {
      if (!bank) return 'Please select a bank'
      return null
    }
    return 'Invalid method'
  }

  const handlePayNow = async () => {
    try {
      if (!token) {
        toast.error('Please login to continue')
        navigate('/login')
        return
      }
      if (!orderData) {
        toast.error('Missing order details')
        navigate('/cart')
        return
      }

      const error = validate()
      if (error) {
        toast.error(error)
        return
      }

      setLoading(true)
      await new Promise((res) => setTimeout(res, 2000))

      let method = 'Razorpay'
      let identifier = ''
      if (tab === 'card') {
        method = 'Card'
        identifier = maskCard(cardNumber)
      } else if (tab === 'upi') {
        method = 'UPI'
        identifier = upiId
      } else if (tab === 'netbanking') {
        method = 'Netbanking'
        identifier = bank
      }

      const response = await axios.post(
        backendUrl + '/api/order/razorpay',
        { ...orderData, paymentMethod: method },
        { headers: { token } }
      )

      if (response.data.success) {
        setPaidWith({ method, identifier })
        setCartItems({})
        setSuccess(true)
      } else {
        toast.error(response.data.message || 'Payment failed')
      }
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGoToOrders = () => navigate('/orders')
  const handleCancel = () => navigate('/cart')

  if (!orderData) {
    navigate('/cart')
    return null
  }

  const { amount, items, address } = orderData

  if (success) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-white px-4">
        <div className="w-full max-w-xl border rounded-2xl p-8 shadow-2xl bg-white text-center">
          <div className="mx-auto mb-6 h-20 w-20 rounded-full bg-green-100 flex items-center justify-center shadow-md">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold mb-2 text-gray-800">Payment Successful 🎉</h2>
          <p className="text-gray-600 mb-6">Your order has been placed successfully.</p>

          <div className="text-left border rounded-lg p-4 mb-6 bg-gradient-to-r from-green-50 to-green-100">
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">Amount</span>
              <span className="font-semibold text-green-700">₹{amount}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">Method</span>
              <span className="font-semibold">{paidWith.method}</span>
            </div>
            {paidWith.identifier && (
              <div className="flex justify-between">
                <span className="text-gray-600">Details</span>
                <span className="font-semibold">{paidWith.identifier}</span>
              </div>
            )}
          </div>

          <button
            onClick={handleGoToOrders}
            className="bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white px-8 py-3 rounded-lg font-medium transition shadow-lg"
          >
            Go to Orders
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-white px-4">
      <div className="w-full max-w-xl border rounded-2xl p-8 shadow-2xl bg-white">
        <h2 className="text-2xl font-bold mb-6 text-indigo-600">💳 Razorpay Dummy Payment</h2>

        {/* Order Summary */}
        <div className="space-y-2 mb-6 bg-gradient-to-r from-indigo-50 to-blue-50 p-4 rounded-lg shadow-sm">
          <div className="flex justify-between text-gray-700">
            <span>Items</span>
            <span>{items?.length || 0}</span>
          </div>
          <div className="flex justify-between text-gray-700">
            <span>Amount</span>
            <span className="font-semibold text-indigo-700">₹{amount}</span>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="mb-6 p-4 rounded-lg bg-gradient-to-r from-pink-50 to-red-50 border shadow-sm">
          <h3 className="font-semibold mb-2 text-red-700">Delivery Address</h3>
          <p className="text-sm text-gray-600">
            {address?.firstName} {address?.lastName}
          </p>
          <p className="text-sm text-gray-600">
            {address?.street}, {address?.city}, {address?.state} - {address?.zipcode}
          </p>
          <p className="text-sm text-gray-600">{address?.country}</p>
          <p className="text-sm text-gray-600">Phone: {address?.phone}</p>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-4">
          {['card', 'upi', 'netbanking'].map((method) => (
            <button
              key={method}
              className={`px-4 py-2 rounded-lg font-medium transition shadow-sm ${
                tab === method
                  ? 'bg-gradient-to-r from-indigo-500 to-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              onClick={() => setTab(method)}
            >
              {method === 'card' ? 'Card' : method === 'upi' ? 'UPI' : 'Netbanking'}
            </button>
          ))}
        </div>

        {/* Card Fields */}
        {tab === 'card' && (
          <div className="grid grid-cols-1 gap-4 mb-6">
            <input
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="Cardholder Name"
            />
            <input
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="Card Number (16 digits)"
              maxLength={19}
            />
            <div className="flex gap-4">
              <input
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                className="border rounded-lg px-4 py-2 w-1/2 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="MM/YY"
                maxLength={5}
              />
              <input
                value={cvv}
                onChange={(e) => setCvv(e.target.value)}
                className="border rounded-lg px-4 py-2 w-1/2 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="CVV"
                maxLength={4}
              />
            </div>
          </div>
        )}

        {/* UPI Field */}
        {tab === 'upi' && (
          <div className="mb-6">
            <input
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="border rounded-lg px-4 py-2 w-full focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="Enter UPI ID (e.g., name@bank)"
            />
          </div>
        )}

        {/* Netbanking */}
        {tab === 'netbanking' && (
          <div className="mb-6">
            <select
              value={bank}
              onChange={(e) => setBank(e.target.value)}
              className="border rounded-lg px-4 py-2 w-full focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {banks.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button
            onClick={handlePayNow}
            disabled={loading}
            className="bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white px-6 py-3 rounded-lg font-medium transition shadow-lg disabled:opacity-60"
          >
            {loading ? 'Processing...' : 'Pay Now'}
          </button>
          <button
            onClick={handleCancel}
            disabled={loading}
            className="border px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

export default RazorpayDummy
