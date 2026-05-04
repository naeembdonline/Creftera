import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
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
    const body = await request.json()
    const { name, phone, address, area, productSize, productKey, productPrice, deliveryCharge, totalAmount } = body

    if (!name || !phone || !address || !productKey || !productPrice) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const order = await db.order.create({
      data: {
        name,
        phone,
        address,
        area: area || 'ঢাকা সিটি',
        productSize: productSize || productKey,
        productKey,
        productPrice: Number(productPrice),
        deliveryCharge: Number(deliveryCharge || 0),
        totalAmount: Number(totalAmount || productPrice),
      },
    })

    return NextResponse.json(order, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
