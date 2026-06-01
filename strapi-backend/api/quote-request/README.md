# Strapi Quote Request API

Production-ready backend controller for handling B2B wholesale quote requests with MOQ validation, client snapshotting, and comprehensive error handling.

## Installation

### 1. Copy Files to Your Strapi Backend

Copy the entire `api/quote-request` directory to your Strapi backend:

```bash
# From your Strapi project root
cp -r /path/to/strapi-backend/api/quote-request ./api/
```

### 2. Create Content Types

#### Option A: Via Strapi Admin Panel

1. Go to Content-Type Builder
2. Create new collection type: `Quote Request`
3. Add fields according to `SCHEMA_REFERENCE.json`
4. Create components:
   - `shared.quote-item` (Repeatable component)
   - `shared.client-details` (Component)

#### Option B: Via Schema JSON

1. Create `api/quote-request/content-types/quote-request/schema.json`
2. Copy the schema from `SCHEMA_REFERENCE.json`
3. Restart Strapi

### 3. Configure Routes

The routes are automatically registered by Strapi. Configure auth requirements in:

```javascript
// api/quote-request/routes/quote-request.js
config: {
  auth: true,  // Set to false for public submissions
  policies: ['is-admin'],  // Add admin-only policies
}
```

### 4. Restart Strapi

```bash
npm run develop
# or
yarn develop
```

## API Endpoints

### Create Quote Request

**POST** `/api/quote-requests`

Public endpoint for submitting wholesale quote requests.

**Request Body:**
```json
{
  "data": {
    "items": [
      {
        "productId": "ceramic-vase",
        "name": "Ceramic Vase",
        "sku": "CV-001",
        "qty": 50,
        "wholesalePrice": 450
      }
    ],
    "totalItems": 1,
    "totalUnits": 50,
    "estimatedTotal": 22500,
    "currency": "BDT"
  }
}
```

**Response (Success - 201):**
```json
{
  "data": {
    "id": 1,
    "documentId": "xxx",
    "attributes": {
      "quoteRef": "QFT-LAZ123X-ABC4",
      "status": "pending",
      "totalItems": 1,
      "totalUnits": 50,
      "estimatedTotal": 22500,
      "currency": "BDT",
      "items": [...],
      "clientDetails": {...},
      "processingTime": 45
    }
  },
  "meta": {
    "timestamp": "2026-05-26T12:00:00.000Z",
    "quoteRef": "QFT-LAZ123X-ABC4"
  }
}
```

**Response (MOQ Validation Failed - 400):**
```json
{
  "data": null,
  "error": "Minimum Order Quantity validation failed",
  "details": {
    "errors": [
      {
        "productId": "ceramic-vase",
        "name": "Ceramic Vase",
        "requestedQty": 5,
        "requiredMoq": 50,
        "error": "Quantity 5 is below minimum order quantity of 50"
      }
    ]
  }
}
```

### Get Quote Statistics

**GET** `/api/quote-requests/stats`

Get statistics for authenticated user's quotes.

**Response:**
```json
{
  "data": {
    "total": 15,
    "byStatus": {
      "pending": 3,
      "reviewed": 2,
      "quoted": 5,
      "accepted": 4,
      "rejected": 1,
      "expired": 0
    },
    "totalValue": 450000,
    "totalUnits": 1250,
    "averageOrderSize": 83
  },
  "meta": {
    "timestamp": "2026-05-26T12:00:00.000Z"
  }
}
```

### Update Quote Status (Admin Only)

**PUT** `/api/quote-requests/:id/status`

Update quote status with admin notes.

**Request Body:**
```json
{
  "data": {
    "status": "quoted",
    "notes": "Sent quotation email to client"
  }
}
```

### Get All Quotes

**GET** `/api/quote-requests`

Returns all quotes for authenticated user (or all quotes for admins).

### Get Single Quote

**GET** `/api/quote-requests/:id`

Returns a single quote with full details.

## Features

### ✅ Server-Side MOQ Validation

- Each item's quantity is validated against the product's actual MOQ in the database
- Prevents frontend bypass attempts
- Returns detailed error messages for each violating item

### ✅ Automated Client Snapshotting

- Fetches B2B client details from authenticated JWT token
- Automatically injects: contactName, contactPhone, contactEmail, companyName
- Falls back to user data if no B2B client record exists

### ✅ Comprehensive Error Handling

- Global try/catch wrapper
- Detailed server-side logging
- Clean error responses without exposing sensitive data
- Separate handling for development vs production environments

### ✅ Security

- JWT-based authentication
- Role-based access control (admin-only endpoints)
- Ownership verification for quote access
- IP and User-Agent tracking

### ✅ Audit Trail

- Generated quote reference numbers
- Submission timestamps
- Status update tracking
- Admin action logging

## Product Schema Requirements

Your Product content type must include these fields:

| Field | Type | Required | Description |
|------|------|----------|-------------|
| `moq` | Integer | No | Minimum Order Quantity |
| `minimumOrderQuantity` | Integer | No | Alternative MOQ field (fallback) |
| `stock` | Integer | No | Current stock level |
| `price_bdt` | Decimal | No | Price in BDT |
| `price_usd` | Decimal | No | Price in USD |
| `price_eur` | Decimal | No | Price in EUR |

The controller uses `moq` first, then falls back to `minimumOrderQuantity`, with a default of 10 if neither exists.

## Logging

All important actions are logged to Strapi console:

```
[Quote Request] Successfully created quote: { quoteId, quoteRef, ... }
[Quote Request] MOQ Validation Failed: { errors }
[Quote Request] Status updated: { quoteId, newStatus, updatedBy }
[Quote Service] Confirmation email sent: { quoteId, email }
```

## Troubleshooting

### MOQ Validation Not Working

Check that your Product content type has either `moq` or `minimumOrderQuantity` fields.

### Client Details Not Populating

Verify that:
1. JWT token is being sent in Authorization header
2. User has a `b2bClientId` field or ID matching a B2B Client record
3. B2B Client content type exists with required fields

### 500 Errors on Submission

Check Strapi server logs for detailed error messages. Common causes:
- Missing component schemas (`shared.quote-item`, `shared.client-details`)
- Database connection issues
- Missing required fields in Product content type

## Configuration

Enable/disable features via environment variables:

```javascript
// .env
QUOTE_REQUESTS_PUBLIC=true  # Allow public submissions
QUOTE_EMAIL_NOTIFICATIONS=true  # Enable email confirmations
QUOTE_MOQ_STRICT=true  # Enforce MOQ validation
```
