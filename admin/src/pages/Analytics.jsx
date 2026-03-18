import React, { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { backendUrl, currency } from '../App'
import { toast } from 'react-toastify'
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend,
    BarChart, Bar
} from 'recharts'

// ─── colour palette ───────────────────────────────────────────────────────────
const STATUS_COLORS = {
    'Order Placed': '#6366f1',
    'Packing': '#f59e0b',
    'Shipped': '#3b82f6',
    'Out for delivery': '#8b5cf6',
    'Delivered': '#10b981',
}
const FALLBACK_COLORS = ['#6366f1', '#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444']
const BAR_GRADIENT_ID = 'barGradient'

// ─── tiny helpers ─────────────────────────────────────────────────────────────
const fmt = (n) => `${currency}${Number(n).toLocaleString('en-IN')}`

const KpiCard = ({ icon, label, value, sub, accent }) => (
    <div className={`relative overflow-hidden rounded-2xl p-5 bg-white shadow-md border border-gray-100 flex flex-col gap-1`}>
        <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl mb-1`} style={{ background: accent + '20' }}>
            <span style={{ color: accent }} className="text-xl">{icon}</span>
        </div>
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        {sub && <p className="text-xs text-gray-400">{sub}</p>}
        {/* decorative circle */}
        <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-10" style={{ background: accent }} />
    </div>
)

const SectionCard = ({ title, children }) => (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-4">{title}</h3>
        {children}
    </div>
)

const Skeleton = ({ h = 'h-48' }) => (
    <div className={`${h} rounded-xl bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 animate-pulse`} />
)

// ─── custom tooltip for line chart ───────────────────────────────────────────
const LineTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 text-sm">
            <p className="font-semibold text-gray-700 mb-1">{label}</p>
            <p className="text-indigo-600">Revenue: {fmt(payload[0]?.value ?? 0)}</p>
            {payload[1] && <p className="text-purple-500">Orders: {payload[1]?.value}</p>}
        </div>
    )
}

// ─── custom label inside donut ────────────────────────────────────────────────
const RADIAN = Math.PI / 180
const DonutLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (percent < 0.05) return null
    const r = innerRadius + (outerRadius - innerRadius) * 0.55
    const x = cx + r * Math.cos(-midAngle * RADIAN)
    const y = cy + r * Math.sin(-midAngle * RADIAN)
    return (
        <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
            {`${(percent * 100).toFixed(0)}%`}
        </text>
    )
}

// ═════════════════════════════════════════════════════════════════════════════
const Analytics = ({ token }) => {
    const [data, setData] = useState(null)
    const [users, setUsers] = useState(null)
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchData = useCallback(async () => {
        if (!token) return
        try {
            setLoading(true)
            const [analyticsRes, usersRes, productsRes] = await Promise.all([
                axios.get(backendUrl + '/api/order/analytics', { headers: { token } }),
                axios.get(backendUrl + '/api/user/count', { headers: { token } }),
                axios.get(backendUrl + '/api/product/list'),
            ])
            if (analyticsRes.data.success) setData(analyticsRes.data.analytics)
            else toast.error(analyticsRes.data.message || 'Failed to load analytics')
            if (usersRes.data.success) setUsers(usersRes.data.count)
            if (productsRes.data.success) {
                const sorted = [...productsRes.data.products].sort((a, b) => (b.totalViews || 0) - (a.totalViews || 0))
                setProducts(sorted)
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Failed to load analytics')
        } finally {
            setLoading(false)
        }
    }, [token])

    useEffect(() => { fetchData() }, [fetchData])

    // ── fill in missing days in the last 30 days with 0 revenue ──────────────
    const revenueChartData = (() => {
        if (!data?.revenueByDay) return []
        const map = {}
        data.revenueByDay.forEach(d => { map[d._id] = { revenue: d.revenue, orders: d.orders } })
        const result = []
        for (let i = 29; i >= 0; i--) {
            const d = new Date(); d.setDate(d.getDate() - i)
            const key = d.toISOString().slice(0, 10)
            const label = d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
            result.push({ date: label, revenue: map[key]?.revenue || 0, orders: map[key]?.orders || 0 })
        }
        return result
    })()

    const statusChartData = (data?.ordersByStatus || []).map(s => ({
        name: s.status,
        value: s.count
    }))

    const topProductsData = (data?.topProducts || []).map(p => ({
        name: p.name.length > 18 ? p.name.slice(0, 16) + '…' : p.name,
        fullName: p.name,
        qty: p.totalQty,
        revenue: p.totalRevenue
    }))

    // ── KPI values ──────────────────────────────────────────────────────────
    const kpis = [
        {
            icon: '💰',
            label: 'Total Revenue',
            value: data ? fmt(data.totalRevenue) : '—',
            sub: `From ${data?.paidOrders ?? 0} paid orders`,
            accent: '#10b981'
        },
        {
            icon: '📦',
            label: 'Total Orders',
            value: data?.totalOrders ?? '—',
            sub: 'All time',
            accent: '#6366f1'
        },
        {
            icon: '👥',
            label: 'Total Users',
            value: users ?? '—',
            sub: 'Registered accounts',
            accent: '#f59e0b'
        },
        {
            icon: '🧾',
            label: 'Avg Order Value',
            value: data ? fmt(data.avgOrderValue) : '—',
            sub: 'Per paid order',
            accent: '#3b82f6'
        },
    ]

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 px-2 py-6">
            {/* ── header ── */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
                    <p className="text-sm text-gray-400 mt-0.5">Real-time insights from your store</p>
                </div>
                <button
                    onClick={fetchData}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition shadow-sm"
                >
                    🔄 Refresh
                </button>
            </div>

            {/* ── KPI cards ── */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                {loading
                    ? Array(4).fill(0).map((_, i) => <Skeleton key={i} h="h-32" />)
                    : kpis.map((k) => <KpiCard key={k.label} {...k} />)
                }
            </div>

            {/* ── Revenue Line Chart ── */}
            <div className="mb-6">
                <SectionCard title="📈 Revenue Trend — Last 30 Days">
                    {loading ? <Skeleton h="h-56" /> : (
                        <ResponsiveContainer width="100%" height={220}>
                            <LineChart data={revenueChartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                                <defs>
                                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                                    interval={4}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={v => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`}
                                />
                                <Tooltip content={<LineTooltip />} />
                                <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} dot={false} />
                                <Line type="monotone" dataKey="orders" stroke="#a78bfa" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                    {!loading && (
                        <div className="flex gap-5 mt-2 text-xs text-gray-400">
                            <span className="flex items-center gap-1"><span className="w-6 border-t-2 border-indigo-500 inline-block" /> Revenue</span>
                            <span className="flex items-center gap-1"><span className="w-6 border-t-2 border-purple-400 border-dashed inline-block" /> Orders</span>
                        </div>
                    )}
                </SectionCard>
            </div>

            {/* ── Row: Status donut + Top Products bar ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

                {/* Order Status Donut */}
                <SectionCard title="🍩 Orders by Status">
                    {loading ? <Skeleton h="h-52" /> : statusChartData.length === 0 ? (
                        <p className="text-sm text-gray-400 text-center py-16">No orders yet</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie
                                    data={statusChartData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={55}
                                    outerRadius={90}
                                    dataKey="value"
                                    labelLine={false}
                                    label={DonutLabel}
                                >
                                    {statusChartData.map((entry, i) => (
                                        <Cell key={i} fill={STATUS_COLORS[entry.name] || FALLBACK_COLORS[i % FALLBACK_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Legend
                                    iconType="circle"
                                    iconSize={8}
                                    formatter={(value) => <span className="text-xs text-gray-500">{value}</span>}
                                />
                                <Tooltip formatter={(val, name) => [val + ' orders', name]} />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </SectionCard>

                {/* Top Products Bar */}
                <SectionCard title="🏆 Top 5 Products by Quantity Sold">
                    {loading ? <Skeleton h="h-52" /> : topProductsData.length === 0 ? (
                        <p className="text-sm text-gray-400 text-center py-16">No sales data yet</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart data={topProductsData} layout="vertical" margin={{ left: 0, right: 20 }}>
                                <defs>
                                    <linearGradient id={BAR_GRADIENT_ID} x1="0" y1="0" x2="1" y2="0">
                                        <stop offset="0%" stopColor="#6366f1" />
                                        <stop offset="100%" stopColor="#a78bfa" />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                                <XAxis
                                    type="number"
                                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    width={100}
                                    tick={{ fontSize: 10, fill: '#64748b' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip
                                    formatter={(val, name, props) => [
                                        `${val} units • ${fmt(props.payload.revenue)}`,
                                        props.payload.fullName
                                    ]}
                                    cursor={{ fill: '#f8fafc' }}
                                />
                                <Bar dataKey="qty" fill={`url(#${BAR_GRADIENT_ID})`} radius={[0, 6, 6, 0]} maxBarSize={22} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </SectionCard>
            </div>

            {/* ── Payment Methods ── */}
            <SectionCard title="💳 Payment Methods">
                {loading ? <Skeleton h="h-16" /> : (
                    <div className="flex flex-wrap gap-3">
                        {(data?.paymentMethods || []).length === 0 && (
                            <p className="text-sm text-gray-400">No payment data yet</p>
                        )}
                        {(data?.paymentMethods || []).map((pm, i) => {
                            const colors = [
                                { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
                                { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
                                { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
                                { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
                            ]
                            const c = colors[i % colors.length]
                            return (
                                <div
                                    key={pm.method}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium ${c.bg} ${c.text} ${c.border}`}
                                >
                                    <span className="font-semibold">{pm.method}</span>
                                    <span className="opacity-60">—</span>
                                    <span>{pm.count} {pm.count === 1 ? 'order' : 'orders'}</span>
                                </div>
                            )
                        })}
                    </div>
                )}
            </SectionCard>

            {/* ── Product Popularity ── */}
            <div className="mt-6">
                <SectionCard title="🔥 Product Popularity">
                    {loading ? <Skeleton h="h-48" /> : products.length === 0 ? (
                        <p className="text-sm text-gray-400 text-center py-8">No products found</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100">
                                        <th className="text-left py-2 pr-4 text-xs font-semibold text-gray-400 uppercase tracking-wider w-12">Image</th>
                                        <th className="text-left py-2 pr-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Product</th>
                                        <th className="text-left py-2 pr-4 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden sm:table-cell">Category</th>
                                        <th className="text-left py-2 pr-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">👀 Views</th>
                                        <th className="text-left py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">🛒 Purchases</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map((p, i) => (
                                        <tr key={p._id} className={`border-b border-gray-50 hover:bg-gray-50 transition-colors ${i % 2 === 0 ? '' : 'bg-slate-50/50'}`}>
                                            <td className="py-2.5 pr-4">
                                                <img src={p.image?.[0]} alt={p.name} className="w-10 h-10 object-cover rounded-lg border border-gray-100" />
                                            </td>
                                            <td className="py-2.5 pr-4">
                                                <p className="font-medium text-gray-800 truncate max-w-[160px]">{p.name}</p>
                                                <p className="text-xs text-gray-400">{currency}{p.price}</p>
                                            </td>
                                            <td className="py-2.5 pr-4 hidden sm:table-cell">
                                                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-medium">{p.category}</span>
                                            </td>
                                            <td className="py-2.5 pr-4">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold text-sm">
                                                    {(p.totalViews || 0).toLocaleString()}
                                                </span>
                                            </td>
                                            <td className="py-2.5">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 text-green-700 font-semibold text-sm">
                                                    {(p.totalPurchases || 0).toLocaleString()}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </SectionCard>
            </div>
        </div>
    )
}

export default Analytics
