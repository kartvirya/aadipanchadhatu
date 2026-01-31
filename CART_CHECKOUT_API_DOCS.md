# 🛒 Cart and Checkout API Documentation

Complete API endpoints for cart management and checkout process in your Next.js ecommerce application.

## 📋 Table of Contents

- [Cart Management APIs](#cart-management-apis)
- [Checkout APIs](#checkout-apis)
- [Order Management APIs](#order-management-apis)
- [Payment APIs](#payment-apis)
- [Authentication](#authentication)
- [Error Handling](#error-handling)

## 🛍️ Cart Management APIs

### Get Cart
```http
GET /api/v1/cart
```
Returns all items in the user's cart with product details.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "productId": "uuid",
      "quantity": 2,
      "unitPrice": 1500,
      "totalPrice": 3000,
      "title": "Product Name",
      "imageUrl": "https://example.com/image.jpg"
    }
  ]
}
```

### Add to Cart
```http
POST /api/v1/cart/add
```
**Body:**
```json
{
  "productId": "uuid",
  "quantity": 1
}
```

### Update Cart Item
```http
PUT /api/v1/cart/update
```
**Body:**
```json
{
  "productId": "uuid",
  "quantity": 3
}
```

### Bulk Update Cart
```http
PUT /api/v1/cart/bulk-update
```
**Body:**
```json
{
  "updates": [
    { "productId": "uuid1", "quantity": 2 },
    { "productId": "uuid2", "quantity": 0 }
  ]
}
```

### Remove from Cart
```http
DELETE /api/v1/cart/remove/[productId]
```

### Clear Cart
```http
DELETE /api/v1/cart/clear
```

### Get Cart Count
```http
GET /api/v1/cart/count
```
**Response:**
```json
{
  "success": true,
  "data": {
    "totalItems": 5,
    "uniqueItems": 3,
    "items": 3
  }
}
```

## 🛒 Checkout APIs

### Get Checkout Summary
```http
POST /api/v1/checkout/summary
```
**Body:**
```json
{
  "couponCode": "SAVE10",
  "shippingMethod": "express",
  "city": "Kathmandu"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [...],
    "summary": {
      "subtotal": 5000,
      "shippingCost": 200,
      "discountAmount": 500,
      "totalAmount": 4700,
      "itemCount": 3,
      "totalQuantity": 5
    },
    "shipping": {
      "method": "express",
      "cost": 200,
      "city": "Kathmandu"
    },
    "coupon": {
      "code": "SAVE10",
      "discountType": "percentage",
      "discountValue": 10,
      "discountAmount": 500
    }
  }
}
```

### Get Shipping Options
```http
POST /api/v1/checkout/shipping-options
```
**Body:**
```json
{
  "city": "Kathmandu",
  "state": "Bagmati",
  "postalCode": "44600",
  "weight": 2,
  "value": 5000
}
```

### Validate Coupon
```http
POST /api/v1/checkout/coupon
```
**Body:**
```json
{
  "code": "WELCOME10",
  "amount": 1000
}
```

### Validate Cart
```http
POST /api/v1/checkout/validate
```
**Body:**
```json
{
  "items": [
    {
      "productId": "uuid",
      "quantity": 2
    }
  ]
}
```

### Create Order
```http
POST /api/v1/checkout/create-order
```
**Body:**
```json
{
  "shippingAddress": {
    "fullName": "John Doe",
    "phone": "9841234567",
    "addressLine1": "123 Main St",
    "city": "Kathmandu",
    "postalCode": "44600",
    "country": "Nepal"
  },
  "billingAddress": {
    "fullName": "John Doe",
    "phone": "9841234567",
    "addressLine1": "123 Main St",
    "city": "Kathmandu",
    "postalCode": "44600",
    "country": "Nepal"
  },
  "paymentMethod": "esewa",
  "couponCode": "SAVE10",
  "notes": "Please call before delivery"
}
```

## 💳 Payment APIs

### Initiate Payment
```http
POST /api/v1/checkout/payment/initiate
```
**Body:**
```json
{
  "orderId": "uuid",
  "paymentMethod": "esewa",
  "returnUrl": "https://yoursite.com/checkout/success",
  "failureUrl": "https://yoursite.com/checkout/failure"
}
```

**Response for eSewa:**
```json
{
  "success": true,
  "data": {
    "paymentGateway": "esewa",
    "paymentUrl": "https://uat.esewa.com.np/epay/main",
    "parameters": {
      "amount": "4700",
      "total_amount": "4700",
      "transaction_uuid": "order-uuid",
      "product_code": "EPAYTEST"
    },
    "orderId": "uuid",
    "orderNumber": "ORD-20260125-ABC123"
  }
}
```

### Verify Payment
```http
POST /api/v1/checkout/payment/verify
```
**Body:**
```json
{
  "orderId": "uuid",
  "esewaTransactionId": "esewa-txn-id"
}
```

## 📦 Order Management APIs

### Get Order
```http
GET /api/v1/orders/[orderId]
```

### List Orders (User's Orders)
```http
GET /api/v1/orders
```

## 🔐 Authentication

Most cart operations use session-based authentication via cookies. Orders and payments require user authentication via NextAuth.

**Session Cookie:** `cart-session-id`
- Used for anonymous cart operations
- Automatically set when adding items to cart
- Expires in 30 days

## ⚠️ Error Handling

All APIs return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "code": "ERROR_CODE",
  "errors": [...] // For validation errors
}
```

**Common Error Codes:**
- `400` - Bad Request (validation errors, insufficient stock)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (product, order, etc.)
- `500` - Internal Server Error

## 🚀 Usage Examples

### Complete Checkout Flow
```javascript
// 1. Add items to cart
await fetch('/api/v1/cart/add', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ productId: 'uuid', quantity: 2 })
});

// 2. Get checkout summary
const summary = await fetch('/api/v1/checkout/summary', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    city: 'Kathmandu',
    shippingMethod: 'express',
    couponCode: 'SAVE10'
  })
});

// 3. Create order
const order = await fetch('/api/v1/checkout/create-order', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    shippingAddress: {...},
    billingAddress: {...},
    paymentMethod: 'esewa'
  })
});

// 4. Initiate payment
const payment = await fetch('/api/v1/checkout/payment/initiate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    orderId: order.data.order.id,
    paymentMethod: 'esewa'
  })
});

// 5. Redirect to payment gateway
window.location.href = payment.data.paymentUrl;
```

## 📱 Frontend Integration

Cart state should be managed globally (Redux/Zustand) and synced with the backend APIs. Use React Query or SWR for efficient caching and synchronization.

## 🔧 Configuration

Set these environment variables:
```env
ESEWA_MERCHANT_CODE=EPAYTEST
ESEWA_SECRET_KEY=your_secret_key
NEXTAUTH_URL=http://localhost:3000
```