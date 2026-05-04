import { db } from '@/lib/db'
import { authOptions } from '@/lib/auth'
import { validateAndBuildOrderData } from '@/lib/order-validation'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'

const ORDER_POST_RATE_LIMIT = {
  windowMs: 5 * 60 * 1000,
  maxRequests: 5,
} as const

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const orders = await db.order.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(orders)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request)
    const rate = checkRateLimit(`orders:post:${ip}`, ORDER_POST_RATE_LIMIT)
    if (rate.limited) {
      const retryAfterSeconds = Math.max(1, Math.ceil((rate.resetAt - Date.now()) / 1000))
      return NextResponse.json(
        {
          error: 'খুব দ্রুত বারবার অর্ডার সাবমিট করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পরে আবার চেষ্টা করুন।',
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(retryAfterSeconds),
            'X-RateLimit-Limit': String(ORDER_POST_RATE_LIMIT.maxRequests),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(Math.floor(rate.resetAt / 1000)),
          },
        }
      )
    }

    const body = await request.json()
    const result = validateAndBuildOrderData(body)
    if (!result.ok) {
      return NextResponse.json({ error: 'Validation failed', details: result.errors }, { status: 400 })
    }

    const order = await db.order.create({
      data: result.data,
    })

    return NextResponse.json(order, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
