import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { backendUrl } from '../App'
import { toast } from 'react-toastify'

const Settings = ({ token }) => {
  const [loading, setLoading] = useState(false)
  const [maintenance, setMaintenance] = useState(false)

  const loadSettings = async () => {
    try {
      setLoading(true)
      const res = await axios.get(backendUrl + '/api/settings/maintenance')
      if (res?.data?.success) {
        setMaintenance(!!res.data.maintenance)
      }
    } catch (err) {
      console.error(err)
      toast.error('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  const toggleMaintenance = async () => {
    try {
      const next = !maintenance
      const res = await axios.post(
        backendUrl + '/api/settings/maintenance',
        { maintenance: next },
        { headers: { token } }
      )
      if (res?.data?.success) {
        setMaintenance(!!res.data.maintenance)
        toast.success(
          `Maintenance mode ${res.data.maintenance ? 'enabled' : 'disabled'}`
        )
      } else {
        toast.error(res?.data?.message || 'Failed to update maintenance mode')
      }
    } catch (err) {
      console.error(err)
      toast.error(err?.response?.data?.message || err.message)
    }
  }

  useEffect(() => {
    loadSettings()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 via-white to-gray-200 p-8">
      <div className="max-w-3xl mx-auto">

        {/* Page Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            System Settings
          </h2>
          <p className="text-gray-500 mt-2">
            Manage platform configurations and operational modes.
          </p>
        </div>

        {/* Settings Card */}
        <div className="bg-white/90 backdrop-blur-lg shadow-2xl rounded-3xl p-8 border border-gray-200">

          <div className="flex items-center justify-between">

            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                🚧 Maintenance Mode
              </h3>
              <p className="text-sm text-gray-600 mt-2 max-w-md">
                When enabled, customers will see a maintenance message instead of accessing the storefront.
              </p>

              {/* Status Indicator */}
              <div className="mt-4">
                <span
                  className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-full ${
                    maintenance
                      ? 'bg-red-100 text-red-700'
                      : 'bg-green-100 text-green-700'
                  }`}
                >
                  {maintenance ? 'Currently Enabled' : 'Currently Disabled'}
                </span>
              </div>
            </div>

            {/* Premium Toggle */}
            <button
              type="button"
              onClick={toggleMaintenance}
              disabled={loading}
              className={`relative w-16 h-8 flex items-center rounded-full p-1 transition-all duration-300 ${
                maintenance ? 'bg-red-500' : 'bg-gray-300'
              } disabled:opacity-50`}
            >
              <div
                className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-all duration-300 ${
                  maintenance ? 'translate-x-8' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Loading Indicator */}
          {loading && (
            <div className="mt-6 text-sm text-gray-500">
              Updating settings...
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Settings