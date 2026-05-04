const PRODUCT_CONFIG = {
  '5inch': { label: '৫ ইঞ্চি', price: 599 },
  '7inch': { label: '৭ ইঞ্চি', price: 799 },
  '8inch': { label: '৮ ইঞ্চি', price: 799 },
  '12inch': { label: '১২ ইঞ্চি', price: 1299 },
  'combo': { label: 'কম্বো ৮+৫ ইঞ্চি', price: 1299 },
} as const

const ALLOWED_AREAS = ['ঢাকা সিটি', 'ঢাকার বাইরে'] as const
const ALLOWED_ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const

type ProductKey = keyof typeof PRODUCT_CONFIG
type DeliveryArea = (typeof ALLOWED_AREAS)[number]
type OrderStatus = (typeof ALLOWED_ORDER_STATUSES)[number]

interface OrderRequestBody {
  name?: unknown
  phone?: unknown
  address?: unknown
  area?: unknown
  productKey?: unknown
}

const BD_PHONE_REGEX = /^(?:\+?88)?01[3-9]\d{8}$/

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function normalizePhone(phone: string): string {
  if (phone.startsWith('+88')) return phone.slice(3)
  if (phone.startsWith('88') && phone.length === 13) return phone.slice(2)
  return phone
}

export function isValidOrderStatus(status: unknown): status is OrderStatus {
  return isString(status) && (ALLOWED_ORDER_STATUSES as readonly string[]).includes(status)
}

export function validateAndBuildOrderData(body: OrderRequestBody) {
  const errors: string[] = []

  const name = isString(body.name) ? body.name.trim() : ''
  const rawPhone = isString(body.phone) ? body.phone.trim() : ''
  const phone = normalizePhone(rawPhone)
  const address = isString(body.address) ? body.address.trim() : ''
  const areaCandidate = isString(body.area) ? body.area.trim() : 'ঢাকা সিটি'
  const productKeyCandidate = isString(body.productKey) ? body.productKey.trim() : ''

  if (!name) errors.push('Name is required')
  if (!address) errors.push('Address is required')
  if (!BD_PHONE_REGEX.test(rawPhone)) errors.push('Invalid Bangladesh phone number')

  if (!(ALLOWED_AREAS as readonly string[]).includes(areaCandidate)) {
    errors.push('Invalid delivery area')
  }

  if (!Object.prototype.hasOwnProperty.call(PRODUCT_CONFIG, productKeyCandidate)) {
    errors.push('Invalid product key')
  }

  if (errors.length > 0) {
    return { ok: false as const, errors }
  }

  const productKey = productKeyCandidate as ProductKey
  const area = areaCandidate as DeliveryArea
  const product = PRODUCT_CONFIG[productKey]
  const deliveryCharge = product.price >= 1299 ? 0 : (area === 'ঢাকা সিটি' ? 80 : 120)
  const totalAmount = product.price + deliveryCharge

  return {
    ok: true as const,
    data: {
      name,
      phone,
      address,
      area,
      productKey,
      productSize: product.label,
      productPrice: product.price,
      deliveryCharge,
      totalAmount,
    },
  }
}

export { ALLOWED_ORDER_STATUSES }
