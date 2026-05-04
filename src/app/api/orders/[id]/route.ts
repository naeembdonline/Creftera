import { db } from '@/lib/db'
import { authOptions } from '@/lib/auth'
import { ALLOWED_ORDER_STATUSES, isValidOrderStatus } from '@/lib/order-validation'
import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { status, note } = body

    if (status !== undefined && !isValidOrderStatus(status)) {
      return NextResponse.json(
        { error: 'Invalid status', allowed: ALLOWED_ORDER_STATUSES },
        { status: 400 }
      )
    }

    if (note !== undefined && typeof note !== 'string' && note !== null) {
      return NextResponse.json({ error: 'Invalid note' }, { status: 400 })
    }

    const order = await db.order.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(note !== undefined && { note }),
      },
    })

    return NextResponse.json(order)
  } catch {
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    await db.order.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to delete order' }, { status: 500 })
  }
}
