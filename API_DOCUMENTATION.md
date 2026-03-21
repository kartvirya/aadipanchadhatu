# SB Vision E-commerce API Documentation

## Base URL
```
http://localhost:3000/api/v1
```

## Authentication

Most endpoints require authentication. Include the session cookie or use NextAuth session.

Admin endpoints require `admin` or `staff` role.

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Optional message",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": { ... } // Optional validation errors
}
```

## Public APIs

### Products

#### List Products
```
GET /products
Query Parameters:
  - page: number (default: 1)
  - limit: number (default: 20)
  - categoryId: string (UUID)
  - status: "published" (default)
  - search: string
  - sortBy: "price" | "createdAt" | "title"
  - sortOrder: "asc" | "desc"
```

#### Get Product by ID
```
GET /products/[id]
```

#### Get Product by Slug
```
GET /products/slug/[slug]
```

### Categories

#### List Categories
```
GET /categories
```

#### Get Products by Category
```
GET /categories/[id]/products
Query Parameters: Same as List Products
```

### Blogs

#### List Blogs
```
GET /blogs
Query Parameters:
  - page: number
  - limit: number
  - categoryId: string (UUID)
  - search: string
```

#### Get Blog by ID
```
GET /blogs/[id]
```

#### Get Blog by Slug
```
GET /blogs/slug/[slug]
```

#### List Blog Categories
```
GET /blog-categories
```

### Cart

#### Get Cart
```
GET /cart
```

#### Add to Cart
```
POST /cart/add
Body: {
  "productId": "uuid",
  "quantity": number
}
```

#### Update Cart Item
```
PUT /cart/update
Body: {
  "productId": "uuid",
  "quantity": number
}
```

#### Remove from Cart
```
DELETE /cart/remove/[productId]
```

### Checkout

#### Validate Cart
```
POST /checkout/validate
Body: {
  "items": [
    {
      "productId": "uuid",
      "quantity": number
    }
  ]
}
```

#### Apply Coupon
```
POST /checkout/coupon
Body: {
  "code": "string",
  "amount": number
}
```

#### Calculate Shipping Cost
```
POST /checkout/shipping-cost
Body: {
  "weight": number,
  "destination": {
    "name": "string",
    "phone": "string",
    "addressLine1": "string",
    "city": "string",
    "postalCode": "string",
    "country": "string"
  }
}
```

### Orders

#### Create Order
```
POST /orders
Requires: Authentication
Body: {
  "items": [
    {
      "productId": "uuid",
      "quantity": number
    }
  ],
  "shippingAddress": { ... },
  "billingAddress": { ... },
  "paymentMethod": "esewa" | "cod",
  "couponCode": "string" (optional),
  "notes": "string" (optional)
}
```

## User APIs (Requires Authentication)

### Orders

#### Get User Orders
```
GET /user/orders
Query Parameters:
  - page: number
  - limit: number
  - status: string
  - paymentStatus: string
```

#### Get Order Details
```
GET /user/orders/[id]
```

#### Cancel Order
```
POST /user/orders/[id]/cancel
```

### Profile

#### Get Profile
```
GET /user/profile
```

#### Update Profile
```
PUT /user/profile
Body: {
  "fullName": "string" (optional),
  "phone": "string" (optional)
}
```

#### Change Password
```
PUT /user/password
Body: {
  "currentPassword": "string",
  "newPassword": "string"
}
```

### Addresses

#### List Addresses
```
GET /user/addresses
```

#### Add Address
```
POST /user/addresses
Body: {
  "type": "shipping" | "billing",
  "fullName": "string",
  "phone": "string",
  "addressLine1": "string",
  "city": "string",
  "postalCode": "string",
  "country": "string",
  "isDefault": boolean
}
```

#### Update Address
```
PUT /user/addresses/[id]
Body: Same as Add Address (all fields optional)
```

#### Delete Address
```
DELETE /user/addresses/[id]
```

### Wishlist

#### Get Wishlist
```
GET /user/wishlist
```

#### Add to Wishlist
```
POST /user/wishlist
Body: {
  "productId": "uuid"
}
```

#### Remove from Wishlist
```
DELETE /user/wishlist/[productId]
```

## Admin APIs (Requires Admin Role)

### Products

#### List All Products
```
GET /admin/products
Query Parameters: Same as public products API
```

#### Create Product
```
POST /admin/products
Body: {
  "sku": "string",
  "title": "string",
  "slug": "string" (optional, auto-generated),
  "description": "string",
  "price": number,
  "discountedPrice": number (optional),
  "stockQuantity": number,
  "categoryId": "uuid" (optional),
  ...
}
```

#### Update Product
```
PUT /admin/products/[id]
Body: Same as Create (all fields optional)
```

#### Delete Product
```
DELETE /admin/products/[id]
```

#### Add Product Image
```
POST /admin/products/[id]/images
Body: {
  "imageUrl": "string",
  "altText": "string" (optional),
  "isPrimary": boolean
}
```

#### Delete Product Image
```
DELETE /admin/products/[id]/images/[imageId]
```

### Orders

#### List All Orders
```
GET /admin/orders
Query Parameters:
  - page: number
  - limit: number
  - status: string
  - paymentStatus: string
```

#### Get Order Details
```
GET /admin/orders/[id]
```

#### Update Order Status
```
PUT /admin/orders/[id]
Body: {
  "status": "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded",
  "paymentStatus": "pending" | "paid" | "failed" | "refunded" (optional)
}
```

#### Create Shipment
```
POST /admin/orders/[id]/ship
```

#### Get Tracking Info
```
GET /admin/orders/[id]/tracking
```

### Inventory

#### List Inventory
```
GET /admin/inventory
Query Parameters:
  - page: number
  - limit: number
  - productId: "uuid" (optional)
  - lowStock: boolean (optional)
```

#### Get Product Inventory
```
GET /admin/inventory/[productId]
```

#### Adjust Inventory
```
POST /admin/inventory/adjust
Body: {
  "productId": "uuid",
  "quantity": number,
  "transactionType": "purchase" | "adjustment" | "return",
  "notes": "string" (optional)
}
```

#### Get Low Stock Products
```
GET /admin/inventory/low-stock
```

#### Get Inventory Transactions
```
GET /admin/inventory/transactions
Query Parameters:
  - page: number
  - limit: number
  - productId: "uuid" (optional)
```

### Blogs

#### List All Blogs
```
GET /admin/blogs
Query Parameters: Same as public blogs API
```

#### Create Blog
```
POST /admin/blogs
Body: {
  "title": "string",
  "slug": "string" (optional),
  "content": "string",
  "excerpt": "string" (optional),
  "status": "draft" | "published" | "archived",
  "categoryIds": ["uuid"] (optional),
  ...
}
```

#### Update Blog
```
PUT /admin/blogs/[id]
Body: Same as Create (all fields optional)
```

#### Delete Blog
```
DELETE /admin/blogs/[id]
```

#### Publish Blog
```
POST /admin/blogs/[id]/publish
```

#### Unpublish Blog
```
POST /admin/blogs/[id]/unpublish
```

### Dashboard

#### Get Dashboard Statistics
```
GET /admin/dashboard/stats
```

#### Get Sales Analytics
```
GET /admin/dashboard/sales?period=day|week|month|year
```

#### Get Product Performance
```
GET /admin/dashboard/products
```

#### Get Order Analytics
```
GET /admin/dashboard/orders?period=day|week|month|year
```

## Payment APIs

### eSewa

#### Initiate Payment
```
POST /orders/[id]/payment/esewa/initiate
Requires: Authentication
Response: {
  "paymentUrl": "string",
  "orderId": "string"
}
```

#### Payment Success Callback
```
POST /payments/esewa/success
(Called by eSewa - internal use)
```

#### Payment Failure Callback
```
POST /payments/esewa/failure
(Called by eSewa - internal use)
```

## Health Check

#### Get Health Status
```
GET /api/health
Access: Public (no auth)
Response: {
  "status": "ok" | "error",
  "timestamp": "ISO string",
  "database": "connected" | "disconnected"
}
Returns 503 if database is disconnected.
```

## CMS APIs (Public)

#### Get Site Settings
```
GET /cms/settings
Query Parameters:
  - group: string (optional)
  - key: string (optional)
Returns public settings as key-value map.
```

#### Get Content Blocks
```
GET /cms/content-blocks
Query Parameters:
  - identifier: string (optional) - Get specific block
```

#### Get Banners
```
GET /cms/banners
```

#### Get Promotions
```
GET /cms/promotions
Query Parameters:
  - position: string (e.g., "banner", "countdown")
  - limit: number
```

#### Get Testimonials
```
GET /testimonials
Query Parameters:
  - limit: number
```

## User APIs (continued)

### Notifications

#### List Notifications
```
GET /user/notifications
Query Parameters:
  - page: number
  - limit: number
```

#### Mark Notification as Read
```
PUT /user/notifications/[id]/read
```

#### Mark All as Read
```
PUT /user/notifications/read-all
```

#### Delete Notification
```
DELETE /user/notifications/[id]
```

#### Get Unread Count
```
GET /user/notifications/unread-count
```

## Product APIs

### Product Feedback (Reviews)
```
GET /products/[id]/feedback
POST /products/[id]/feedback
Body: { "rating": number, "content": "string" }
PUT /products/[id]/feedback/[feedbackId]
DELETE /products/[id]/feedback/[feedbackId]
POST /products/[id]/feedback/[feedbackId]/helpful
```

### Product Q&A
```
GET /products/[id]/questions
POST /products/[id]/questions
Body: { "question": "string" }
POST /products/[id]/questions/[questionId]/answers/[answerId]/helpful
```

### Product Variants
```
GET /products/[id]/variants
GET /products/[id]/variants/[variantId]
```

## Other Public APIs

#### Search
```
GET /search
Query Parameters:
  - q: string
  - limit: number
```

#### Submit Contact
```
POST /contacts
Body: { "name": "string", "email": "string", "subject": "string", "message": "string" }
```

#### Newsletter
```
POST /newsletter/subscribe
Body: { "email": "string" }
POST /newsletter/unsubscribe
POST /newsletter/verify
```

## Admin CMS APIs

#### Site Settings
```
GET /admin/cms/settings
POST /admin/cms/settings
Body: { "key": "string", "value": "string", "type": "text|number|boolean|json|url|email", "group": "string", "isPublic": boolean }
PUT /admin/cms/settings/[id]
Body: { "value": "string", "type": "string", "group": "string", "isPublic": boolean }
DELETE /admin/cms/settings/[id]
```

#### Banners
```
GET /admin/cms/banners
POST /admin/cms/banners
PUT /admin/cms/banners/[id]
DELETE /admin/cms/banners/[id]
```

#### Promotions
```
GET /admin/cms/promotions
POST /admin/cms/promotions
PUT /admin/cms/promotions/[id]
DELETE /admin/cms/promotions/[id]
```

#### Content Blocks
```
GET /admin/cms/content-blocks
POST /admin/cms/content-blocks
PUT /admin/cms/content-blocks/[id]
DELETE /admin/cms/content-blocks/[id]
```

#### Testimonials
```
GET /admin/testimonials
POST /admin/testimonials
PUT /admin/testimonials/[id]
DELETE /admin/testimonials/[id]
```

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error
- `503` - Service Unavailable (e.g., health check when DB down)
