# Order Management, Inventory & Analytics API Documentation

## Order Management APIs

### 1. Get User Orders (Enhanced)
**Endpoint:** `GET /api/v1/orders`  
**Access:** Private  
**Description:** Get logged-in user's orders with pagination and filtering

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
        "paymentStatus": "paid",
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

### 2. Cancel Order
**Endpoint:** `POST /api/v1/orders/[id]/cancel`  
**Access:** Private  
**Description:** Cancel order (only pending/processing status)

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Order cancelled successfully",
    "order": {
      "id": "uuid",
      "status": "cancelled",
      "cancelledAt": "2026-01-30T..."
    }
  }
}
```

**Features:**
- ✅ Automatically restores product stock
- ✅ Only allows cancellation for pending/processing orders
- ✅ Records cancellation timestamp

### 3. Track Order (Public)
**Endpoint:** `GET /api/v1/orders/[id]/track`  
**Access:** Public  
**Description:** Track order with timeline visualization

**Response:**
```json
{
  "success": true,
  "data": {
    "order": {
      "id": "uuid",
      "orderNumber": "ORD-2026-0001",
      "status": "shipped",
      "trackingNumber": "TRK123456"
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
        "completed": false
      }
    ]
  }
}
```

### 4. Update Order Status (Admin)
**Endpoint:** `PATCH /api/v1/orders/[id]/status`  
**Access:** Private (Admin only)  
**Description:** Update order status with tracking info

**Request Body:**
```json
{
  "status": "shipped",
  "trackingNumber": "TRK123456",
  "notes": "Order shipped via FedEx"
}
```

**Features:**
- ✅ Automatically sets timestamps (shippedAt, deliveredAt, cancelledAt)
- ✅ Admin only access
- ✅ Optional tracking number and notes

### 5. Get All Orders (Admin)
**Endpoint:** `GET /api/v1/admin/orders`  
**Access:** Private (Admin only)  
**Description:** Get all orders with advanced filters and statistics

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

## Inventory Management APIs

### 1. Get Inventory (Admin)
**Endpoint:** `GET /api/v1/admin/inventory`  
**Access:** Private (Admin)  
**Description:** Get inventory transactions with filters

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 20)
- `productId` (optional): Filter by product
- `lowStock` (optional): Show only low stock items

**Response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "uuid",
        "sku": "PROD-001",
        "title": "Product Name",
        "stockQuantity": 5,
        "lowStockThreshold": 10,
        "status": "published"
      }
    ],
    "pagination": {...}
  }
}
```

### 2. Adjust Inventory (Admin)
**Endpoint:** `POST /api/v1/admin/inventory/adjust`  
**Access:** Private (Admin)  
**Description:** Manually adjust inventory levels

**Request Body:**
```json
{
  "productId": "uuid",
  "quantity": 10,
  "transactionType": "purchase|adjustment|return",
  "notes": "Received new stock",
  "referenceType": "manual",
  "referenceId": "PO-2026-001"
}
```

### 3. Get Low Stock Products
**Endpoint:** `GET /api/v1/admin/inventory/low-stock`  
**Access:** Private (Admin)  
**Description:** Get products below low stock threshold

**Response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "uuid",
        "sku": "PROD-001",
        "title": "Product Name",
        "stockQuantity": 3,
        "lowStockThreshold": 10,
        "thumbnail": "/images/..."
      }
    ],
    "total": 5
  }
}
```

### 4. Get Inventory Transactions
**Endpoint:** `GET /api/v1/admin/inventory/transactions`  
**Access:** Private (Admin)  
**Description:** Get inventory transaction history

**Query Parameters:**
- `page`, `limit`
- `productId` (optional)
- `transactionType` (optional): sale|purchase|adjustment|return
- `startDate`, `endDate` (optional)

**Response:**
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": "uuid",
        "productId": "uuid",
        "transactionType": "sale",
        "quantity": -2,
        "referenceType": "order",
        "referenceId": "order-uuid",
        "notes": "Sold via order",
        "createdAt": "2026-01-30T...",
        "product": {
          "title": "Product Name",
          "sku": "PROD-001"
        },
        "createdBy": {
          "fullName": "Admin User"
        }
      }
    ],
    "pagination": {...}
  }
}
```

### 5. Update Low Stock Threshold
**Endpoint:** `PATCH /api/v1/admin/inventory/[productId]`  
**Access:** Private (Admin)  
**Description:** Update product's low stock threshold

**Request Body:**
```json
{
  "threshold": 15
}
```

---

## Analytics APIs

### 1. Revenue Analytics
**Endpoint:** `GET /api/v1/admin/analytics/revenue`  
**Access:** Private (Admin)  
**Description:** Get revenue analytics with time series data

**Query Parameters:**
- `period` (default: 30d): 7d|30d|90d|1y
- `groupBy` (default: day): day|week|month

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalRevenue": 15499.50,
      "totalOrders": 125,
      "avgOrderValue": 123.99,
      "revenueGrowth": 15.5
    },
    "timeSeries": [
      {
        "date": "2026-01-30",
        "revenue": 1234.50,
        "orders": 10,
        "avgOrderValue": 123.45
      }
    ],
    "period": {
      "startDate": "2026-01-01T...",
      "endDate": "2026-01-30T...",
      "groupBy": "day"
    }
  }
}
```

**Features:**
- ✅ Time series data for charting
- ✅ Revenue growth calculation
- ✅ Flexible grouping (day/week/month)
- ✅ Comparison with previous period

### 2. Product Analytics
**Endpoint:** `GET /api/v1/admin/analytics/products`  
**Access:** Private (Admin)  
**Description:** Get product performance analytics

**Query Parameters:**
- `limit` (default: 10): Number of top products
- `period` (default: 30d): 7d|30d|90d|1y

**Response:**
```json
{
  "success": true,
  "data": {
    "topSellingProducts": [
      {
        "product": {
          "id": "uuid",
          "title": "Product Name",
          "sku": "PROD-001",
          "price": 99.99
        },
        "totalQuantitySold": 50,
        "totalRevenue": 4999.50,
        "orderCount": 25
      }
    ],
    "lowStockProducts": [...],
    "outOfStockCount": 3,
    "topCategories": [
      {
        "category": {
          "id": "uuid",
          "name": "Electronics"
        },
        "totalQuantity": 150,
        "totalRevenue": 15000.00
      }
    ],
    "statistics": {
      "totalProducts": 250,
      "avgProductPrice": 89.99,
      "lowStockCount": 12
    }
  }
}
```

**Features:**
- ✅ Top selling products by quantity and revenue
- ✅ Low stock alerts
- ✅ Category performance breakdown
- ✅ Product statistics

### 3. Customer Analytics
**Endpoint:** `GET /api/v1/admin/analytics/customers`  
**Access:** Private (Admin)  
**Description:** Get customer insights and behavior

**Query Parameters:**
- `limit` (default: 10)
- `period` (default: 30d): 7d|30d|90d|1y

**Response:**
```json
{
  "success": true,
  "data": {
    "topCustomers": [
      {
        "user": {
          "id": "uuid",
          "fullName": "John Doe",
          "email": "john@example.com"
        },
        "totalSpent": 2500.00,
        "orderCount": 15,
        "avgOrderValue": 166.67
      }
    ],
    "newCustomers": 25,
    "acquisitionTimeSeries": [
      {
        "date": "2026-01-30",
        "count": 5
      }
    ],
    "statistics": {
      "totalCustomers": 500,
      "activeCustomers": 150,
      "avgLifetimeValue": 450.00,
      "repeatCustomerRate": 35.5
    }
  }
}
```

**Features:**
- ✅ Top customers by revenue
- ✅ Customer acquisition tracking
- ✅ Lifetime value calculation
- ✅ Repeat customer rate
- ✅ Active vs total customers

---

## Reports APIs

### 1. Sales Report
**Endpoint:** `GET /api/v1/admin/reports/sales`  
**Access:** Private (Admin)  
**Description:** Generate comprehensive sales report

**Query Parameters:**
- `startDate` (required): YYYY-MM-DD
- `endDate` (required): YYYY-MM-DD
- `groupBy` (default: day): day|week|month
- `format` (default: json): json|csv

**Response (JSON):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalOrders": 150,
      "totalRevenue": 18750.00,
      "totalItemsSold": 350,
      "avgOrderValue": 125.00,
      "paidOrders": 140,
      "pendingOrders": 5,
      "cancelledOrders": 5
    },
    "salesByPeriod": [
      {
        "period": "2026-01-30",
        "totalOrders": 15,
        "totalRevenue": 1875.00,
        "totalItemsSold": 35,
        "paidOrders": 14,
        "pendingOrders": 1,
        "cancelledOrders": 0,
        "avgOrderValue": 125.00
      }
    ],
    "topProducts": [
      {
        "product": {...},
        "quantitySold": 50,
        "revenue": 2500.00
      }
    ],
    "paymentMethodBreakdown": {
      "cod": {
        "count": 80,
        "revenue": 10000.00
      },
      "esewa": {
        "count": 60,
        "revenue": 7500.00
      }
    },
    "reportMetadata": {
      "startDate": "2026-01-01T...",
      "endDate": "2026-01-31T...",
      "groupBy": "day",
      "generatedAt": "2026-01-30T..."
    }
  }
}
```

**CSV Export:**
Add `?format=csv` to download as CSV file with headers:
```
Period,Total Orders,Total Revenue,Items Sold,Paid,Pending,Cancelled,Avg Order Value
2026-01-30,15,1875.00,35,14,1,0,125.00
```

### 2. Inventory Report
**Endpoint:** `GET /api/v1/admin/reports/inventory`  
**Access:** Private (Admin)  
**Description:** Generate detailed inventory report

**Query Parameters:**
- `format` (default: json): json|csv
- `includeTransactions` (default: false): Include recent transactions

**Response (JSON):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalProducts": 250,
      "totalItems": 5000,
      "totalInventoryValue": 125000.00,
      "inStockCount": 220,
      "lowStockCount": 25,
      "outOfStockCount": 5
    },
    "products": {
      "all": [...],
      "inStock": [...],
      "lowStock": [...],
      "outOfStock": [...]
    },
    "recentTransactions": [
      {
        "id": "uuid",
        "product": {...},
        "transactionType": "sale",
        "quantity": -5,
        "createdAt": "2026-01-30T...",
        "createdBy": {...}
      }
    ],
    "transactionSummary": {
      "sales": 45,
      "purchases": 10,
      "adjustments": 5,
      "returns": 2
    }
  }
}
```

**CSV Export:**
Add `?format=csv` to download with headers:
```
SKU,Product,Category,Stock,Threshold,Status,Price,Value
PROD-001,"Product Name",Electronics,50,10,In Stock,99.99,4999.50
```

---

## Key Features Summary

### Order Management
- ✅ Enhanced order listing with pagination
- ✅ Order cancellation with stock restoration
- ✅ Public order tracking with timeline
- ✅ Admin order status updates
- ✅ Order search and filtering

### Inventory Management
- ✅ Real-time inventory tracking
- ✅ Low stock alerts
- ✅ Manual inventory adjustments
- ✅ Transaction history
- ✅ Automatic stock updates on orders

### Analytics & Insights
- ✅ Revenue analytics with growth tracking
- ✅ Product performance metrics
- ✅ Customer behavior analysis
- ✅ Top selling products/categories
- ✅ Customer lifetime value
- ✅ Repeat customer rate

### Reporting
- ✅ Comprehensive sales reports
- ✅ Inventory reports
- ✅ CSV export capability
- ✅ Time-based grouping (day/week/month)
- ✅ Payment method breakdown
- ✅ Product performance breakdown

---

## Usage Examples

### Generate Monthly Sales Report
```bash
GET /api/v1/admin/reports/sales?startDate=2026-01-01&endDate=2026-01-31&groupBy=day&format=json
```

### Get Revenue Analytics for Last 30 Days
```bash
GET /api/v1/admin/analytics/revenue?period=30d&groupBy=day
```

### Track Order Status (Public)
```bash
GET /api/v1/orders/{orderId}/track
```

### Cancel Order
```bash
POST /api/v1/orders/{orderId}/cancel
```

### Get Low Stock Products
```bash
GET /api/v1/admin/inventory/low-stock
```

### Export Inventory Report as CSV
```bash
GET /api/v1/admin/reports/inventory?format=csv&includeTransactions=true
```

---

## Authentication

All admin endpoints require:
- Valid NextAuth session
- User role: `admin`

Order management endpoints require:
- Valid NextAuth session for user's own orders
- Admin role for managing all orders

Public endpoints:
- Order tracking is public (requires order ID only)

---

## Error Responses

Standard error format:
```json
{
  "success": false,
  "message": "Error description",
  "errors": [] // Optional validation errors
}
```

Common status codes:
- `200` - Success
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden (Not admin)
- `404` - Not Found
- `500` - Server Error
