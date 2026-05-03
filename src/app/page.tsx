'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Phone,
  Shield,
  Truck,
  Star,
  ChevronDown,
  ChevronUp,
  X,
  CheckCircle2,
  Package,
  Palette,
  Plug,
  Clock,
  Zap,
  Heart,
  ArrowRight,
  MessageCircle,
  Gift,
  ThumbsUp,
  Sparkles,
  Leaf,
} from 'lucide-react'

/* ─── WhatsApp Config ─── */
const WHATSAPP_NUMBER = '8801873711726'
const WHATSAPP_BASE = `https://wa.me/${WHATSAPP_NUMBER}`

/* ─── Pricing Data ─── */
interface Product {
  id: string
  size: string
  inch: string
  price: number
  label?: string
  badge?: string
  isBestValue?: boolean
}

const products: Product[] = [
  { id: 'combo', size: '5 + 8 ইঞ্চি কম্বো', inch: '5+8', price: 1299, label: 'কাপল কম্বো', badge: '১৯৯ টাকা সেভ!' },
  { id: '5inch', size: '5 ইঞ্চি', inch: '5', price: 599, label: 'Entry Size' },
  { id: '8inch', size: '8 ইঞ্চি', inch: '8', price: 799, label: 'BEST VALUE 🔥', isBestValue: true, badge: 'সবচেয়ে জনপ্রিয়' },
  { id: '12inch', size: '12 ইঞ্চি', inch: '12', price: 1299, label: 'Premium' },
]

/* ─── Testimonials ─── */
const testimonials = [
  { name: 'নুসরাত', area: 'ধানমন্ডি, ঢাকা', text: 'সাবাস! এত সুন্দর আঁকা যে বিশ্বাসই হয় না হাতে করে করেছেন। বেডরুমে রেখেছি, রাতে জ্বালালে পুরো রুমটা মায়াবী হয়ে যায়। আমার মেয়েও পছন্দ করেছে।', rating: 5 },
  { name: 'মিম', area: 'চট্টগ্রাম', text: 'ঢাকা থেকে অর্ডার করেছিলাম, ২ দিনেই পৌঁছে গেছে। প্যাকেজিং দেখেই বুঝলাম ভালো কিছু আসছে। কোনো একটা ব্রেকেজ নেই। অসাধারণ কাজ!', rating: 5 },
  { name: 'তানিয়া', area: 'সিলেট', text: 'গিফট হিসেবে অর্ডার করেছিলাম বোনের জন্য। সে এত খুশি হয়েছে যে আরো ২টা অর্ডার দিতে বললো! রিকমেন্ডেড!', rating: 5 },
]

/* ─── FAQ Data ─── */
const faqs = [
  { q: 'ডেলিভারিতে ভেঙে গেলে কী হবে?', a: 'আমাদের স্পেশাল প্যাকেজিং সিস্টেম আছে। তাও যদি কোনো কারণে ভেঙে যায়, ফ্রি রিপ্লেসমেন্ট পাবেন। ছবি পাঠালেই নতুনটা পাঠিয়ে দিই।' },
  { q: 'LED লাইট নষ্ট হলে কী করবো?', a: '১ বছরের LED গ্যারান্টি আছে। যেকোনো সময় নষ্ট হলে WhatsApp এ জানান, ফ্রি লাইট পাঠিয়ে দিই।' },
  { q: 'কাস্টম ডিজাইন করা যায়?', a: 'হ্যাঁ! আপনার পছন্দের রঙ বা ফুলের ডিজাইন বলতে পারেন। তবে কাস্টম অর্ডারে ৩-৫ দিন লাগতে পারে।' },
  { q: 'ব্যাটারি কতদিন চলে?', a: 'USB চার্জে ২-৩ ঘন্টায় ফুল চার্জ। এরপর ৮-১০ ঘন্টা টানা জ্বলে। USB কেবল দিয়ে সরাসরি প্লাগ করেও চালাতে পারবেন।' },
  { q: 'ডেলিভারি কতদিনে হয়?', a: 'ঢাকার মধ্যে ১-২ দিন, ঢাকার বাইরে ২-৩ দিন। ক্যাশ অন ডেলিভারি, তাই আগে টাকা দিতে হবে না। ১২৯৯+ টাকার অর্ডারে ফ্রি ডেলিভারি!' },
]

/* ─── Countdown Timer Hook ─── */
function useCountdown() {
  const [timeLeft, setTimeLeft] = useState({ days: 1, hours: 14, minutes: 32, seconds: 10 })

  useEffect(() => {
    // Reset every 2 days
    const getEndTime = () => {
      const stored = localStorage.getItem('craftera_offer_end')
      if (stored) {
        const end = new Date(stored)
        if (end > new Date()) return end
      }
      const end = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
      localStorage.setItem('craftera_offer_end', end.toISOString())
      return end
    }

    const endTime = getEndTime()

    const timer = setInterval(() => {
      const now = new Date()
      const diff = endTime.getTime() - now.getTime()

      if (diff <= 0) {
        const newEnd = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
        localStorage.setItem('craftera_offer_end', newEnd.toISOString())
        setTimeLeft({ days: 2, hours: 0, minutes: 0, seconds: 0 })
        return
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  return timeLeft
}

/* ─── Scroll Reveal Hook ─── */
function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    )

    const elements = document.querySelectorAll('.reveal')
    elements.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [])
}

/* ─── WhatsApp Link Builder ─── */
function buildWhatsAppLink(name: string, phone: string, address: string, size: string, price: number, area: string) {
  const message = `আসসালামু আলাইকুম, আমি Craftera Glow Bottle অর্ডার করতে চাই%0A%0Aনাম: ${name}%0Aফোন: ${phone}%0Aঠিকানা: ${address}%0Aপ্রোডাক্ট: ${size} ইঞ্চি Glow Bottle - ${price} টাকা%0Aডেলিভারি: ${area}`
  return `${WHATSAPP_BASE}?text=${message}`
}

/* ═══════════════════════════════════════════════════════════════
   MAIN PAGE COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export default function Home() {
  const countdown = useCountdown()
  useScrollReveal()

  const [orderModal, setOrderModal] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product>(products[2]) // default 8 inch
  const [showStickyBar, setShowStickyBar] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [formData, setFormData] = useState({ name: '', phone: '', address: '', area: 'ঢাকার মধ্যে', size: '8 ইঞ্চি' })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const pricingRef = useRef<HTMLDivElement>(null)

  /* Sticky bar visibility */
  useEffect(() => {
    const handleScroll = () => {
      if (pricingRef.current) {
        const rect = pricingRef.current.getBoundingClientRect()
        setShowStickyBar(rect.top < -200)
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  /* Open order modal */
  const openOrder = useCallback((product: Product) => {
    setSelectedProduct(product)
    setFormData((prev) => ({ ...prev, size: `${product.inch} ইঞ্চি` }))
    setFormErrors({})
    setOrderModal(true)
    document.body.style.overflow = 'hidden'
  }, [])

  /* Close order modal */
  const closeOrder = useCallback(() => {
    setOrderModal(false)
    document.body.style.overflow = ''
  }, [])

  /* Submit order */
  const submitOrder = useCallback(() => {
    const errors: Record<string, string> = {}
    if (!formData.name.trim()) errors.name = 'নাম দিন'
    if (!formData.phone.trim() || formData.phone.length < 11) errors.phone = 'সঠিক ফোন নম্বর দিন'
    if (!formData.address.trim()) errors.address = 'ঠিকানা দিন'
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    const link = buildWhatsAppLink(
      formData.name,
      formData.phone,
      formData.address,
      formData.size,
      selectedProduct.price,
      formData.area
    )
    window.open(link, '_blank')
    closeOrder()
  }, [formData, selectedProduct, closeOrder])

  /* Scroll to pricing */
  const scrollToPricing = () => {
    pricingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  /* Pad number */
  const pad = (n: number) => n.toString().padStart(2, '0')

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#FDFBF7' }}>

      {/* ═══ 1. STICKY ANNOUNCEMENT BAR ═══ */}
      <div className="sticky top-0 z-50 bg-[#6B5B4D] text-white text-center py-2.5 px-4 text-sm sm:text-base font-medium">
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1">
            <Zap size={14} className="text-[#FFD700] animate-pulse" />
            লঞ্চিং অফার: ১২৯৯+ টাকার অর্ডারে ফ্রি ডেলিভারি
          </span>
          <span className="hidden sm:inline">|</span>
          <span className="text-[#C4B5A0]">মাসে মাত্র ৩০ পিস</span>
        </div>
      </div>

      {/* ═══ 2. HEADER ═══ */}
      <header className="sticky top-[42px] z-40 bg-white/95 backdrop-blur-md border-b border-[#C4B5A0]/30 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-[#8A9A5B]/10 flex items-center justify-center">
              <Leaf size={22} className="text-[#8A9A5B]" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-[#6B5B4D] leading-tight">Craftera</h1>
              <p className="text-[10px] text-[#8B7E74] -mt-0.5">Handmade with Heart</p>
            </div>
          </div>
          <a
            href={`${WHATSAPP_BASE}?text=আসসালামু আলাইকুম, আমি Craftera Glow Bottle সম্পর্কে জানতে চাই`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe57] text-white px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 shadow-lg shadow-[#25D366]/20 hover:shadow-xl hover:shadow-[#25D366]/30 hover:scale-105 active:scale-95"
          >
            <MessageCircle size={18} />
            <span className="hidden sm:inline">WhatsApp করুন</span>
            <span className="sm:hidden">Chat</span>
          </a>
        </div>
      </header>

      {/* ═══ 3. HERO SECTION ═══ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#2C2724] via-[#3D352E] to-[#FDFBF7]">
        {/* Warm ambient glow */}
        <div className="absolute inset-0 bg-gradient-radial from-amber-900/20 via-transparent to-transparent" />
        <div className="relative max-w-6xl mx-auto px-4 py-12 sm:py-20 lg:py-24">
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
            {/* Text */}
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-[#E85D04]/10 border border-[#E85D04]/20 rounded-full px-4 py-1.5 mb-6 animate-fade-in-up">
                <Sparkles size={14} className="text-[#E85D04]" />
                <span className="text-sm font-semibold text-[#E85D04]">বাংলাদেশের প্রথম হ্যান্ড পেইন্টেড বোতল ল্যাম্প</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-4 animate-fade-in-up stagger-1" style={{ opacity: 0 }}>
                আপনার ঘরের কোণটাই হয়ে উঠুক
                <span className="block mt-1" style={{ color: '#8A9A5B' }}>সবচেয়ে মায়াবী জায়গা</span>
              </h2>
              <p className="text-[#C4B5A0] text-base sm:text-lg leading-relaxed mb-6 max-w-lg mx-auto lg:mx-0 animate-fade-in-up stagger-2" style={{ opacity: 0 }}>
                প্রতিটা ফুল আমার নিজের হাতে আঁকা। রিসাইকেলড গ্লাসের তৈরি, পরিবেশবান্ধব। শুধু লাইট না — এটা আর্ট।
              </p>

              {/* Countdown */}
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 mb-6 animate-fade-in-up stagger-3" style={{ opacity: 0 }}>
                <Clock size={16} className="text-[#FFD700]" />
                <span className="text-white/70 text-sm">অফার শেষ হতে:</span>
                <div className="flex gap-1.5">
                  {[
                    { val: countdown.days, label: 'দিন' },
                    { val: pad(countdown.hours), label: '' },
                    { val: pad(countdown.minutes), label: '' },
                    { val: pad(countdown.seconds), label: '' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <span className="bg-[#E85D04] text-white font-bold text-sm px-2 py-1 rounded-lg min-w-[36px] text-center">
                        {item.val}
                      </span>
                      {item.label && <span className="text-white/50 text-xs">{item.label}</span>}
                      {i < 1 && <span className="text-white/40">:</span>}
                    </div>
                  ))}
                  <div className="flex items-center gap-1.5">
                    <span className="text-white/40 text-xs ml-0.5">:</span>
                    <span className="bg-[#E85D04] text-white font-bold text-sm px-2 py-1 rounded-lg min-w-[36px] text-center">{pad(countdown.hours)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-white/40 text-xs ml-0.5">:</span>
                    <span className="bg-[#E85D04] text-white font-bold text-sm px-2 py-1 rounded-lg min-w-[36px] text-center">{pad(countdown.minutes)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-white/40 text-xs ml-0.5">:</span>
                    <span className="bg-[#E85D04] text-white font-bold text-sm px-2 py-1 rounded-lg min-w-[36px] text-center">{pad(countdown.seconds)}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={scrollToPricing}
                className="inline-flex items-center gap-2 bg-[#E85D04] hover:bg-[#d45200] text-white px-8 py-4 rounded-full text-lg font-bold transition-all duration-300 shadow-2xl shadow-[#E85D04]/30 hover:shadow-[#E85D04]/50 hover:scale-105 active:scale-95 animate-fade-in-up stagger-4"
                style={{ opacity: 0 }}
              >
                <Gift size={20} />
                আমার ৭৯৯ টাকার ল্যাম্পটি দেখি
                <ArrowRight size={18} />
              </button>

              {/* Trust badges */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 mt-8 animate-fade-in-up stagger-5" style={{ opacity: 0 }}>
                {[
                  { icon: <Truck size={16} />, text: 'COD সারা দেশে' },
                  { icon: <Shield size={16} />, text: '১ বছরের LED গ্যারান্টি' },
                  { icon: <Package size={16} />, text: 'ভাঙলে রিপ্লেসমেন্ট' },
                ].map((badge, i) => (
                  <div key={i} className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                    <span className="text-[#8A9A5B]">{badge.icon}</span>
                    <span className="text-white/80 text-sm font-medium">{badge.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Image */}
            <div className="flex-1 max-w-md lg:max-w-lg">
              <div className="relative animate-glow-pulse">
                <div className="absolute -inset-4 bg-gradient-to-br from-[#8A9A5B]/30 via-[#E85D04]/20 to-[#6B5B4D]/30 rounded-3xl blur-2xl" />
                <img
                  src="/images/hero-lamp.png"
                  alt="Craftera Glow Bottle - হাতে আঁকা বোতল ল্যাম্প"
                  className="relative w-full rounded-2xl shadow-2xl"
                  loading="eager"
                />
                {/* Floating badge */}
                <div className="absolute -bottom-3 -right-3 bg-[#E85D04] text-white rounded-2xl px-4 py-2 shadow-lg animate-float">
                  <p className="text-xs font-medium">শুরু থেকে</p>
                  <p className="text-xl font-bold">৫৯৯ টাকা</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 4. PROBLEM-AGITATION ═══ */}
      <section className="py-14 sm:py-20 bg-[#FDFBF7]">
        <div className="max-w-4xl mx-auto px-4">
          <div className="reveal">
            <div className="text-center mb-10">
              <span className="inline-block bg-red-50 text-red-600 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">😕 পরিচিত সমস্যা?</span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2C2724] leading-tight">
                দারাজের লাইট ১ মাসেই নষ্ট?
                <br />
                <span className="text-[#6B5B4D]">রুমটা খালি খালি লাগে?</span>
              </h2>
            </div>
            <div className="grid sm:grid-cols-3 gap-6">
              {[
                {
                  emoji: '💡',
                  title: 'ফ্যাক্টরি লাইট নষ্ট হয়ে যায়',
                  desc: 'চায়না থেকে আসা LED লাইট ১-২ মাসেই নষ্ট। রিপ্লেসমেন্ট নেই। টাকা বেকার।',
                },
                {
                  emoji: '🎨',
                  title: 'রুমে আভিজাত্য নেই',
                  desc: 'সস্তা প্লাস্টিক লাইটে রুমের সৌন্দর্য বাড়ে না। বরং আরো সস্তা লাগে।',
                },
                {
                  emoji: '🛡️',
                  title: 'গ্যারান্টি নেই',
                  desc: 'অনলাইনে কিনলে ভাঙলে কেউ দায়ী না। কাস্টমার সার্ভিস পাওয়া দায়।',
                },
              ].map((item, i) => (
                <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-[#C4B5A0]/20 text-center hover:shadow-md transition-shadow">
                  <div className="text-4xl mb-3">{item.emoji}</div>
                  <h3 className="text-lg font-bold text-[#2C2724] mb-2">{item.title}</h3>
                  <p className="text-[#8B7E74] text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 5. SOLUTION / BENEFITS ═══ */}
      <section className="py-14 sm:py-20 bg-[#F5F0E8]">
        <div className="max-w-6xl mx-auto px-4">
          <div className="reveal">
            <div className="text-center mb-12">
              <span className="inline-block bg-[#8A9A5B]/10 text-[#8A9A5B] text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                <Palette size={14} className="inline mr-1" /> সমাধান
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2C2724] mb-3">
                পরিচয় করিয়ে দিচ্ছি <span className="gradient-text">Craftera Glow Bottle</span>
              </h2>
              <p className="text-[#8B7E74] text-lg max-w-2xl mx-auto">
                প্রতিটা পিস অনন্য — কারণ হাতে আঁকা। মেশিনের কপি না, শিল্পের সৃষ্টি।
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: <Palette size={28} />,
                  color: 'bg-purple-50 text-purple-600',
                  title: 'শুধু লাইট না, এটা আর্ট',
                  desc: 'প্রতিটা ফুল আমার নিজের হাতে আঁকা। দুইটা পিস একই হবে না — কারণ আসল আর্ট কপি হয় না।',
                },
                {
                  icon: <Plug size={28} />,
                  color: 'bg-blue-50 text-blue-600',
                  title: 'পেরেক ছাড়াই সাজান',
                  desc: 'যেকোনো টেবিল, শেলফ, বা বেডসাইডে রাখুন। কোনো ইনস্টলেশন লাগবে না। USB বা Battery দুইটাতেই চলে।',
                },
                {
                  icon: <Zap size={28} />,
                  color: 'bg-amber-50 text-amber-600',
                  title: 'USB + Battery ডুয়াল',
                  desc: 'USB কেবল দিয়ে চালান বা চার্জ করে পোর্টেবল হিসেবে ব্যবহার করুন। ২-৩ ঘন্টায় ফুল চার্জ।',
                },
                {
                  icon: <Clock size={28} />,
                  color: 'bg-green-50 text-green-600',
                  title: '৫০,০০০ ঘন্টা লাইফ',
                  desc: 'হাই-কোয়ালিটি LED ফেয়ারি লাইট ব্যবহার করা হয়। অন্ধকারে ম্যাজিকের মতো জ্বলে।',
                },
              ].map((item, i) => (
                <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-[#C4B5A0]/20 product-card">
                  <div className={`w-14 h-14 ${item.color} rounded-xl flex items-center justify-center mb-4`}>
                    {item.icon}
                  </div>
                  <h3 className="text-lg font-bold text-[#2C2724] mb-2">{item.title}</h3>
                  <p className="text-[#8B7E74] text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Featured product image */}
            <div className="mt-12 reveal">
              <div className="relative max-w-2xl mx-auto rounded-2xl overflow-hidden shadow-xl">
                <img
                  src="/images/product-featured.png"
                  alt="Craftera Glow Bottle Featured"
                  className="w-full"
                  loading="lazy"
                />
                <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2">
                  <p className="text-xs text-[#8B7E74]">আপনি পাচ্ছেন</p>
                  <p className="text-sm font-bold text-[#2C2724]">হাতে আঁকা ফুল + LED ফেয়ারি লাইট + USB কেবল</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 6. SOCIAL PROOF ═══ */}
      <section className="py-14 sm:py-20 bg-[#FDFBF7]">
        <div className="max-w-6xl mx-auto px-4">
          <div className="reveal">
            <div className="text-center mb-12">
              <span className="inline-block bg-[#E85D04]/10 text-[#E85D04] text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                <ThumbsUp size={14} className="inline mr-1" /> কাস্টমার রিভিউ
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2C2724] mb-3">
                গত মাসে <span className="text-[#E85D04]">২৭ জন আপু</span> নিয়েছে
              </h2>
              <p className="text-[#8B7E74]">আমাদের কাস্টমারদের অনুভূতি</p>
            </div>

            {/* Testimonials */}
            <div className="grid sm:grid-cols-3 gap-6 mb-10">
              {testimonials.map((t, i) => (
                <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-[#C4B5A0]/20 product-card">
                  <div className="flex gap-0.5 mb-3">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} size={16} className="fill-[#FFD700] text-[#FFD700]" />
                    ))}
                  </div>
                  <p className="text-[#2C2724] text-sm leading-relaxed mb-4">"{t.text}"</p>
                  <div className="flex items-center gap-3 pt-4 border-t border-[#C4B5A0]/20">
                    <div className="w-10 h-10 rounded-full bg-[#8A9A5B]/10 flex items-center justify-center text-[#8A9A5B] font-bold text-sm">
                      {t.name[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-[#2C2724] text-sm">{t.name}</p>
                      <p className="text-xs text-[#8B7E74]">{t.area}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Lifestyle images */}
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="relative rounded-2xl overflow-hidden shadow-md product-card">
                <img
                  src="/images/lifestyle-1.png"
                  alt="Craftera Glow Bottle in bedroom"
                  className="w-full h-64 sm:h-72 object-cover"
                  loading="lazy"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                  <p className="text-white text-sm font-medium">🛏️ বেডরুমে রোমান্টিক অ্যাম্বিয়েন্স</p>
                </div>
              </div>
              <div className="relative rounded-2xl overflow-hidden shadow-md product-card">
                <img
                  src="/images/lifestyle-2.png"
                  alt="Craftera Glow Bottle in living room"
                  className="w-full h-64 sm:h-72 object-cover"
                  loading="lazy"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                  <p className="text-white text-sm font-medium">🪴 লিভিং রুমে আর্টিস্টিক টাচ</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 7. PRICING SECTION ═══ */}
      <section id="pricing" ref={pricingRef} className="py-14 sm:py-20 bg-[#F5F0E8] scroll-mt-32">
        <div className="max-w-6xl mx-auto px-4">
          <div className="reveal">
            <div className="text-center mb-4">
              <span className="inline-block bg-[#E85D04]/10 text-[#E85D04] text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                💰 প্রাইসিং
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2C2724] mb-3">
                আপনার <span className="gradient-text">সাইজ বেছে নিন</span>
              </h2>
              <p className="text-[#8B7E74] text-base">সব প্রাইসে ফ্রি ডেলিভারি অফার চলছে!</p>
            </div>

            {/* Scarcity notice */}
            <div className="max-w-md mx-auto bg-[#E85D04]/5 border border-[#E85D04]/20 rounded-xl p-4 mb-10 text-center">
              <p className="text-sm text-[#2C2724] font-medium">
                🎨 হাতে আঁকা বলে মাসে মাত্র ৩০ পিস বানাতে পারি।
              </p>
              <p className="text-[#E85D04] font-bold text-lg mt-1">এই সপ্তাহে আর মাত্র ৭ পিস বাকি!</p>
            </div>

            {/* Product Cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 items-start max-w-5xl mx-auto">
              {products.filter(p => p.id !== '7inch').map((product) => (
                <div
                  key={product.id}
                  className={`relative bg-white rounded-2xl p-6 shadow-md product-card ${
                    product.isBestValue
                      ? 'border-3 border-[#E85D04] best-value-card sm:ring-4 sm:ring-[#E85D04]/20'
                      : 'border border-[#C4B5A0]/30'
                  }`}
                >
                  {/* Badges */}
                  {product.badge && (
                    <div className={`absolute -top-3 left-1/2 -translate-x-1/2 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-md ${
                      product.isBestValue ? 'bg-[#E85D04]' : 'bg-[#8A9A5B]'
                    }`}>
                      {product.badge}
                    </div>
                  )}

                  {/* Product image placeholder */}
                  <div className="w-full h-40 bg-gradient-to-b from-[#F5F0E8] to-[#EDE6D8] rounded-xl mb-4 flex items-center justify-center overflow-hidden">
                    <img
                      src={product.id === 'combo' ? '/images/product-sizes.png' : '/images/hero-lamp.png'}
                      alt={product.size}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>

                  <div className="text-center">
                    {product.label && (
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full mb-2 inline-block ${
                        product.isBestValue ? 'bg-[#E85D04]/10 text-[#E85D04]' : 'bg-[#8A9A5B]/10 text-[#8A9A5B]'
                      }`}>
                        {product.label}
                      </span>
                    )}
                    <h3 className="text-lg font-bold text-[#2C2724] mb-1">{product.size}</h3>
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <span className="text-3xl font-bold text-[#E85D04]">{product.price}</span>
                      <span className="text-[#8B7E74] text-sm">টাকা</span>
                    </div>
                    {product.id === 'combo' && (
                      <p className="text-xs text-[#8B7E74] mb-3 line-through">আসল মূল্য: ১৩৯৮ টাকা</p>
                    )}
                    {product.id === '8inch' && (
                      <p className="text-xs text-[#8B7E74] mb-3">মাত্র ১২৯৯ টাকার উপরে ফ্রি ডেলিভারি</p>
                    )}

                    <button
                      onClick={() => openOrder(product)}
                      className={`w-full py-3 rounded-xl font-bold text-sm transition-all duration-200 hover:scale-105 active:scale-95 ${
                        product.isBestValue
                          ? 'bg-[#E85D04] hover:bg-[#d45200] text-white shadow-lg shadow-[#E85D04]/30'
                          : 'bg-[#6B5B4D] hover:bg-[#5A4C40] text-white shadow-lg shadow-[#6B5B4D]/20'
                      }`}
                    >
                      অর্ডার করি 🛒
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Delivery info */}
            <div className="mt-10 max-w-lg mx-auto text-center">
              <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-[#8B7E74]">
                <span className="flex items-center gap-1"><Truck size={14} /> ঢাকার মধ্যে: ৮০ টাকা</span>
                <span>|</span>
                <span className="flex items-center gap-1"><Truck size={14} /> ঢাকার বাইরে: ১২০ টাকা</span>
                <span>|</span>
                <span className="flex items-center gap-1 text-[#8A9A5B] font-semibold"><Truck size={14} /> ১২৯৯+ ফ্রি!</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 8. RISK REVERSAL ═══ */}
      <section className="py-14 sm:py-20 bg-[#FDFBF7]">
        <div className="max-w-4xl mx-auto px-4">
          <div className="reveal">
            <div className="text-center mb-10">
              <div className="w-20 h-20 bg-[#8A9A5B]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Shield size={40} className="text-[#8A9A5B]" />
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2C2724] mb-3">
                আপনার <span className="gradient-text">রিস্ক ০%</span>
              </h2>
              <p className="text-[#8B7E74] text-lg max-w-xl mx-auto">
                আমরা আমাদের প্রোডাক্টে এতটা আত্মবিশ্বাসী যে আপনাকে কোনো ঝুঁকি নিতে হবে না।
              </p>
            </div>
            <div className="grid sm:grid-cols-3 gap-6">
              {[
                {
                  title: 'ডেলিভারিতে ভাঙলে ফ্রি রিপ্লেসমেন্ট',
                  desc: 'স্পেশাল প্যাকেজিং সহ পৌঁছানো হয়। তাও ভাঙলে ফ্রি নতুনটা পাবেন।',
                },
                {
                  title: '৭ দিনে ১০০% রিফান্ড',
                  desc: 'পছন্দ না হলে কোনো প্রশ্ন ছাড়াই ৭ দিনে পুরো টাকা ফেরত।',
                },
                {
                  title: '১ বছরের LED ওয়ারেন্টি',
                  desc: 'LED লাইট যেকোনো সময় নষ্ট হলে ফ্রি রিপ্লেসমেন্ট।',
                },
              ].map((item, i) => (
                <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-[#C4B5A0]/20 text-center">
                  <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 size={24} className="text-green-600" />
                  </div>
                  <h3 className="text-base font-bold text-[#2C2724] mb-2">{item.title}</h3>
                  <p className="text-[#8B7E74] text-sm">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 9. HOW TO ORDER ═══ */}
      <section className="py-14 sm:py-20 bg-[#F5F0E8]">
        <div className="max-w-4xl mx-auto px-4">
          <div className="reveal">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2C2724] mb-3">
                অর্ডার করা <span className="gradient-text">অনেক সহজ</span>
              </h2>
            </div>
            <div className="grid sm:grid-cols-3 gap-8">
              {[
                {
                  step: '১',
                  title: 'সাইজ বাছুন',
                  desc: 'আপনার পছন্দের সাইজটি সিলেক্ট করুন — ৫", ৮" বা ১২" ইঞ্চি।',
                  icon: <Package size={28} />,
                },
                {
                  step: '২',
                  title: 'WhatsApp এ অর্ডার করুন',
                  desc: '"অর্ডার করি" বাটনে ক্লিক করুন। ফর্ম পূরণ করলেই WhatsApp এ মেসেজ যাবে।',
                  icon: <MessageCircle size={28} />,
                },
                {
                  step: '৩',
                  title: 'হোম ডেলিভারি নিন',
                  desc: '১-৩ দিনে আপনার দোরগোড়ায় পৌঁছে যাবে। ক্যাশ অন ডেলিভারি!',
                  icon: <Truck size={28} />,
                },
              ].map((item, i) => (
                <div key={i} className="relative text-center">
                  {i < 2 && (
                    <div className="hidden sm:block absolute top-14 left-[60%] w-[80%] border-t-2 border-dashed border-[#C4B5A0]/40" />
                  )}
                  <div className="relative z-10 w-16 h-16 bg-[#6B5B4D] text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-[#6B5B4D]/20">
                    {item.icon}
                  </div>
                  <div className="text-[#E85D04] font-bold text-lg mb-1">Step {item.step}</div>
                  <h3 className="text-lg font-bold text-[#2C2724] mb-2">{item.title}</h3>
                  <p className="text-[#8B7E74] text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 10. FAQ ACCORDION ═══ */}
      <section className="py-14 sm:py-20 bg-[#FDFBF7]">
        <div className="max-w-3xl mx-auto px-4">
          <div className="reveal">
            <div className="text-center mb-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#2C2724] mb-3">
                সচরাচর জিজ্ঞাসা <span className="gradient-text">(FAQ)</span>
              </h2>
            </div>
            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl border border-[#C4B5A0]/20 overflow-hidden shadow-sm"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-[#F5F0E8]/50 transition-colors"
                  >
                    <span className="font-semibold text-[#2C2724] pr-4">{faq.q}</span>
                    {openFaq === i ? (
                      <ChevronUp size={20} className="text-[#8A9A5B] shrink-0" />
                    ) : (
                      <ChevronDown size={20} className="text-[#8B7E74] shrink-0" />
                    )}
                  </button>
                  {openFaq === i && (
                    <div className="px-6 pb-4 text-[#8B7E74] text-sm leading-relaxed border-t border-[#C4B5A0]/20 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ 11. FINAL CTA ═══ */}
      <section className="py-14 sm:py-20 bg-gradient-to-br from-[#2C2724] via-[#3D352E] to-[#6B5B4D] relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/images/hero-lamp.png')] bg-center bg-cover opacity-10" />
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <div className="reveal">
            <div className="inline-flex items-center gap-2 bg-[#E85D04]/20 border border-[#E85D04]/30 rounded-full px-4 py-1.5 mb-6">
              <Zap size={14} className="text-[#FFD700] animate-pulse" />
              <span className="text-sm font-semibold text-[#FFD700]">সীমিত স্টক — এখনই অর্ডার করুন</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight mb-4">
              আপনার ঘরের কোণটাই হয়ে উঠুক
              <br />
              <span style={{ color: '#8A9A5B' }}>সবচেয়ে মায়াবী জায়গা</span>
            </h2>
            <p className="text-[#C4B5A0] text-lg mb-3">
              হাতে আঁকা বলে মাসে মাত্র ৩০ পিস বানাতে পারি।
            </p>
            <p className="text-[#E85D04] font-bold text-2xl mb-8 animate-bounce-subtle">
              এই সপ্তাহে আর মাত্র ৭ পিস বাকি!
            </p>
            <button
              onClick={() => openOrder(products[2])}
              className="inline-flex items-center gap-3 bg-[#25D366] hover:bg-[#1ebe57] text-white px-10 py-5 rounded-full text-xl font-bold transition-all duration-300 shadow-2xl shadow-[#25D366]/30 hover:shadow-[#25D366]/50 hover:scale-105 active:scale-95"
            >
              <MessageCircle size={24} />
              WhatsApp এ অর্ডার করি
              <ArrowRight size={20} />
            </button>
            <p className="mt-4 text-white/50 text-sm">ক্যাশ অন ডেলিভারি • সারা বাংলাদেশে ডেলিভারি</p>
          </div>
        </div>
      </section>

      {/* ═══ 12. FOOTER ═══ */}
      <footer className="bg-[#2C2724] text-[#C4B5A0] pt-12 pb-20 sm:pb-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid sm:grid-cols-3 gap-8 mb-10">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-full bg-[#8A9A5B]/20 flex items-center justify-center">
                  <Leaf size={22} className="text-[#8A9A5B]" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg">Craftera</h3>
                  <p className="text-xs text-[#8B7E74]">Handmade with Heart</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed">
                হাতে আঁকা বোতল ল্যাম্প। পরিবেশবান্ধব, রিসাইকেলড গ্লাস। বাংলাদেশের প্রথম হ্যান্ড পেইন্টেড বোতল ল্যাম্প ব্র্যান্ড।
              </p>
            </div>
            {/* Contact */}
            <div>
              <h3 className="text-white font-semibold mb-4">যোগাযোগ</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-2">
                  <Phone size={14} />
                  <a href="tel:+8801873711726" className="hover:text-white transition-colors">০১৮৭৩-৭১১৭২৬</a>
                </li>
                <li className="flex items-center gap-2">
                  <MessageCircle size={14} />
                  <a href={`${WHATSAPP_BASE}?text=আসসালামু আলাইকুম`} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                    WhatsApp
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <span>📧</span>
                  <a href="mailto:bdcraftera@gmail.com" className="hover:text-white transition-colors">bdcraftera@gmail.com</a>
                </li>
              </ul>
            </div>
            {/* Info */}
            <div>
              <h3 className="text-white font-semibold mb-4">তথ্য</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <span>🌐</span>
                  <span>craftera.bd</span>
                </li>
                <li className="flex items-center gap-2">
                  <Truck size={14} />
                  <span>পেমেন্ট: ক্যাশ অন ডেলিভারি</span>
                </li>
                <li className="flex items-center gap-2">
                  <span>📘</span>
                  <a
                    href="https://www.facebook.com/craftera.bd.official"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Facebook Page
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-6 text-center text-xs text-white/30">
            <p>© ২০২৫ Craftera BD. Handmade with Heart. Crafted to Last.</p>
          </div>
        </div>
      </footer>

      {/* ═══ FLOATING WHATSAPP BUTTON ═══ */}
      <a
        href={`${WHATSAPP_BASE}?text=আসসালামু আলাইকুম, আমি Craftera Glow Bottle অর্ডার করতে চাই`}
        target="_blank"
        rel="noopener noreferrer"
        className="whatsapp-float bottom-6 right-6 w-16 h-16 bg-[#25D366] hover:bg-[#1ebe57] text-white rounded-full flex items-center justify-center shadow-2xl shadow-[#25D366]/40 transition-all duration-300 hover:scale-110 active:scale-95 group"
      >
        <div className="absolute inset-0 rounded-full bg-[#25D366] animate-pulse-ring" />
        <MessageCircle size={28} className="relative z-10" />
      </a>

      {/* ═══ STICKY ORDER BAR (Mobile) ═══ */}
      {showStickyBar && (
        <div className="fixed bottom-0 left-0 right-0 z-50 sm:hidden slide-up-enter">
          <div className="bg-white/95 backdrop-blur-md border-t border-[#C4B5A0]/30 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#8B7E74]">বেস্ট সেলার</p>
              <p className="font-bold text-[#2C2724]">৮ ইঞ্চি — <span className="text-[#E85D04]">৭৯৯ টাকা</span></p>
            </div>
            <button
              onClick={() => openOrder(products[2])}
              className="bg-[#E85D04] hover:bg-[#d45200] text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg transition-all active:scale-95"
            >
              অর্ডার করি 🛒
            </button>
          </div>
          {/* Spacer for floating WhatsApp */}
          <div className="h-16" />
        </div>
      )}

      {/* ═══ ORDER MODAL ═══ */}
      {orderModal && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center" onClick={closeOrder}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div
            className="relative bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-white rounded-t-3xl sm:rounded-t-none px-6 py-4 border-b border-[#C4B5A0]/20 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-[#2C2724]">অর্ডার করুন</h3>
                <p className="text-sm text-[#8B7E74]">{selectedProduct.size} — {selectedProduct.price} টাকা</p>
              </div>
              <button
                onClick={closeOrder}
                className="w-10 h-10 rounded-full bg-[#F5F0E8] flex items-center justify-center hover:bg-[#EDE6D8] transition-colors"
              >
                <X size={20} className="text-[#6B5B4D]" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-6 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-[#2C2724] mb-1.5">আপনার নাম *</label>
                <input
                  type="text"
                  placeholder="পুরো নাম লিখুন"
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-[#C4B5A0] bg-[#FDFBF7] text-[#2C2724] placeholder-[#C4B5A0] focus:outline-none focus:ring-2 focus:ring-[#8A9A5B]/50 focus:border-[#8A9A5B] transition-all"
                />
                {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-semibold text-[#2C2724] mb-1.5">ফোন নম্বর *</label>
                <input
                  type="tel"
                  placeholder="০১XXXXXXXXX"
                  value={formData.phone}
                  onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-[#C4B5A0] bg-[#FDFBF7] text-[#2C2724] placeholder-[#C4B5A0] focus:outline-none focus:ring-2 focus:ring-[#8A9A5B]/50 focus:border-[#8A9A5B] transition-all"
                />
                {formErrors.phone && <p className="text-red-500 text-xs mt-1">{formErrors.phone}</p>}
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-semibold text-[#2C2724] mb-1.5">সম্পূর্ণ ঠিকানা *</label>
                <textarea
                  placeholder="বাড়ি নং, রোড, এলাকা, উপজেলা"
                  value={formData.address}
                  onChange={(e) => setFormData((p) => ({ ...p, address: e.target.value }))}
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-[#C4B5A0] bg-[#FDFBF7] text-[#2C2724] placeholder-[#C4B5A0] focus:outline-none focus:ring-2 focus:ring-[#8A9A5B]/50 focus:border-[#8A9A5B] transition-all resize-none"
                />
                {formErrors.address && <p className="text-red-500 text-xs mt-1">{formErrors.address}</p>}
              </div>

              {/* Area */}
              <div>
                <label className="block text-sm font-semibold text-[#2C2724] mb-1.5">ডেলিভারি এরিয়া</label>
                <select
                  value={formData.area}
                  onChange={(e) => setFormData((p) => ({ ...p, area: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-[#C4B5A0] bg-[#FDFBF7] text-[#2C2724] focus:outline-none focus:ring-2 focus:ring-[#8A9A5B]/50 focus:border-[#8A9A5B] transition-all"
                >
                  <option value="ঢাকার মধ্যে">ঢাকার মধ্যে (৮০ টাকা)</option>
                  <option value="ঢাকার বাইরে">ঢাকার বাইরে (১২০ টাকা)</option>
                </select>
              </div>

              {/* Selected Product */}
              <div className="bg-[#F5F0E8] rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#8B7E74]">সিলেক্টেড প্রোডাক্ট</p>
                  <p className="font-bold text-[#2C2724]">{formData.size} Glow Bottle</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-[#E85D04]">{selectedProduct.price} টাকা</p>
                  {formData.area === 'ঢাকার মধ্যে' && selectedProduct.price < 1299 && (
                    <p className="text-xs text-[#8B7E74]">+ ডেলিভারি: ৮০ টাকা</p>
                  )}
                  {formData.area === 'ঢাকার বাইরে' && selectedProduct.price < 1299 && (
                    <p className="text-xs text-[#8B7E74]">+ ডেলিভারি: ১২০ টাকা</p>
                  )}
                  {selectedProduct.price >= 1299 && (
                    <p className="text-xs text-[#8A9A5B] font-semibold">ফ্রি ডেলিভারি!</p>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-[#C4B5A0]/20">
              <button
                onClick={submitOrder}
                className="w-full flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#1ebe57] text-white py-4 rounded-xl font-bold text-lg transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-[#25D366]/30"
              >
                <MessageCircle size={22} />
                WhatsApp এ অর্ডার পাঠান
              </button>
              <p className="text-center text-xs text-[#8B7E74] mt-2">
                ক্যাশ অন ডেলিভারি • কোনো অগ্রিম টাকা নেই
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
