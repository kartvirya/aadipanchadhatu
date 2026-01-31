# Complete E-Commerce API Documentation

## Cart Management APIs

### 1. Get Cart
**Endpoint:** `GET /api/v1/cart`  
**Access:** Public (Session-based)  
**Description:** Get current cart items with product details

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [...],
    "subtotal": 0,
    "itemCount": 0
  }
}
```

### 2. Add to Cart
**Endpoint:** `POST /api/v1/cart/add`  
**Access:** Public  
**Description:** Add product to cart

**Request Body:**
```json
{
  "productId": "uuid",
  "quantity": 1,
  "variantId": "uuid" // optional
}
```

### 3. Update Cart Item
**Endpoint:** `PUT /api/v1/cart/update`  
**Access:** Public  
**Description:** Update item quantity in cart

**Request Body:**
```json
{
  "productId": "uuid",
  "quantity": 2
}
```

### 4. Remove from Cart
**Endpoint:** `DELETE /api/v1/cart/remove/[productId]`  
**Access:** Public  
**Description:** Remove specific item from cart

### 5. Clear Cart
**Endpoint:** `DELETE /api/v1/cart/clear`  
**Access:** Public  
**Description:** Remove all items from cart

### 6. Get Cart Count
**Endpoint:** `GET /api/v1/cart/count`  
**Access:** Public  
**Description:** Get total number of items in cart

**Response:**
```json
{
  "success": true,
  "data": {
    "count": 5
  }
}
```

### 7. Bulk Update Cart
**Endpoint:** `PUT /api/v1/cart/bulk-update`  
**Access:** Public  
**Description:** Update multiple cart items at once

**Request Body:**
```json
{
  "items": [
    { "productId": "uuid", "quantity": 2 },
    { "productId": "uuid", "quantity": 1 }
  ]
}
```

---

## Wishlist Management APIs

### 1. Get Wishlist
**Endpoint:** `GET /api/v1/wishlist`  
**Access:** Private (Authenticated users)  
**Description:** Get user's wishlist items with full product details

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "userId": "uuid",
        "productId": "uuid",
        "createdAt": "2026-01-30T...",
        "product": {
          "id": "uuid",
          "name": "Product Name",
          "slug": "product-name",
          "price": 99.99,
          "salePrice": 79.99,
          "thumbnail": "/images/...",
          "stock": 10,
          "averageRating": 4.5,
          "categories": [...]
        }
      }
    ],
    "total": 5
  }
}
```

### 2. Add to Wishlist
**Endpoint:** `POST /api/v1/wishlist/add`  
**Access:** Private  
**Description:** Add product to wishlist

**Request Body:**
```json
{
  "productId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Product added to wishlist",
    "item": {...}
  }
}
```

### 3. Remove from Wishlist
**Endpoint:** `DELETE /api/v1/wishlist/remove/[productId]`  
**Access:** Private  
**Description:** Remove product from wishlist

### 4. Clear Wishlist
**Endpoint:** `DELETE /api/v1/wishlist/clear`  
**Access:** Private  
**Description:** Remove all items from wishlist

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Wishlist cleared successfully",
    "deletedCount": 5
  }
}
```

### 5. Check if in Wishlist
**Endpoint:** `GET /api/v1/wishlist/check/[productId]`  
**Access:** Private  
**Description:** Check if product is in user's wishlist

**Response:**
```json
{
  "success": true,
  "data": {
    "inWishlist": true,
    "wishlistItemId": "uuid"
  }
}
```

### 6. Get Wishlist Count
**Endpoint:** `GET /api/v1/wishlist/count`  
**Access:** Private  
**Description:** Get total number of items in wishlist

---

## Checkout APIs

### 1. Get Checkout Summary
**Endpoint:** `GET /api/v1/checkout/summary`  
**Access:** Public/Private  
**Description:** Get checkout summary with cart items and pricing

### 2. Validate Checkout
**Endpoint:** `POST /api/v1/checkout/validate`  
**Access:** Public/Private  
**Description:** Validate cart items, stock availability, and pricing

### 3. Get Shipping Options
**Endpoint:** `GET /api/v1/checkout/shipping-options`  
**Access:** Public  
**Description:** Get available shipping methods and costs

### 4. Calculate Shipping Cost
**Endpoint:** `POST /api/v1/checkout/shipping-cost`  
**Access:** Public  
**Description:** Calculate shipping cost based on address and items

**Request Body:**
```json
{
  "address": {
    "city": "Kathmandu",
    "state": "Bagmati",
    "country": "Nepal",
    "postalCode": "44600"
  },
  "items": [...]
}
```

### 5. Apply Coupon
**Endpoint:** `POST /api/v1/checkout/coupon`  
**Access:** Public/Private  
**Description:** Apply discount coupon code

**Request Body:**
```json
{
  "couponCode": "SAVE20"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "valid": true,
    "discountAmount": 20.00,
    "discountType": "percentage",
    "coupon": {...}
  }
}
```

### 6. Create Order
**Endpoint:** `POST /api/v1/checkout/create-order`  
**Access:** Private  
**Description:** Create order from cart items

**Request Body:**
```json
{
  "items": [...],
  "shippingAddress": {...},
  "billingAddress": {...},
  "paymentMethod": "cod|esewa|khalti",
  "couponCode": "SAVE20",
  "notes": "Optional delivery notes"
}
```

### 7. Initiate Payment
**Endpoint:** `POST /api/v1/checkout/payment/initiate`  
**Access:** Private  
**Description:** Initiate payment for order

### 8. Verify Payment
**Endpoint:** `POST /api/v1/checkout/payment/verify`  
**Access:** Private  
**Description:** Verify payment status after payment gateway callback

---

## Order Management APIs

### 1. Get User Orders
**Endpoint:** `GET /api/v1/orders`  
**Access:** Private  
**Description:** Get logged-in user's orders with pagination

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 10)
- `status` (optional): pending|processing|shipped|delivered|cancelled

**Response:**
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "id": "uuid",
        "orderNumber": "ORD-2026-0001",
        "status": "processing",
        "total": 149.99,
        "createdAt": "2026-01-30T...",
        "items": [...]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  }
}
```

### 2. Create Order
**Endpoint:** `POST /api/v1/orders`  
**Access:** Private  
**Description:** Create new order

### 3. Get Order Details
**Endpoint:** `GET /api/v1/orders/[id]`  
**Access:** Private  
**Description:** Get specific order details

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "orderNumber": "ORD-2026-0001",
    "status": "processing",
    "paymentStatus": "paid",
    "paymentMethod": "esewa",
    "subtotal": 129.99,
    "shippingCost": 10.00,
    "discount": 0,
    "total": 139.99,
    "shippingAddress": {...},
    "billingAddress": {...},
    "trackingNumber": null,
    "items": [
      {
        "id": "uuid",
        "productId": "uuid",
        "quantity": 2,
        "unitPrice": 64.995,
        "product": {...}
      }
    ],
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "fullName": "John Doe"
    },
    "createdAt": "2026-01-30T...",
    "shippedAt": null,
    "deliveredAt": null
  }
}
```

### 4. Cancel Order
**Endpoint:** `POST /api/v1/orders/[id]/cancel`  
**Access:** Private  
**Description:** Cancel order (only pending/processing orders)

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Order cancelled successfully",
    "order": {...}
  }
}
```

### 5. Track Order
**Endpoint:** `GET /api/v1/orders/[id]/track`  
**Access:** Public  
**Description:** Track order status with timeline

**Response:**
```json
{
  "success": true,
  "data": {
    "order": {
      "id": "uuid",
      "orderNumber": "ORD-2026-0001",
      "status": "shipped",
      "trackingNumber": "TRK123456",
      "total": 139.99,
      "itemCount": 3
    },
    "timeline": [
      {
        "status": "pending",
        "label": "Order Placed",
        "timestamp": "2026-01-30T10:00:00Z",
        "completed": true
      },
      {
        "status": "processing",
        "label": "Processing",
        "timestamp": null,
        "completed": true
      },
      {
        "status": "shipped",
        "label": "Shipped",
        "timestamp": "2026-01-31T14:30:00Z",
        "completed": true
      },
      {
        "status": "delivered",
        "label": "Delivered",
        "timestamp": null,
        "completed": false
      }
    ],
    "shippingAddress": {...}
  }
}
```

### 6. Update Order Status (Admin)
**Endpoint:** `PATCH /api/v1/orders/[id]/status`  
**Access:** Private (Admin only)  
**Description:** Update order status

**Request Body:**
```json
{
  "status": "shipped|delivered|cancelled",
  "trackingNumber": "TRK123456",
  "notes": "Optional notes"
}
```

### 7. Get All Orders (Admin)
**Endpoint:** `GET /api/v1/admin/orders`  
**Access:** Private (Admin only)  
**Description:** Get all orders with filters and statistics

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 20)
- `status` (optional)
- `search` (optional): Search by order number, customer name, or email

**Response:**
```json
{
  "success": true,
  "data": {
    "orders": [...],
    "pagination": {...},
    "statistics": [
      {
        "status": "pending",
        "_count": { "id": 5 },
        "_sum": { "total": 499.95 }
      },
      {
        "status": "delivered",
        "_count": { "id": 20 },
        "_sum": { "total": 2499.80 }
      }
    ]
  }
}
```

---

## Error Responses

All APIs return standardized error responses:

```json
{
  "success": false,
  "message": "Error message",
  "errors": [] // Optional validation errors
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request / Validation Error
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## Authentication

**Session-based APIs:**
- Cart APIs use cookie-based sessions (`cart-session-id`)
- No authentication required

**User-authenticated APIs:**
- Require NextAuth session
- Include session cookie in requests
- Use `Authorization: Bearer <token>` (if JWT configured)

**Admin-only APIs:**
- Require authenticated user with `role: "admin"`
- Return 403 Forbidden for non-admin users

---

## Testing Endpoints

### Using Thunder Client / Postman:

1. **Create a user and login** to get session cookie
2. **Add products to cart:**
   ```
   POST /api/v1/cart/add
   { "productId": "...", "quantity": 1 }
   ```
3. **Add to wishlist:**
   ```
   POST /api/v1/wishlist/add
   { "productId": "..." }
   ```
4. **Create order:**
   ```
   POST /api/v1/orders
   { 
     "items": [...],
     "shippingAddress": {...},
     "paymentMethod": "cod"
   }
   ```
5. **Track order:**
   ```
   GET /api/v1/orders/{orderId}/track
   ```

---

## Notes

- All cart operations work without authentication using session cookies
- Wishlist requires user authentication
- Orders require user authentication to create and view
- Stock is automatically managed (deducted on order creation for COD, on payment success for online payments)
- Stock is restored when orders are cancelled
- Email notifications are pending implementation (TODOs in code)
