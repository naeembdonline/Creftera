'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChevronDown, Sparkles } from 'lucide-react'

interface PricingProps {
  onOrder: (product: { id: string, label: string, price: number }) => void
}

const PRODUCTS = [
  {
    id: '5inch',
    label: '৫ ইঞ্চি',
    price: 599,
    badge: 'Entry Size',
    image: '/images/hero-lamp.png',
    features: ['✓ ছোট space-এ perfect', '✓ Desk / bedside décor', '✓ ব্যাটারি চালিত'],
    delivery: 'ডেলিভারি: ঢাকা ৮০ টাকা, বাইরে ১২০ টাকা'
  },
  {
    id: '8inch',
    label: '৮ ইঞ্চি',
    price: 799,
    badge: 'বেস্ট সেলার',
    isBestValue: true,
    image: '/images/product-featured.png',
    features: ['✓ Best value for money', '✓ Gift ও room décor', '✓ বেশি glow area'],
    delivery: 'ডেলিভারি: ঢাকা ৮০ টাকা, বাইরে ১২০ টাকা'
  },
  {
    id: '12inch',
    label: '১২ ইঞ্চি',
    price: 1299,
    badge: 'Premium',
    image: '/images/product-sizes.png',
    features: ['✓ বড় রুমে impressive', '✓ Premium gift choice', '✓ সবচেয়ে বেশি glow'],
    delivery: '🎉 ফ্রি ডেলিভারি!',
    isFreeDelivery: true
  },
  {
    id: 'combo',
    label: 'কম্বো অফার',
    price: 1299,
    originalPrice: 1398,
    badge: 'Save ৯৯ টাকা',
    image: '/images/product-sizes.png',
    features: ['✓ ৯৯ টাকা savings', '✓ দুইটা সাইজ একসাথে', '✓ নিজের জন্য + gift'],
    delivery: '🎉 ফ্রি ডেলিভারি included!',
    isFreeDelivery: true
  }
]

export default function Pricing({ onOrder }: PricingProps) {
  const [showSevenInch, setShowSevenInch] = useState(false)

  return (
    <section id="pricing" className="py-14 sm:py-20 bg-brand-cream scroll-mt-32">
      <div className="max-w-[1200px] mx-auto px-4">
        <div className="text-center mb-4 reveal">
          <span className="inline-block bg-brand-orange/10 text-brand-orange text-xs sm:text-sm font-semibold px-4 py-1.5 rounded-full mb-4">💰 প্রাইসিং</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-3">
            আপনার <span className="gradient-text">সাইজ বেছে নিন</span>
          </h2>
          <p className="text-brand-muted text-sm sm:text-base">সবগুলোই হাতে আঁকা, warm LED সহ, Cash on Delivery available।</p>
        </div>

        {/* Scarcity */}
        <div className="max-w-md mx-auto bg-brand-orange/5 border border-brand-orange/20 rounded-xl p-4 mb-10 text-center reveal">
          <p className="text-sm text-brand-dark font-medium">🎨 হাতে আঁকা বলে প্রতি batch-এ সীমিত পিস তৈরি হয়।</p>
          <p className="text-brand-orange font-bold text-lg mt-1">এই সপ্তাহে আর মাত্র ৭ পিস বাকি - স্টক শেষ হলে অপেক্ষা করতে হবে।</p>
        </div>

        {/* Product Cards Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 items-start max-w-5xl mx-auto reveal">
          {PRODUCTS.map((p) => (
            <div 
              key={p.id} 
              className={`bg-white rounded-2xl p-5 shadow-md border ${p.isBestValue ? 'border-2 border-brand-orange ring-4 ring-brand-orange/10 relative scale-105 z-10' : 'border-brand-beige/30'} product-card`}
            >
              {p.isBestValue && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-orange text-white text-xs font-bold px-4 py-1 rounded-full shadow-md whitespace-nowrap">BEST VALUE 🔥</div>
              )}
              
              <div className="w-full h-40 bg-brand-warm-bg rounded-xl mb-4 overflow-hidden relative">
                <Image 
                  src={p.image} 
                  alt={`Craftera ${p.label} Glow Bottle`} 
                  fill
                  className="object-cover"
                />
              </div>

              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${p.id === '8inch' ? 'bg-brand-orange/10 text-brand-orange' : p.id === '12inch' ? 'bg-brand-brown/10 text-brand-brown' : 'bg-brand-sage/10 text-brand-sage'}`}>
                {p.badge}
              </span>

              <h3 className="text-lg font-bold text-brand-dark mt-2">{p.label}</h3>
              
              {p.id === '8inch' && <p className="text-xs text-brand-muted">সবচেয়ে বেশি অর্ডার হওয়া সাইজ - একই দামে বেশি glow, gift ও room décor-এর জন্য perfect</p>}
              {p.id === '12inch' && <p className="text-xs text-brand-muted">বড় রুম, bedside, premium gift-এর জন্য</p>}
              {p.id === 'combo' && <p className="text-xs text-brand-muted">৮ ইঞ্চি + ৫ ইঞ্চি একসাথে</p>}

              <div className="flex items-baseline gap-1 mt-1">
                <span className={`font-bold text-brand-orange ${p.isBestValue ? 'text-3xl' : 'text-2xl'}`}>{p.price}</span>
                <span className="text-brand-muted text-sm">টাকা</span>
                {p.originalPrice && <span className="text-brand-muted text-xs line-through ml-1">{p.originalPrice}</span>}
              </div>

              <ul className="mt-3 space-y-1.5 text-sm text-brand-muted">
                {p.features.map((f, i) => <li key={i}>{f}</li>)}
              </ul>

              <p className={`text-xs mt-2 ${p.isFreeDelivery ? 'text-brand-sage font-semibold' : 'text-brand-muted'}`}>
                {p.delivery}
              </p>

              <button 
                onClick={() => onOrder({ id: p.id, label: p.label, price: p.price })}
                className={`mt-4 w-full py-3 rounded-xl font-bold text-sm transition-all hover:scale-[1.03] active:scale-95 shadow-lg ${
                  p.id === '8inch' 
                    ? 'bg-brand-orange hover:bg-orange-700 text-white shadow-brand-orange/25' 
                    : p.id === 'combo'
                    ? 'bg-brand-sage hover:bg-[#7a8a4f] text-white shadow-brand-sage/20'
                    : 'bg-brand-brown hover:bg-[#5A4C40] text-white shadow-brand-brown/15'
                }`}
              >
                এখনই অর্ডার করুন
              </button>
              <p className="text-[10px] text-center text-brand-muted mt-2 opacity-70">ক্যাশ অন ডেলিভারি • ঢাকা ১-৩ দিন, বাইরে ৩-৫ দিন</p>
            </div>
          ))}
        </div>

        {/* Delivery Info */}
        <div className="mt-8 text-center reveal">
          <p className="text-sm text-brand-muted">
            🚚 ঢাকায় ডেলিভারি ৮০ টাকা, ঢাকার বাইরে ১২০ টাকা।
            <span className="font-semibold text-brand-sage"> ১২৯৯+ টাকার অর্ডারে ডেলিভারি ফ্রি।</span>
          </p>
        </div>

        {/* Optional 7 Inch Toggle */}
        <div className="mt-8 text-center reveal">
          <button 
            onClick={() => setShowSevenInch(!showSevenInch)}
            className="inline-flex items-center gap-2 text-sm text-brand-muted hover:text-brand-brown font-medium py-2 px-5 rounded-full border border-brand-beige/40 hover:border-brand-brown/30 transition-all hover:bg-brand-warm-bg"
          >
            <ChevronDown size={16} className={`transition-transform duration-300 ${showSevenInch ? 'rotate-180' : ''}`} />
            গিফটের জন্য ছোট সাইজ দেখুন
          </button>
        </div>

        {/* Hidden 7 Inch Card */}
        {showSevenInch && (
          <div className="mt-6 max-w-xs mx-auto animate-fade-in">
            <div className="bg-white rounded-2xl p-5 shadow-md border border-brand-beige/30">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-purple-50 text-purple-600">Gift Size</span>
                <span className="text-xs text-brand-muted">তবে ৮ ইঞ্চি একই দামে বেশি value!</span>
              </div>
              <h3 className="text-lg font-bold text-brand-dark">৭ ইঞ্চি</h3>
              <p className="text-xs text-brand-muted mt-1">Compact gift size</p>
              <div className="flex items-baseline gap-1 mt-2">
                <span className="text-2xl font-bold text-brand-orange">৭৯৯</span>
                <span className="text-brand-muted text-sm">টাকা</span>
              </div>
              <p className="text-xs text-brand-muted mt-2">💡 একই দামে ৮ ইঞ্চি বেশি glow দেয়!</p>
              <button 
                onClick={() => onOrder({ id: '7inch', label: '৭ ইঞ্চি', price: 799 })}
                className="mt-3 w-full py-3 rounded-xl font-bold text-sm bg-brand-brown hover:bg-[#5A4C40] text-white transition-all hover:scale-[1.03] active:scale-95"
              >
                এখনই অর্ডার করুন
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
