'use client'

import { useState, useEffect } from 'react'
import { X, CheckCircle2, Loader2, MapPin, Phone, User, Package, ChevronDown } from 'lucide-react'

interface OrderModalProps {
  isOpen: boolean
  onClose: () => void
  selectedProduct: {
    id: string
    label: string
    price: number
  } | null
}

const PRICE_MAP: Record<string, number> = {
  '5inch': 599,
  '7inch': 799,
  '8inch': 799,
  '12inch': 1299,
  'combo': 1299
}

const LABEL_MAP: Record<string, string> = {
  '5inch': '৫ ইঞ্চি',
  '7inch': '৭ ইঞ্চি',
  '8inch': '৮ ইঞ্চি',
  '12inch': '১২ ইঞ্চি',
  'combo': 'কম্বো ৮+৫ ইঞ্চি'
}

export default function OrderModal({ isOpen, onClose, selectedProduct }: OrderModalProps) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [area, setArea] = useState('ঢাকা সিটি')
  const [productKey, setProductKey] = useState('8inch')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (selectedProduct) {
      const timeoutId = setTimeout(() => {
        setProductKey(selectedProduct.id)
      }, 0)
      return () => clearTimeout(timeoutId)
    }
  }, [selectedProduct])

  if (!isOpen && !success) return null

  const productPrice = PRICE_MAP[productKey] || 0
  const deliveryCharge = productPrice >= 1299 ? 0 : (area === 'ঢাকা সিটি' ? 80 : 120)
  const totalAmount = productPrice + deliveryCharge

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!name.trim()) newErrors.name = 'নাম দিন'
    if (!phone.trim() || phone.length < 11) newErrors.phone = 'সঠিক ফোন নম্বর দিন'
    if (!address.trim()) newErrors.address = 'ঠিকানা দিন'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    
    const orderData = {
      name,
      phone,
      address,
      area,
      productSize: LABEL_MAP[productKey],
      productKey,
      productPrice,
      deliveryCharge,
      totalAmount
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      })

      if (res.ok || res.status === 201) {
        setSuccess(true)
      } else {
        throw new Error('Failed to submit order')
      }
    } catch (err) {
      alert('অর্ডার জমা করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setSuccess(false)
    setName('')
    setPhone('')
    setAddress('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" 
        onClick={handleClose}
      />
      
      <div className="relative w-full max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden animate-slide-up-enter max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-white z-10 px-5 py-4 border-b border-brand-beige/20 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg text-brand-dark">অর্ডার করুন</h3>
            <p className="text-sm text-brand-muted">
              {LABEL_MAP[productKey]} — {productPrice} টাকা
            </p>
          </div>
          <button 
            onClick={handleClose}
            className="w-9 h-9 rounded-full bg-brand-warm-bg flex items-center justify-center hover:bg-brand-beige/40 transition-colors"
          >
            <X size={18} className="text-brand-brown" />
          </button>
        </div>

        {/* Body */}
        {!success ? (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-xl p-3">
              <p className="text-[12px] text-green-800 font-medium">
                ✅ ক্যাশ অন ডেলিভারি: পণ্য হাতে পেয়ে দেখে তারপর টাকা দিন। ঢাকা ১-৩ দিন, ঢাকার বাইরে ৩-৫ দিন।
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-1.5 flex items-center gap-1.5">
                <User size={14} className="text-brand-muted" /> আপনার নাম <span className="text-red-500">*</span>
              </label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="পুরো নাম লিখুন" 
                className={`w-full px-4 py-3 rounded-xl border ${errors.name ? 'border-red-500' : 'border-brand-beige/50'} bg-brand-cream text-brand-dark placeholder-brand-muted/60 focus:outline-none focus:ring-2 focus:ring-brand-sage/40 focus:border-brand-sage transition-all text-sm`}
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-1.5 flex items-center gap-1.5">
                <Phone size={14} className="text-brand-muted" /> ফোন নম্বর <span className="text-red-500">*</span>
              </label>
              <input 
                type="tel" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="০১XXXXXXXXX" 
                className={`w-full px-4 py-3 rounded-xl border ${errors.phone ? 'border-red-500' : 'border-brand-beige/50'} bg-brand-cream text-brand-dark placeholder-brand-muted/60 focus:outline-none focus:ring-2 focus:ring-brand-sage/40 focus:border-brand-sage transition-all text-sm`}
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-1.5 flex items-center gap-1.5">
                <MapPin size={14} className="text-brand-muted" /> সম্পূর্ণ ঠিকানা <span className="text-red-500">*</span>
              </label>
              <textarea 
                rows={2} 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="বাড়ি নং, রোড, এলাকা, উপজেলা" 
                className={`w-full px-4 py-3 rounded-xl border ${errors.address ? 'border-red-500' : 'border-brand-beige/50'} bg-brand-cream text-brand-dark placeholder-brand-muted/60 focus:outline-none focus:ring-2 focus:ring-brand-sage/40 focus:border-brand-sage transition-all text-sm resize-none`}
              />
              {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-1.5 flex items-center gap-1.5">
                <Package size={14} className="text-brand-muted" /> ডেলিভারি এলাকা <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setArea('ঢাকা সিটি')}
                  className={`flex-1 py-2.5 rounded-xl border-2 transition-all text-sm font-medium ${
                    area === 'ঢাকা সিটি' 
                    ? 'border-brand-sage bg-brand-sage/5 text-brand-dark' 
                    : 'border-brand-beige/30 text-brand-muted'
                  }`}
                >
                  ঢাকা সিটি
                </button>
                <button
                  type="button"
                  onClick={() => setArea('ঢাকার বাইরে')}
                  className={`flex-1 py-2.5 rounded-xl border-2 transition-all text-sm font-medium ${
                    area === 'ঢাকার বাইরে' 
                    ? 'border-brand-sage bg-brand-sage/5 text-brand-dark' 
                    : 'border-brand-beige/30 text-brand-muted'
                  }`}
                >
                  ঢাকার বাইরে
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-dark mb-1.5 flex items-center gap-1.5">
                <ChevronDown size={14} className="text-brand-muted" /> সাইজ <span className="text-red-500">*</span>
              </label>
              <select 
                value={productKey}
                onChange={(e) => setProductKey(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-brand-beige/50 bg-brand-cream text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-sage/40 focus:border-brand-sage transition-all text-sm appearance-none"
              >
                <option value="5inch">৫ ইঞ্চি — ৫৯৯ টাকা</option>
                <option value="7inch">৭ ইঞ্চি — ৭৯৯ টাকা</option>
                <option value="8inch">৮ ইঞ্চি — ৭৯৯ টাকা</option>
                <option value="12inch">১২ ইঞ্চি — ১২৯৯ টাকা</option>
                <option value="combo">কম্বো ৮+৫ ইঞ্চি — ১২৯৯ টাকা</option>
              </select>
            </div>

            {/* Live Total */}
            <div className="bg-brand-warm-bg rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-brand-muted">প্রোডাক্ট দাম</span>
                <span className="font-semibold text-brand-dark">{productPrice} টাকা</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-brand-muted">ডেলিভারি চার্জ</span>
                <span className="font-semibold text-brand-dark">{deliveryCharge === 0 ? 'ফ্রি!' : `${deliveryCharge} টাকা`}</span>
              </div>
              <div className="border-t border-brand-beige/30 pt-2 flex justify-between">
                <span className="font-bold text-brand-dark">মোট</span>
                <span className="font-bold text-lg text-brand-orange">{totalAmount} টাকা</span>
              </div>
            </div>

            {/* Submit Button */}
            <div className="sticky bottom-0 bg-white pt-2 pb-5">
              <div className="flex items-center gap-2 mb-3 px-1">
                <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                  <CheckCircle2 size={12} />
                </div>
                <p className="text-[11px] text-brand-muted">পণ্য হাতে পেয়ে চেক করে তারপর টাকা দিন। আপনার কোনো রিস্ক নেই!</p>
              </div>
              <button 
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-brand-orange hover:bg-orange-700 text-white py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-brand-orange/25 disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    জমা হচ্ছে...
                  </>
                ) : (
                  '✅ এখনই অর্ডার করুন'
                )}
              </button>
              <div className="flex justify-center items-center gap-4 mt-3">
                <p className="text-xs text-brand-muted">ক্যাশ অন ডেলিভারি</p>
                <div className="w-1 h-1 rounded-full bg-brand-beige/50"></div>
                <p className="text-xs text-brand-muted">৭ দিনের এক্সচেঞ্জ সাপোর্ট</p>
              </div>
            </div>
          </form>
        ) : (
          <div className="p-10 text-center animate-fade-in">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={48} />
            </div>
            <h3 className="text-2xl font-bold text-brand-dark mb-2">অর্ডার সফল হয়েছে!</h3>
            <p className="text-brand-muted mb-8">আপনার অর্ডারটি আমরা পেয়েছি। শীঘ্রই আমাদের প্রতিনিধি আপনার সাথে যোগাযোগ করবেন।</p>
            <button 
              onClick={handleClose}
              className="w-full bg-brand-sage hover:bg-[#7a8a4f] text-white py-4 rounded-xl font-bold transition-all"
            >
              ঠিক আছে
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
