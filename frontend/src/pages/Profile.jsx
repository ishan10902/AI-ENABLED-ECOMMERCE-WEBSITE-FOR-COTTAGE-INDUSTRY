import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { User, Mail, MapPin, Home, Package, Heart, LogOut, Gift, Zap } from 'lucide-react'

const Profile = () => {
  const { backendUrl, token, navigate, setToken, setCartItems } = useContext(ShopContext)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [addrForm, setAddrForm] = useState({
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
  const [savingAddr, setSavingAddr] = useState(false)

  const handleOrders = () => {
    navigate('/orders')
  }

  const handleLogout = () => {
    navigate('/login')
    localStorage.removeItem('token')
    setToken('')
    setCartItems({})
    toast.info('Logged out')
  }

  useEffect(() => {
    const load = async () => {
      if (!token) {
        navigate('/login')
        return
      }
      try {
        setLoading(true)
        const res = await axios.get(backendUrl + '/api/user/me', { headers: { token } })
        if (res?.data?.success) {
          setUser(res.data.user)
        } else {
          toast.error(res?.data?.message || 'Failed to load profile')
        }
      } catch (err) {
        console.error(err)
        toast.error(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [backendUrl, token, navigate])

  if (loading) return <div className="py-10 text-center text-gray-600 animate-pulse">Loading profile…</div>
  if (!user) return <div className="py-10 text-center text-gray-600">No profile data.</div>

  const addresses = Array.isArray(user.addresses) ? user.addresses : []

  const onAddrChange = (e) => {
    const { name, value } = e.target
    setAddrForm(prev => ({ ...prev, [name]: value }))
  }

  const onSaveAddress = async (e) => {
    e.preventDefault()
    if (!token) return
    try {
      setSavingAddr(true)
      const res = await axios.post(backendUrl + '/api/user/addresses', { address: addrForm }, { headers: { token } })
      if (res?.data?.success) {
        const nextAddresses = Array.isArray(res.data.addresses) ? res.data.addresses : []
        setUser(u => ({ ...u, addresses: nextAddresses }))
        if (res.data.added) {
          toast.success('Address saved ✅')
          setAddrForm({ firstName: '', lastName: '', email: '', street: '', city: '', state: '', zipcode: '', country: '', phone: '' })
        } else {
          toast.info('This address is already saved')
        }
      } else {
        toast.error(res?.data?.message || 'Failed to save address')
      }
    } catch (err) {
      console.error(err)
      toast.error(err?.response?.data?.message || err.message)
    } finally {
      setSavingAddr(false)
    }
  }

  const onDeleteAddress = async (id) => {
    if (!token || !id) return
    try {
      const res = await axios.delete(backendUrl + `/api/user/addresses/${id}`, { headers: { token } })
      if (res?.data?.success) {
        setUser(u => ({
          ...u,
          addresses: (Array.isArray(u?.addresses) ? u.addresses : []).filter(a => String(a._id) !== String(id))
        }))
        toast.success('Address deleted')
      } else {
        toast.error(res?.data?.message || 'Failed to delete address')
      }
    } catch (err) {
      console.error(err)
      toast.error(err?.response?.data?.message || err.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-xl border-r hidden md:flex flex-col justify-between">
        <div>
          <div className="p-6 text-center border-b">
            <h1 className="text-xl font-bold text-indigo-600">My Account</h1>
          </div>
          <nav className="p-6 space-y-4">
            <button className="flex items-center gap-3 text-gray-700 hover:text-indigo-600 font-medium">
              <User className="w-5 h-5" /> Profile
            </button>
            <button onClick={handleOrders} className="flex items-center gap-3 text-gray-700 hover:text-indigo-600 font-medium">
              <Package className="w-5 h-5" /> Orders
            </button>
            <button onClick={() => navigate('/spin')} className="flex items-center gap-3 text-indigo-600 hover:text-purple-700 font-medium">
              <Zap className="w-5 h-5" /> Spin the Wheel
            </button>
          </nav>
        </div>
        <div className="p-6 border-t">
          <button onClick={handleLogout} className="flex items-center gap-3 text-red-500 hover:text-red-600 font-medium">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10">
        {/* Banner */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-8 text-white shadow-lg mb-10 relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
            <img
              src={`https://ui-avatars.com/api/?name=${user.name}&background=random`}
              alt="avatar"
              className="w-28 h-28 rounded-full border-4 border-white shadow-lg"
            />
            <div>
              <h1 className="text-3xl font-bold">{user.name}</h1>
              <p className="text-sm opacity-90 flex items-center gap-2">
                <Mail className="w-4 h-4" /> {user.email}
              </p>
            </div>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid gap-8 md:grid-cols-2">
          {/* Account Info */}
          <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-6 shadow-lg hover:shadow-xl transition">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-indigo-600" /> Account Information
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-gray-500 w-16">Name:</span>
                <span className="font-medium text-gray-900">{user.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-indigo-600" />
                <span className="font-medium text-gray-900">{user.email}</span>
              </div>
            </div>
          </div>

          {/* Addresses */}
          <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-6 shadow-lg hover:shadow-xl transition">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-indigo-600" /> Saved Addresses
            </h2>

            <form onSubmit={onSaveAddress} className="mb-5 grid gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input name="firstName" value={addrForm.firstName} onChange={onAddrChange} className="border rounded-lg px-3 py-2 text-sm" placeholder="First name" required />
                <input name="lastName" value={addrForm.lastName} onChange={onAddrChange} className="border rounded-lg px-3 py-2 text-sm" placeholder="Last name" required />
              </div>
              <input name="email" value={addrForm.email} onChange={onAddrChange} className="border rounded-lg px-3 py-2 text-sm" placeholder="Email" type="email" required />
              <input name="street" value={addrForm.street} onChange={onAddrChange} className="border rounded-lg px-3 py-2 text-sm" placeholder="Street" required />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input name="city" value={addrForm.city} onChange={onAddrChange} className="border rounded-lg px-3 py-2 text-sm" placeholder="City" required />
                <input name="state" value={addrForm.state} onChange={onAddrChange} className="border rounded-lg px-3 py-2 text-sm" placeholder="State" required />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input name="zipcode" value={addrForm.zipcode} onChange={onAddrChange} className="border rounded-lg px-3 py-2 text-sm" placeholder="Zipcode" required />
                <input name="country" value={addrForm.country} onChange={onAddrChange} className="border rounded-lg px-3 py-2 text-sm" placeholder="Country" required />
              </div>
              <input name="phone" value={addrForm.phone} onChange={onAddrChange} className="border rounded-lg px-3 py-2 text-sm" placeholder="Phone" required />
              <div className="flex justify-end">
                <button type="submit" disabled={savingAddr} className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium disabled:opacity-60">
                  {savingAddr ? 'Saving…' : 'Save Address'}
                </button>
              </div>
            </form>

            {addresses.length === 0 ? (
              <div className="text-sm text-gray-500 italic">No saved addresses found.</div>
            ) : (
              <div className="grid gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr._id || JSON.stringify(addr)}
                    className="border rounded-xl p-4 bg-gradient-to-r from-gray-50 to-indigo-50 hover:from-indigo-100 hover:to-purple-100 transition"
                  >
                    <div className="flex items-center gap-2 font-semibold text-gray-800 mb-1">
                      <Home className="w-4 h-4 text-indigo-600" />
                      {(addr.firstName || '') + ' ' + (addr.lastName || '')}
                    </div>
                    <div className="text-xs text-gray-600">{addr.email || ''}</div>
                    <div className="text-sm text-gray-600">
                      {addr.street}, {addr.city}, {addr.state} {addr.zipcode}, {addr.country}
                    </div>
                    <div className="text-sm text-gray-600"> {addr.phone}</div>
                    {addr._id && (
                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() => onDeleteAddress(addr._id)}
                          className="px-3 py-1.5 text-xs rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Spin the Wheel CTA */}
        <div
          onClick={() => navigate('/spin')}
          style={{ cursor: 'pointer', marginTop: 32, background: 'linear-gradient(135deg,#7C3AED,#EC4899)', borderRadius: 20, padding: '24px 32px', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 8px 30px rgba(124,58,237,0.3)' }}
        >
          <div>
            <p style={{ fontWeight: 800, fontSize: 18, marginBottom: 4 }}>🎡 Weekly Spin the Wheel</p>
            <p style={{ fontSize: 13, opacity: 0.85 }}>Spin once a week to win discounts &amp; free shipping!</p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.25)', borderRadius: 12, padding: '10px 20px', fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap' }}>Spin Now →</div>
        </div>
      </main>
    </div>
  )
}

export default Profile
