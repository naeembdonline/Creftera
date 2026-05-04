'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { MessageCircle, CheckCircle2 } from 'lucide-react'

export default function Hero({ onOrder }: { onOrder: (product: { id: string, label: string, price: number }) => void }) {
  const [countdown, setCountdown] = useState({ days: '00', hours: '00', mins: '00', secs: '00' })

  useEffect(() => {
    const cdKey = 'crafteraOfferEnd'
    let offerEnd: Date
    
    const stored = localStorage.getItem(cdKey)
    if (stored) {
      offerEnd = new Date(stored)
      if (offerEnd <= new Date()) {
        offerEnd = new Date(Date.now() + 48 * 60 * 60 * 1000)
        localStorage.setItem(cdKey, offerEnd.toISOString())
      }
    } else {
      offerEnd = new Date(Date.now() + 48 * 60 * 60 * 1000)
      localStorage.setItem(cdKey, offerEnd.toISOString())
    }

    const timer = setInterval(() => {
      const diff = offerEnd.getTime() - Date.now()
      if (diff <= 0) {
        const nextEnd = new Date(Date.now() + 48 * 60 * 60 * 1000)
        localStorage.setItem(cdKey, nextEnd.toISOString())
        offerEnd = nextEnd
      }

      const days = Math.floor(diff / 86400000)
      const hours = Math.floor((diff % 86400000) / 3600000)
      const mins = Math.floor((diff % 3600000) / 60000)
      const secs = Math.floor((diff % 60000) / 1000)

      setCountdown({
        days: days.toString().padStart(2, '0'),
        hours: hours.toString().padStart(2, '0'),
        mins: mins.toString().padStart(2, '0'),
        secs: secs.toString().padStart(2, '0')
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  return (
    <section className="relative overflow-hidden min-h-[92vh] flex items-end sm:items-center bg-[#1a1510]">
      {/* Background elements */}
      <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=%270 0 256 256%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.65%27 numOctaves=%274%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E')" }}></div>
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 30% 20%,rgba(232,93,4,.06) 0%,transparent 50%),radial-gradient(ellipse at 80% 80%,rgba(138,154,91,.04) 0%,transparent 45%)" }}></div>
      <div className="absolute top-0 left-0 w-1/2 h-full opacity-[0.035]" style={{ background: "linear-gradient(90deg,rgba(255,200,100,1),transparent)" }}></div>

      <div className="relative w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-0">
        <div className="grid lg:grid-cols-12 gap-6 lg:gap-0 items-start lg:items-end">
          
          {/* LEFT: Story Hook */}
          <div className="lg:col-span-4 lg:pr-8 lg:pb-6 order-2 lg:order-1 reveal">
            <div className="inline-flex items-center gap-2 mb-5 bg-white/[0.03] border border-white/[0.06] rounded-full px-4 py-2">
              <span className="w-2 h-2 rounded-full bg-brand-sage animate-pulse"></span>
              <span className="text-brand-beige text-[11px] font-medium tracking-wide opacity-50">শিল্পীর হাতে তৈরি · Batch #০৭</span>
            </div>

            <div className="animate-diary-float bg-white/[0.03] backdrop-blur-sm border border-white/[0.06] rounded-2xl p-5 sm:p-6 max-w-sm relative">
              <div className="absolute left-4 top-6 bottom-6 w-px bg-brand-beige/5"></div>
              <p className="text-brand-beige opacity-30 text-[11px] font-medium mb-3 pl-3 sm:pl-6 tracking-wide">— আমাদের ডায়েরি থেকে</p>
              <p className="text-brand-beige opacity-70 text-[15px] leading-[1.8] pl-3 sm:pl-6 italic">
                "প্রথম বোতলটা আঁকতে গিয়ে বুঝলাম — এটা শুধু লাইট না। এটা কারো রুমের কোণায় বসবে, কারো অন্ধকার কাটাবে।"
              </p>
              <div className="mt-4 pl-3 sm:pl-6 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-brand-sage/15 flex items-center justify-center text-brand-sage text-xs font-bold">C</div>
                <div>
                  <p className="text-brand-beige opacity-50 text-xs font-semibold">Craftera Studio</p>
                  <p className="text-brand-beige opacity-25 text-[10px]">ঢাকা, ২০২৫</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 mt-5 lg:hidden">
              <span className="text-white opacity-25 text-[11px]">🚚 COD</span>
              <span className="text-white opacity-15">·</span>
              <span className="text-white opacity-25 text-[11px]">📦 রিপ্লেসমেন্ট</span>
            </div>
          </div>

          {/* CENTER: Image */}
          <div className="lg:col-span-5 order-1 lg:order-2 -mx-4 sm:-mx-2 lg:mx-0 lg:-mt-4">
            <div className="relative reveal">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-amber-500/[0.08] rounded-full blur-[80px]"></div>
              
              <div className="relative clip-organic overflow-hidden shadow-2xl border border-white/5">
                <Image 
                  src="/images/hero-lamp.png" 
                  alt="Craftera ৮ ইঞ্চি Glow Bottle" 
                  width={600} 
                  height={600} 
                  priority
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-amber-900/10"></div>
              </div>

              <div className="absolute -bottom-3 right-4 sm:right-8 bg-brand-orange text-white rounded-lg px-4 py-2.5 shadow-xl rotate-[2deg] z-10">
                <p className="text-[9px] font-medium opacity-60 uppercase tracking-wider">শুরু থেকে</p>
                <p className="text-xl font-bold -mt-0.5 leading-none">৫৯৯ টাকা</p>
              </div>

              <div className="absolute -top-2 left-6 sm:left-10 bg-brand-dark/90 backdrop-blur-sm border border-white/10 text-white rounded-lg px-3 py-2 text-[10px] font-medium shadow-lg z-10 flex items-center gap-1.5 -rotate-[1.5deg]">
                <span className="w-4 h-4 rounded-full bg-brand-sage/20 flex items-center justify-center text-[10px]">🖌</span>
                হাতে আঁকা · unique
              </div>
            </div>
          </div>

          {/* RIGHT: CTA */}
          <div className="lg:col-span-3 lg:pl-6 lg:pb-6 order-3 reveal">
            <div className="w-8 h-px bg-brand-sage/40 mb-6"></div>
            <h1 className="text-[28px] sm:text-[36px] lg:text-[44px] font-bold text-white leading-[1.2] mb-4 tracking-tight">
              ঘর সাজাতে আর গিফটে দিন<br />
              <span className="text-brand-sage/90">হাতে আঁকা মায়াবী আলো</span><br />
              যা মন ভালো করে দেয়
            </h1>

            <p className="text-brand-beige opacity-65 text-sm sm:text-base leading-relaxed mb-6 max-w-[300px]">
              প্রতিটি বোতল শিল্পীর হাতে আঁকা। দিনে সুন্দর décor, রাতে soft warm glow। গিফট হিসেবেও স্মরণীয়, নিজের রুমেও cozy অনুভূতি।
            </p>

            <div className="mb-6">
              <div className="flex items-baseline gap-1.5 mb-1">
                <span className="text-white font-bold text-2xl">৫৯৯</span>
                <span className="text-brand-beige opacity-40 text-sm">টাকা থেকে শুরু</span>
              </div>
              <p className="text-brand-sage font-medium text-xs flex items-center gap-1.5">
                <CheckCircle2 size={14} /> আজ অর্ডার করলে ডেলিভারি ফ্রি (১২৯৯+ অর্ডারে)
              </p>
            </div>

            {/* Countdown */}
            <div className="mb-6">
              <div className="inline-flex items-center gap-2.5 bg-white/[0.03] border border-white/[0.05] rounded-xl px-4 py-2.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-orange opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-brand-orange"></span>
                </span>
                <span className="text-white opacity-30 text-[10px] font-medium">অফার শেষ</span>
                <div className="flex gap-1 items-center text-[11px] font-bold font-mono">
                  <span className="bg-white/[0.07] text-white opacity-80 px-1.5 py-0.5 rounded min-w-[24px] text-center">{countdown.days}</span>
                  <span className="text-white opacity-15 text-[9px]">:</span>
                  <span className="bg-white/[0.07] text-white opacity-80 px-1.5 py-0.5 rounded min-w-[24px] text-center">{countdown.hours}</span>
                  <span className="text-white opacity-15 text-[9px]">:</span>
                  <span className="bg-white/[0.07] text-white opacity-80 px-1.5 py-0.5 rounded min-w-[24px] text-center">{countdown.mins}</span>
                  <span className="text-white opacity-15 text-[9px]">:</span>
                  <span className="bg-brand-orange/70 text-white px-1.5 py-0.5 rounded min-w-[24px] text-center">{countdown.secs}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 mb-6">
              <a href="#pricing" className="group relative flex items-center justify-center gap-2 bg-brand-orange hover:bg-orange-600 text-white px-6 py-3.5 rounded-xl text-sm font-bold transition-all duration-300 shadow-lg shadow-brand-orange/20 hover:scale-[1.02] active:scale-[0.98] w-full overflow-hidden">
                <span className="relative">এখনই অর্ডার করুন</span>
                <span className="relative text-lg leading-none">→</span>
              </a>
              <a 
                href="https://wa.me/8801873711726" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center justify-center gap-2 text-brand-beige/50 hover:text-white border border-white/[0.06] hover:bg-white/[0.03] px-5 py-3 rounded-xl text-[13px] font-medium transition-all w-full"
              >
                <MessageCircle size={16} className="text-brand-whatsapp" />
                real ছবি দেখুন
              </a>
            </div>

            <div className="hidden lg:flex items-center gap-4">
              <span className="text-white opacity-20 text-[11px]">🚚 COD সারা দেশে</span>
              <span className="text-white opacity-10">·</span>
              <span className="text-white opacity-20 text-[11px]">📦 ভাঙলে রিপ্লেসমেন্ট</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-brand-cream to-transparent"></div>
    </section>
  )
}
