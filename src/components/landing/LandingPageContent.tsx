'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { MessageCircle, Phone, ChevronDown, ShieldCheck, Truck, RotateCcw, HelpCircle, LayoutDashboard, Sparkles } from 'lucide-react'
import Hero from './Hero'
import Pricing from './Pricing'
import OrderModal from './OrderModal'

export default function LandingPageContent() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<{ id: string, label: string, price: number } | null>(null)
  const [activeFaq, setActiveFaq] = useState<number | null>(null)
  const [showStickyBar, setShowStickyBar] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      // Reveal animations
      const reveals = document.querySelectorAll('.reveal')
      reveals.forEach(el => {
        const rect = el.getBoundingClientRect()
        if (rect.top < window.innerHeight * 0.9) {
          el.classList.add('visible')
        }
      })

      // Sticky bar logic
      if (window.innerWidth < 768) {
        const pricing = document.getElementById('pricing')
        if (pricing) {
          const rect = pricing.getBoundingClientRect()
          setShowStickyBar(rect.top < window.innerHeight && rect.bottom > 0)
        }
      } else {
        setShowStickyBar(false)
      }
    }

    window.addEventListener('scroll', handleScroll)
    handleScroll() // Initial check
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleOrder = (product: { id: string, label: string, price: number }) => {
    setSelectedProduct(product)
    setIsModalOpen(true)
  }

  const faqs = [
    { q: 'ভেঙে গেলে কী হবে?', a: 'ডেলিভারির সময় পণ্য ভাঙা বা damage পাওয়া গেলে আমাদের WhatsApp-এ ছবি/video পাঠান। আমরা দ্রুত replacement support দেব।' },
    { q: 'Cash on Delivery আছে?', a: 'হ্যাঁ, সারা বাংলাদেশে Cash on Delivery available। আগে টাকা দিতে হবে না।' },
    { q: 'লাইট নষ্ট হলে কী হবে?', a: 'Craftera Glow Bottle-এ কোনো LED issue হলে WhatsApp-এ জানালেই আমরা দ্রুত guide করব।' },
    { q: 'Custom design বা নাম লেখা যায়?', a: 'কিছু design custom করা যায়। আপনার idea বা নাম WhatsApp-ে পাঠালে আমরা confirm করে দেব।' },
    { q: 'এটা কি charge দেওয়া যায়?', a: 'না, এটা chargeable না। Craftera Glow Bottle ব্যাটারি দিয়ে চলে। ব্যাটারি শেষ হলে নতুন ব্যাটারি লাগালেই আবার ব্যবহার করা যায়।' },
    { q: 'ডেলিভারি কতদিনে পাব?', a: 'ঢাকার ভিতরে সাধারণত ১–৩ দিন, ঢাকার বাইরে সাধারণত ৩–৫ working days লাগে।' },
    { q: 'Product ছবির মতোই হবে?', a: 'প্রতিটি piece হাতে আঁকা, তাই design-এ সামান্য natural variation থাকবে। তবে order করার আগে চাইলে real ছবি/video WhatsApp-এ দেখে নিতে পারবেন।' }
  ]

  return (
    <div className="font-['Hind_Siliguri',_sans-serif] bg-brand-cream text-brand-dark overflow-x-hidden">
      
      {/* 1. STICKY ANNOUNCEMENT BAR */}
      <div className="sticky top-0 z-50 bg-brand-brown text-brand-cream text-center py-2.5 px-4 text-[13px] sm:text-sm font-medium">
        <span className="inline-flex items-center gap-1.5 flex-wrap justify-center">
          <span className="text-yellow-300">⚡</span>
          লঞ্চিং অফার: ১২৯৯+ টাকার অর্ডারে ফ্রি ডেলিভারি
          <span className="hidden sm:inline text-brand-beige opacity-60">|</span>
          <span className="text-brand-beige opacity-80">হাতে আঁকা বলে প্রতি ব্যাচে সীমিত পিস</span>
        </span>
      </div>

      {/* 2. STICKY HEADER */}
      <header className="sticky top-[38px] z-40 bg-white/95 backdrop-blur-md border-b border-brand-beige/30 shadow-sm">
        <div className="max-w-[1200px] mx-auto px-4 py-3 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-brand-sage/10 flex items-center justify-center text-lg">🌿</div>
            <div className="leading-tight">
              <span className="text-base sm:text-lg font-bold text-brand-brown">Craftera</span>
              <span className="hidden sm:block text-[10px] text-brand-muted -mt-0.5 tracking-wide">HANDMADE WITH HEART</span>
            </div>
          </a>
          <a 
            href="https://wa.me/8801873711726" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="flex items-center gap-2 bg-brand-whatsapp hover:bg-green-600 text-white px-4 py-2.5 rounded-full text-sm font-semibold transition-all shadow-lg shadow-brand-whatsapp/20 hover:scale-[1.04] active:scale-95"
          >
            <MessageCircle size={18} fill="white" />
            <span>WhatsApp করুন</span>
          </a>
        </div>
      </header>

      {/* 3. HERO SECTION */}
      <Hero onOrder={handleOrder} />

      {/* 3.1 TRUST BAR */}
      <div className="bg-white border-y border-brand-beige/20 py-6 overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="flex flex-wrap justify-center sm:justify-between items-center gap-6 sm:gap-4 opacity-70 grayscale hover:grayscale-0 transition-all">
            {[
              { icon: <Truck size={20} />, text: 'ঢাকা ১-৩ দিন, বাইরে ৩-৫ দিন' },
              { icon: <ShieldCheck size={20} />, text: 'ক্যাশ অন ডেলিভারি' },
              { icon: <RotateCcw size={20} />, text: '৭ দিনের এক্সচেঞ্জ সাপোর্ট' },
              { icon: <Sparkles size={20} />, text: '১০০% হাতে আঁকা' }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-brand-dark font-semibold text-xs sm:text-sm whitespace-nowrap">
                <span className="text-brand-sage">{item.icon}</span>
                {item.text}
              </div>
            ))}
          </div>
        </div>
      </div>
      <section className="py-14 sm:py-20 bg-brand-cream">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-10 reveal">
            <span className="inline-block bg-red-50 text-red-600 text-xs sm:text-sm font-semibold px-4 py-1.5 rounded-full mb-4">😕 পরিচিত সমস্যা?</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark leading-snug">
              সস্তা লাইট কিনে ১ মাসেই নষ্ট?<br />
              <span className="text-brand-brown">রুমটা খালি খালি লাগে?</span>
            </h2>
            <p className="text-brand-muted text-base mt-3 max-w-lg mx-auto">ঘর সাজাতে গিয়ে অনেক সময় সুন্দর, durable আর gift-worthy কিছু খুঁজে পাওয়া কঠিন।</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-5 reveal">
            {[
              { icon: '💡', title: 'সস্তা লাইট দ্রুত নষ্ট হয়', desc: 'অনলাইনে দেখা মার্কেটের লাইটগুলো ১-২ মাসেই নষ্ট হয়ে যায়। LED কোয়ালিটি ভালো না হওয়ায় মেরামতও সম্ভব হয় না।' },
              { icon: '🏠', title: 'রুমে cozy feel আসে না', desc: 'সাধারণ প্লাস্টিক বা ফ্যাক্টরি লাইট দিয়ে রুমে কোনো warm বা aesthetic vibe আসে না — বরং সস্তা লাগে।' },
              { icon: '😤', title: 'ভাঙলে support পাওয়া যায় না', desc: 'অনলাইনে কিনলে ডেলিভারিতে ভাঙলে কেউ দায়ী না। কাস্টমার সার্ভিস পাওয়া দায়, refund পাওয়া আরও দায়।' }
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-brand-beige/30 text-center product-card">
                <div className="text-4xl mb-3">{item.icon}</div>
                <h3 className="text-[15px] font-bold text-brand-dark mb-2">{item.title}</h3>
                <p className="text-brand-muted text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SOLUTION / BENEFITS */}
      <section className="py-14 sm:py-20 bg-brand-warm-bg">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="text-center mb-12 reveal">
            <span className="inline-block bg-brand-sage/10 text-brand-sage text-xs sm:text-sm font-semibold px-4 py-1.5 rounded-full mb-4">✅ সমাধান</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-3">
              পরিচয় করিয়ে দিচ্ছি <span className="gradient-text">Craftera Glow Bottle</span>
            </h2>
            <p className="text-brand-muted text-base max-w-xl mx-auto">হাতে আঁকা glass bottle-এর ভেতরে warm fairy light — দিনে décor, রাতে মায়াবী glow।</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: '🎨', color: 'bg-purple-50 text-purple-600', title: 'শুধু লাইট না, এটা আর্ট', desc: 'আপনি পাচ্ছেন local artist-দের হাতে আঁকা unique design। প্রতিটি piece আলাদা — কারণ আসল আর্ট কপি হয় না।' },
              { icon: '🏠', color: 'bg-blue-50 text-blue-600', title: 'পেরেক ছাড়াই সাজান', desc: 'আপনি পাচ্ছেন এমন décor যা desk, shelf, bedside বা balcony-তে সহজেই রাখা যায়। কোনো installation লাগবে না।' },
              { icon: '🔋', color: 'bg-amber-50 text-amber-600', title: 'ব্যাটারি চালিত, সহজ ব্যবহার', desc: 'আপনি পাচ্ছেন এমন glow lamp যা ব্যাটারি দিয়ে চলে — plug point খুঁজতে হয় না, ঘরের যেকোনো কোণায় সহজেই রাখা যায়।' },
              { icon: '⏱️', color: 'bg-green-50 text-green-600', title: '৫০,০০০ ঘণ্টা LED লাইফ', desc: 'আপনি পাচ্ছেন long-lasting warm LED glow, everyday décor-এর জন্য perfect। রোজ জ্বালালেও বছরের পর বছর চলবে।' }
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-brand-beige/25 product-card reveal">
                <div className={`w-12 h-12 ${item.color} rounded-xl flex items-center justify-center mb-4 text-2xl`}>{item.icon}</div>
                <h3 className="text-base font-bold text-brand-dark mb-2">{item.title}</h3>
                <p className="text-brand-muted text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          {/* Featured product image */}
          <div className="mt-10 reveal">
            <div className="relative max-w-xl mx-auto rounded-2xl overflow-hidden shadow-xl aspect-[3/4]">
              <Image 
                src="/images/product-featured.png" 
                alt="Craftera Glow Bottle" 
                fill
                className="object-cover"
              />
              <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur rounded-xl px-4 py-2.5">
                <p className="text-xs text-brand-muted">আপনি পাচ্ছেন</p>
                <p className="text-sm font-bold text-brand-dark">হাতে আঁকা ফুল + Warm LED + ব্যাটারি</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. VIDEO PROOF SECTION */}
      <section className="py-14 sm:py-20 bg-brand-cream">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-8 reveal">
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-3">অন্ধকারে জ্বললে দেখতে কেমন লাগে?</h2>
          </div>
          <div className="reveal">
            <div className="relative bg-gradient-to-br from-brand-dark to-[#3D352E] rounded-2xl overflow-hidden max-w-xs mx-auto shadow-xl aspect-[9/16]">
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white/50 gap-4">
                <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur flex items-center justify-center border border-white/20 cursor-pointer hover:bg-white/20 transition-all hover:scale-110">
                  <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[12px] border-l-white border-b-[8px] border-b-transparent ml-1" />
                </div>
                <p className="text-sm text-center px-4">Video Placeholder<br /><span className="text-xs opacity-30">এখানে আপনার product video বসান</span></p>
              </div>
            </div>
            <p className="text-center text-brand-muted text-xs mt-4">Real video add করলে customer trust অনেক বাড়ে — এখানে আপনার product video বসান।</p>
            <div className="text-center mt-4">
              <a href="https://wa.me/8801873711726" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-brand-whatsapp font-semibold text-sm hover:underline">
                <MessageCircle size={16} fill="currentColor" />
                WhatsApp-এ real video চাই
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SOCIAL PROOF */}
      <section className="py-14 sm:py-20 bg-brand-warm-bg">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="text-center mb-10 reveal">
            <span className="inline-block bg-brand-orange/10 text-brand-orange text-xs sm:text-sm font-semibold px-4 py-1.5 rounded-full mb-4">⭐ কাস্টমার রিভিউ</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-3">
              গত ৩০ দিনে <span className="text-brand-orange">২৭টি সফল ডেলিভারি</span> Craftera Glow Bottle
            </h2>
            <p className="text-brand-muted text-sm">রিয়েল কাস্টমার ফিডব্যাক (নাম + লোকেশন + ভেরিফাইড অর্ডার)</p>
          </div>

          {/* Testimonials */}
          <div className="grid sm:grid-cols-3 gap-5 mb-10 reveal">
            {[
              { name: 'নুসরাত জাহান', location: 'ধানমন্ডি, ঢাকা', text: '"রাতে জ্বালালে পুরো room-এর vibe বদলে যায়। হাতে আঁকা designটা কাছ থেকে আরও সুন্দর।"', meta: 'ভেরিফাইড অর্ডার • ৮ ইঞ্চি • ডেলিভারি: ২ দিন' },
              { name: 'মিম আক্তার', location: 'চট্টগ্রাম', text: '"Gift হিসেবে নিয়েছিলাম। Packaging ভালো ছিল, আর lightটা খুব cozy। যাকে দিয়েছিলাম সে খুব পছন্দ করেছে।"', meta: 'ভেরিফাইড অর্ডার • কম্বো • ডেলিভারি: ৪ দিন' },
              { name: 'তানিয়া ইসলাম', location: 'সিলেট', text: '"ছবির মতোই পেয়েছি। WhatsApp-এ আগে video দেখিয়েছিল, তাই trust করতে সুবিধা হয়েছে।"', meta: 'ভেরিফাইড অর্ডার • ১২ ইঞ্চি • ডেলিভারি: ৫ দিন' }
            ].map((t, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-brand-beige/25 product-card">
                <div className="flex gap-0.5 mb-3">
                  {[...Array(5)].map((_, i) => <span key={i} className="text-yellow-400">★</span>)}
                </div>
                <p className="text-brand-dark text-sm leading-relaxed mb-4">{t.text}</p>
                <p className="text-[11px] text-brand-sage font-semibold mb-3">{t.meta}</p>
                <div className="flex items-center gap-3 pt-3 border-t border-brand-beige/20">
                  <div className="w-9 h-9 rounded-full bg-brand-sage/10 flex items-center justify-center text-brand-sage font-bold text-sm">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-brand-dark text-sm">{t.name}</p>
                    <p className="text-xs text-brand-muted">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Lifestyle UGC Images */}
          <div className="grid sm:grid-cols-2 gap-5 reveal">
            {[
              { src: '/images/lifestyle-1.png', label: '🛏️ বেডরুমে warm cozy vibe' },
              { src: '/images/lifestyle-2.png', label: '🪴 লিভিং রুমে artistic touch' }
            ].map((img, i) => (
              <div key={i} className="relative rounded-2xl overflow-hidden shadow-md group">
                <div className="relative aspect-video sm:aspect-[16/7]">
                  <Image src={img.src} alt={img.label} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                  <p className="text-white text-sm font-medium">{img.label}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-brand-muted text-sm mt-6 reveal">
            💡 আপনার order-এর আগেও চাইলে WhatsApp-এ real ছবি/video দেখে নিতে পারবেন।
          </p>
        </div>
      </section>

      {/* 8. PRICING SECTION */}
      <Pricing onOrder={handleOrder} />

      {/* 9. RISK REVERSAL */}
      <section className="py-14 sm:py-20 bg-brand-warm-bg">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-10 reveal">
            <div className="w-20 h-20 bg-brand-sage/10 rounded-full flex items-center justify-center mx-auto mb-5 text-4xl shadow-inner">🛡️</div>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-3">
              আপনার <span className="gradient-text">রিস্ক ০%</span>
            </h2>
            <p className="text-brand-muted text-base max-w-xl mx-auto">Online order করার আগে আপনার যে চিন্তাগুলো থাকে, সেগুলোর উত্তর আমরা আগেই clear করে দিচ্ছি।</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-5 reveal">
            {[
              { icon: <Truck />, title: 'ডেলিভারিতে ভাঙলে ফ্রি রিপ্লেসমেন্ট', desc: 'ডেলিভারির সময় পণ্য ভাঙা বা damage পাওয়া গেলে WhatsApp-এ ছবি/video পাঠান। আমরা দ্রুত replacement support দেব।' },
              { icon: <HelpCircle />, title: 'লাইটে সমস্যা হলে WhatsApp-এ জানান', desc: 'Craftera Glow Bottle-এ কোনো LED issue হলে WhatsApp-এ জানালেই আমরা দ্রুত guide করব।' },
              { icon: <RotateCcw />, title: 'পণ্য পছন্দ না হলে দ্রুত refund/replacement', desc: 'পণ্য হাতে পেয়ে পছন্দ না হলে বা কোনো সমস্যা থাকলে দ্রুত replacement বা refund সাপোর্ট পাবেন।' }
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-brand-beige/25 text-center">
                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">{item.icon}</div>
                <h3 className="text-sm font-bold text-brand-dark mb-2">{item.title}</h3>
                <p className="text-brand-muted text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. HOW TO ORDER */}
      <section className="py-14 sm:py-20 bg-brand-cream">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-10 reveal">
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-3">
              অর্ডার করা <span className="gradient-text">অনেক সহজ</span>
            </h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-8 reveal">
            {[
              { step: '১', icon: '📦', title: 'সাইজ বাছুন', desc: 'উপরের pricing থেকে আপনার পছন্দের সাইজ সিলেক্ট করুন।' },
              { step: '২', icon: '💬', title: 'WhatsApp-এ details পাঠান', desc: '"বুক করি" বাটনে ক্লিক করলেই WhatsApp-এ আপনার order details চলে যাবে।' },
              { step: '৩', icon: '🚚', title: 'Cash on Delivery-তে হোম ডেলিভারি নিন', desc: '১–৫ দিনে আপনার দোরগোড়ায় পৌঁছে যাবে। পণ্য হাতে পেয়ে টাকা দিন।' }
            ].map((s, i) => (
              <div key={i} className="relative text-center">
                {i < 2 && <div className="hidden sm:block absolute top-14 left-[60%] w-[80%] border-t-2 border-dashed border-brand-beige/40"></div>}
                <div className="relative z-10 w-14 h-14 bg-brand-brown text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg text-2xl">{s.icon}</div>
                <div className="text-brand-orange font-bold text-sm mb-1">Step {s.step}</div>
                <h3 className="text-base font-bold text-brand-dark mb-2">{s.title}</h3>
                <p className="text-brand-muted text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. FAQ ACCORDION */}
      <section className="py-14 sm:py-20 bg-brand-warm-bg">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-10 reveal">
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-3">সচরাচর জিজ্ঞাসা</h2>
          </div>
          <div className="space-y-3 reveal">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-white rounded-xl border border-brand-beige/25 overflow-hidden shadow-sm">
                <button 
                  onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-brand-warm-bg/50 transition-colors"
                >
                  <span className="font-semibold text-brand-dark text-sm pr-4">{faq.q}</span>
                  <ChevronDown size={20} className={`text-brand-muted transition-transform duration-300 ${activeFaq === i ? 'rotate-180' : ''}`} />
                </button>
                <div className={`accordion-body ${activeFaq === i ? 'open' : ''}`}>
                  <div className="px-5 pb-4 text-brand-muted text-sm leading-relaxed border-t border-brand-beige/15 pt-3">
                    {faq.a}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. FINAL CTA */}
      <section className="py-14 sm:py-20 bg-[#2C2724] relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.06]">
          <Image src="/images/hero-lamp.png" alt="" fill className="object-cover" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 text-center reveal">
          <div className="inline-flex items-center gap-2 bg-brand-orange/15 border border-brand-orange/25 rounded-full px-4 py-1.5 mb-6">
            <span className="text-yellow-300 text-sm animate-pulse">⏳</span>
            <span className="text-sm font-semibold text-yellow-200">সীমিত স্টক — এখনই অর্ডার করুন</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-snug mb-4">
            আপনার ঘরের ছোট্ট কোণায়<br />
            <span className="text-brand-sage">আজই মায়াবী আলো যোগ করুন</span>
          </h2>
          <p className="text-brand-beige opacity-70 text-base mb-3">হাতে আঁকা বলে প্রতি batch-এ সীমিত পিস তৈরি হয়।</p>
          <p className="text-brand-orange font-bold text-xl mb-8 animate-bounce-subtle">এই সপ্তাহে আর মাত্র ৭ পিস বাকি!</p>

          <button 
            onClick={() => handleOrder({ id: '8inch', label: '৮ ইঞ্চি', price: 799 })}
            className="inline-flex items-center gap-3 bg-brand-whatsapp hover:bg-green-600 text-white px-9 py-4 rounded-full text-lg sm:text-xl font-bold transition-all shadow-2xl shadow-brand-whatsapp/25 hover:scale-[1.04] active:scale-95"
          >
            <MessageCircle size={24} fill="currentColor" />
            এখনই অর্ডার করুন
          </button>

          <div className="mt-6">
            <a href="#pricing" className="inline-flex items-center gap-1 text-brand-beige opacity-50 text-sm hover:text-brand-beige transition-colors">
              সাইজ ও দাম আবার দেখি&ensp;↑
            </a>
          </div>
        </div>
      </section>

      {/* 13. FOOTER */}
      <footer className="relative overflow-hidden bg-[#1a1714]">
        <div className="h-[3px] w-full bg-gradient-to-r from-brand-sage via-brand-orange to-brand-beige animate-gradient-flow"></div>
        
        <div className="relative max-w-[1200px] mx-auto px-4 pt-20 pb-6">
          <div className="text-center mb-16 reveal">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-snug mb-4">
              <span className="text-brand-beige opacity-60">প্রতিটি বোতলে</span> একটা গল্প আছে।<br className="hidden sm:block" />
              <span className="text-brand-beige opacity-60">প্রতিটি আলোয়</span> একটা হাসি জ্বলে।
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-14">
            <div>
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-10 h-10 rounded-xl bg-brand-sage/10 flex items-center justify-center text-lg">🌿</div>
                <span className="text-white font-bold text-lg tracking-tight">Craftera</span>
              </div>
              <p className="text-brand-beige opacity-40 text-[13px] leading-relaxed mb-5">হাতে আঁকা glass bottle-এর ভেতরে warm fairy light — আপনার ঘরের কোণায় মায়াবী অনুভূতি আনতে আমরা কাজ করি।</p>
            </div>
            
            {/* Quick Links */}
            <div>
              <h4 className="text-white opacity-80 font-semibold text-xs uppercase tracking-wider mb-5">দ্রুত লিঙ্ক</h4>
              <ul className="space-y-3 text-brand-beige opacity-40 text-[13px]">
                <li><a href="#pricing" className="hover:text-brand-sage">প্রাইসিং</a></li>
                <li><a href="#faq" className="hover:text-brand-sage">FAQ</a></li>
                <li><button onClick={() => handleOrder({ id: '8inch', label: '৮ ইঞ্চি', price: 799 })} className="hover:text-brand-sage">অর্ডার করুন</button></li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="text-white opacity-80 font-semibold text-xs uppercase tracking-wider mb-5">সাপোর্ট</h4>
              <ul className="space-y-3 text-brand-beige opacity-40 text-[13px]">
                <li><a href="#" className="hover:text-brand-sage">অর্ডার ট্র্যাক করুন</a></li>
                <li><a href="#" className="hover:text-brand-sage">রিটার্ন পলিসি</a></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-white opacity-80 font-semibold text-xs uppercase tracking-wider mb-5">যোগাযোগ</h4>
              <ul className="space-y-3 text-brand-beige opacity-40 text-[13px]">
                <li className="flex items-center gap-2"><Phone size={14} /> ০১৮৭৩-৭১১৭২৬</li>
                <li className="flex items-center gap-2"><MessageCircle size={14} /> WhatsApp</li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-brand-beige opacity-20">
            <p>© 2025 Craftera BD · সর্বস্বত্ব সংরক্ষিত</p>
            <div className="flex items-center gap-4">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms</a>
            </div>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP BUTTON */}
      <a 
        href="https://wa.me/8801873711726" 
        target="_blank" 
        rel="noopener noreferrer" 
        className="fixed bottom-6 right-6 z-[999] w-14 h-14 bg-brand-whatsapp text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all"
      >
        <span className="absolute inset-0 rounded-full bg-brand-whatsapp animate-pulse-ring"></span>
        <MessageCircle size={28} fill="currentColor" className="relative z-10" />
      </a>

      {/* STICKY MOBILE ORDER BAR */}
      {showStickyBar && (
        <div className="fixed bottom-0 left-0 right-0 z-[998] bg-white/95 backdrop-blur-md border-t border-brand-beige/40 shadow-lg px-4 py-3 flex items-center justify-between slide-up-enter">
          <div>
            <p className="text-[10px] text-brand-muted leading-tight">Best Value</p>
            <p className="font-bold text-brand-dark text-sm">৮ ইঞ্চি — <span className="text-brand-orange">৭৯৯ টাকা</span></p>
          </div>
          <button 
            onClick={() => handleOrder({ id: '8inch', label: '৮ ইঞ্চি', price: 799 })}
            className="bg-brand-orange hover:bg-orange-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg active:scale-95 transition-all"
          >
            এখনই অর্ডার করুন
          </button>
        </div>
      )}

      {/* ORDER MODAL */}
      <OrderModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        selectedProduct={selectedProduct} 
      />
    </div>
  )
}
