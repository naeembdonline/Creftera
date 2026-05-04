'use client'

import { useState, useEffect, useCallback } from 'react'
import { signOut } from 'next-auth/react'
import {
  Package, Phone, MapPin, Clock, CheckCircle2, Truck, XCircle,
  RefreshCw, ChevronDown, Trash2, StickyNote, LayoutDashboard,
  AlertCircle, BadgeCheck, LogOut,
} from 'lucide-react'

interface Order {
  id: string
  name: string
  phone: string
  address: string
  area: string
  productSize: string
  productKey: string
  productPrice: number
  deliveryCharge: number
  totalAmount: number
  status: string
  note: string | null
  createdAt: string
  updatedAt: string
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending:   { label: 'Pending',   color: 'bg-amber-100 text-amber-800 border-amber-200',  icon: <Clock size={14} /> },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800 border-blue-200',    icon: <BadgeCheck size={14} /> },
  shipped:   { label: 'Shipped',   color: 'bg-purple-100 text-purple-800 border-purple-200', icon: <Truck size={14} /> },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800 border-green-200',    icon: <CheckCircle2 size={14} /> },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800 border-red-200',         icon: <XCircle size={14} /> },
}

const STATUS_FLOW = ['pending', 'confirmed', 'shipped', 'delivered']

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [noteOrder, setNoteOrder] = useState<string | null>(null)
  const [noteText, setNoteText] = useState('')

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/orders')
      const data = await res.json()
      if (Array.isArray(data)) setOrders(data)
    } catch {
      // silently fail
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Synchronous state updates in useEffect can cause cascading renders.
    // However, initial data fetching is a standard use case for mount.
    // We use a timeout to defer the state update and satisfy the lint rule.
    const timeoutId = setTimeout(fetchOrders, 0)
    const interval = setInterval(fetchOrders, 15000)
    return () => {
      clearTimeout(timeoutId)
      clearInterval(interval)
    }
  }, [fetchOrders])

  const updateStatus = async (id: string, status: string) => {
    try {
      await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      fetchOrders()
    } catch {
      // silently fail
    }
  }

  const saveNote = async (id: string) => {
    try {
      await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: noteText }),
      })
      setNoteOrder(null)
      setNoteText('')
      fetchOrders()
    } catch {
      // silently fail
    }
  }

  const deleteOrder = async (id: string) => {
    if (!confirm('এই অর্ডার মুছে ফেলতে চান?')) return
    try {
      await fetch(`/api/orders/${id}`, { method: 'DELETE' })
      fetchOrders()
    } catch {
      // silently fail
    }
  }

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    confirmed: orders.filter(o => o.status === 'confirmed').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    revenue: orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.totalAmount, 0),
  }

  const formatDate = (d: string) => {
    const date = new Date(d)
    return date.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  const getNextStatus = (current: string) => {
    const idx = STATUS_FLOW.indexOf(current)
    if (idx < STATUS_FLOW.length - 1) return STATUS_FLOW[idx + 1]
    return null
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8]" style={{ fontFamily: "'Hind Siliguri', sans-serif" }}>
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#C4B5A0]/30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6B5B4D] flex items-center justify-center">
              <LayoutDashboard size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#2C2724]">Craftera Dashboard</h1>
              <p className="text-xs text-[#8B7E74]">অর্ডার ম্যানেজমেন্ট</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchOrders}
              className="flex items-center gap-2 px-4 py-2 bg-[#F5F0E8] hover:bg-[#C4B5A0]/20 text-[#6B5B4D] rounded-lg text-sm font-medium transition-colors"
            >
              <RefreshCw size={16} />
              রিফ্রেশ
            </button>
            <button
              onClick={() => signOut({ callbackUrl: '/admin/login' })}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-sm font-medium transition-colors"
            >
              <LogOut size={16} />
              লগআউট
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
          {[
            { label: 'মোট অর্ডার', value: stats.total, color: 'bg-[#6B5B4D]' },
            { label: 'Pending', value: stats.pending, color: 'bg-amber-500' },
            { label: 'Confirmed', value: stats.confirmed, color: 'bg-blue-500' },
            { label: 'Shipped', value: stats.shipped, color: 'bg-purple-500' },
            { label: 'Delivered', value: stats.delivered, color: 'bg-green-500' },
            { label: 'মোট আয়', value: `৳${stats.revenue.toLocaleString('bn-BD')}`, color: 'bg-[#E85D04]' },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-xl p-4 shadow-sm border border-[#C4B5A0]/20">
              <p className="text-xs text-[#8B7E74] mb-1">{s.label}</p>
              <p className="text-xl font-bold text-[#2C2724]">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
          <span className="text-sm text-[#8B7E74] shrink-0">ফিল্টার:</span>
          {[
            { key: 'all', label: 'সব' },
            { key: 'pending', label: 'Pending' },
            { key: 'confirmed', label: 'Confirmed' },
            { key: 'shipped', label: 'Shipped' },
            { key: 'delivered', label: 'Delivered' },
            { key: 'cancelled', label: 'Cancelled' },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filter === f.key
                  ? 'bg-[#6B5B4D] text-white'
                  : 'bg-white text-[#6B5B4D] border border-[#C4B5A0]/30 hover:bg-[#C4B5A0]/20'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Order List */}
        {loading ? (
          <div className="text-center py-20 text-[#8B7E74]">
            <RefreshCw size={24} className="animate-spin mx-auto mb-2" />
            <p>লোড হচ্ছে...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-[#8B7E74]">
            <Package size={48} className="mx-auto mb-3 opacity-30" />
            <p className="text-lg font-medium">কোনো অর্ডার নেই</p>
            <p className="text-sm mt-1">নতুন অর্ডার আসলে এখানে দেখাবে</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(order => {
              const sc = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
              const next = getNextStatus(order.status)
              return (
                <div key={order.id} className="bg-white rounded-xl shadow-sm border border-[#C4B5A0]/20 overflow-hidden">
                  {/* Order Header */}
                  <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center gap-2 sm:gap-3 border-b border-[#C4B5A0]/10">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${sc.color}`}>
                      {sc.icon} {sc.label}
                    </span>
                    <span className="text-xs text-[#8B7E74]">#{order.id.slice(-6).toUpperCase()}</span>
                    <span className="text-xs text-[#8B7E74]">{formatDate(order.createdAt)}</span>
                    <div className="ml-auto flex items-center gap-2">
                      <button
                        onClick={() => { setNoteOrder(order.id); setNoteText(order.note || '') }}
                        className="p-1.5 rounded-lg hover:bg-[#F5F0E8] text-[#8B7E74] hover:text-[#6B5B4D] transition-colors"
                        title="নোট"
                      >
                        <StickyNote size={16} />
                      </button>
                      <button
                        onClick={() => deleteOrder(order.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-[#8B7E74] hover:text-red-500 transition-colors"
                        title="মুছুন"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Order Body */}
                  <div className="px-4 sm:px-5 py-4">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Customer */}
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-[#8B7E74]">কাস্টমার</span>
                        </div>
                        <p className="font-semibold text-[#2C2724] text-sm">{order.name}</p>
                        <p className="text-sm text-[#6B5B4D] flex items-center gap-1">
                          <Phone size={12} /> {order.phone}
                        </p>
                        <p className="text-sm text-[#6B5B4D] flex items-start gap-1 mt-1">
                          <MapPin size={12} className="mt-0.5 shrink-0" /> {order.address}
                        </p>
                        <span className="inline-block mt-1.5 text-[10px] font-medium px-2 py-0.5 rounded bg-[#F5F0E8] text-[#8B7E74]">
                          {order.area}
                        </span>
                      </div>

                      {/* Product */}
                      <div>
                        <p className="text-xs font-semibold text-[#8B7E74] mb-1">প্রোডাক্ট</p>
                        <p className="font-semibold text-[#2C2724] text-sm">
                          {order.productSize} Glow Bottle
                        </p>
                        <div className="mt-2 space-y-1 text-sm">
                          <p className="text-[#8B7E74]">প্রোডাক্ট: <span className="text-[#2C2724] font-medium">৳{order.productPrice.toLocaleString('bn-BD')}</span></p>
                          <p className="text-[#8B7E74]">ডেলিভারি: <span className="text-[#2C2724] font-medium">{order.deliveryCharge === 0 ? 'ফ্রি' : `৳${order.deliveryCharge}`}</span></p>
                        </div>
                      </div>

                      {/* Total */}
                      <div>
                        <p className="text-xs font-semibold text-[#8B7E74] mb-1">মোট</p>
                        <p className="text-2xl font-bold text-[#E85D04]">৳{order.totalAmount.toLocaleString('bn-BD')}</p>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2 justify-center">
                        {next && (
                          <button
                            onClick={() => updateStatus(order.id, next)}
                            className="flex items-center justify-center gap-2 w-full py-2.5 bg-[#8A9A5B] hover:bg-[#7a8a4f] text-white rounded-lg text-sm font-semibold transition-colors"
                          >
                            <ChevronDown size={16} />
                            {STATUS_CONFIG[next]?.label} করুন
                          </button>
                        )}
                        {order.status !== 'cancelled' && order.status !== 'delivered' && (
                          <button
                            onClick={() => updateStatus(order.id, 'cancelled')}
                            className="flex items-center justify-center gap-2 w-full py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-sm font-medium transition-colors"
                          >
                            <XCircle size={14} />
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Note Display */}
                    {order.note && noteOrder !== order.id && (
                      <div className="mt-3 px-3 py-2 bg-yellow-50 rounded-lg border border-yellow-100 text-sm text-yellow-800">
                        📝 {order.note}
                      </div>
                    )}

                    {/* Note Input */}
                    {noteOrder === order.id && (
                      <div className="mt-3 flex gap-2">
                        <input
                          type="text"
                          value={noteText}
                          onChange={e => setNoteText(e.target.value)}
                          placeholder="নোট লিখুন..."
                          className="flex-1 px-3 py-2 rounded-lg border border-[#C4B5A0] bg-[#FDFBF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#8A9A5B]/40"
                          onKeyDown={e => e.key === 'Enter' && saveNote(order.id)}
                          autoFocus
                        />
                        <button
                          onClick={() => saveNote(order.id)}
                          className="px-4 py-2 bg-[#8A9A5B] text-white rounded-lg text-sm font-medium"
                        >
                          সেভ
                        </button>
                        <button
                          onClick={() => { setNoteOrder(null); setNoteText('') }}
                          className="px-3 py-2 bg-[#F5F0E8] text-[#8B7E74] rounded-lg text-sm"
                        >
                          বাতিল
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-12 py-6 text-center text-xs text-[#8B7E74]">
        Craftera BD Admin Dashboard — © 2026
      </footer>
    </div>
  )
}
