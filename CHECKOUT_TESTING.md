# Cart to Checkout - Testing Guide

## Test Credentials

### User Login
- **Customer**: customer@sbvision.com.np / customer123
- **Admin**: admin@sbvision.com.np / admin123

### eSewa (UAT)
- **eSewa ID**: 9806800001, 9806800002, 9806800003, 9806800004, or 9806800005
- **Password**: Nepal@123
- **MPIN**: 1122
- **Merchant ID**: EPAYTEST (already configured)

### Coupon
- **Code**: SAVE10
- **Discount**: 10% off (min order Rs 500, max discount Rs 500)

## Environment Variables

Add to `.env`:
```bash
# eSewa UAT (test)
NEXT_PUBLIC_ESEWA_MERCHANT_CODE=EPAYTEST
ESEWA_MERCHANT_ID=EPAYTEST
ESEWA_SECRET_KEY=8gBm/:&EnhH.1/q
ESEWA_API_URL=https://uat.esewa.com.np
```

## Testing Flow

### 1. Cart to Checkout (COD)
1. Sign in as customer@sbvision.com.np
2. Add products to cart from shop page
3. Go to /checkout
4. Fill billing details (required fields)
5. Select "Cash on delivery"
6. Click "Place Order"
7. Should redirect to /order-success with order details

### 2. Cart to Checkout (eSewa)
1. Sign in as customer
2. Add products to cart
3. Go to /checkout
4. Fill billing details
5. Select "eSewa"
6. Click "Place Order"
7. You'll be redirected to eSewa UAT payment page
8. Login with 9806800001 / Nepal@123
9. Enter MPIN: 1122
10. Complete payment
11. You'll be redirected back to /order-success

### 3. Coupon
1. At checkout, enter SAVE10 in coupon field
2. Click Apply
3. Discount should show (10% of subtotal, max Rs 500)

### 4. Reports
1. Sign in as admin
2. Go to /admin/reports
3. **Sales Report**: Select date range, click Generate. Export CSV available.
4. **Inventory Report**: Switch to Inventory tab. Export CSV available.

## API Endpoints Used

- `POST /api/v1/orders` - Create order (requires auth)
- `POST /api/v1/checkout/coupon` - Validate coupon
- `GET /api/v1/payments/esewa/success` - eSewa success callback
- `GET /api/v1/payments/esewa/failure` - eSewa failure callback
- `GET /api/v1/admin/reports/sales` - Sales report
- `GET /api/v1/admin/reports/inventory` - Inventory report
