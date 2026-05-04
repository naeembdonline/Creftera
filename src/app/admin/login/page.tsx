'use client'

import { useState, Suspense } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { LayoutDashboard, Lock, User, AlertCircle, Loader2 } from 'lucide-react'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/admin'
  const errorParam = searchParams.get('error')

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(
    errorParam === 'CredentialsSignin' ? 'ইউজারনেম বা পাসওয়ার্ড ভুল হয়েছে' : ''
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await signIn('credentials', {
        username,
        password,
        redirect: false,
        callbackUrl,
      })

      if (res?.error) {
        setError('ইউজারনেম বা পাসওয়ার্ড ভুল হয়েছে')
        setLoading(false)
      } else {
        router.push(callbackUrl)
        router.refresh()
      }
    } catch (err) {
      setError('কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন।')
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-[#C4B5A0]/20 overflow-hidden">
      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100 animate-shake">
            <AlertCircle size={18} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-semibold text-[#8B7E74] block ml-1">ইউজারনেম</label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#C4B5A0]">
              <User size={18} />
            </div>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-[#FDFBF7] border border-[#C4B5A0]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6B5B4D]/20 focus:border-[#6B5B4D] transition-all text-[#2C2724]"
              placeholder="admin"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-[#8B7E74] block ml-1">পাসওয়ার্ড</label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#C4B5A0]">
              <Lock size={18} />
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-[#FDFBF7] border border-[#C4B5A0]/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6B5B4D]/20 focus:border-[#6B5B4D] transition-all text-[#2C2724]"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-[#6B5B4D] hover:bg-[#5A4C40] text-white rounded-xl font-bold shadow-lg shadow-[#6B5B4D]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              লোডিং...
            </>
          ) : (
            'লগইন করুন'
          )}
        </button>
      </form>

      <div className="px-8 py-4 bg-[#FDFBF7] border-t border-[#C4B5A0]/10 text-center">
        <p className="text-xs text-[#8B7E74]">
          © 2026 Craftera BD — All Rights Reserved
        </p>
      </div>
    </div>
  )
}

export default function AdminLogin() {
  return (
    <div className="min-h-screen bg-[#F5F0E8] flex items-center justify-center p-4 font-['Hind_Siliguri',_sans-serif]">
      <div className="max-w-md w-full">
        {/* Logo/Brand Area */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#6B5B4D] shadow-lg mb-4">
            <LayoutDashboard size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-[#2C2724]">Craftera Admin</h1>
          <p className="text-[#8B7E74] mt-2">অর্ডার ম্যানেজমেন্ট সিস্টেমে লগইন করুন</p>
        </div>

        {/* Login Card with Suspense */}
        <Suspense fallback={
          <div className="bg-white rounded-2xl shadow-xl border border-[#C4B5A0]/20 p-20 flex items-center justify-center">
            <Loader2 size={32} className="animate-spin text-[#6B5B4D]" />
          </div>
        }>
          <LoginForm />
        </Suspense>
        
        {/* Back to Home Link */}
        <div className="text-center mt-6">
          <a href="/" className="text-sm text-[#6B5B4D] hover:underline font-medium">
            ← মূল সাইটে ফিরে যান
          </a>
        </div>
      </div>
    </div>
  )
}
