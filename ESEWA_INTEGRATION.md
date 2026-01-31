# eSewa Payment Integration Guide

## 🏦 Overview

This project includes a fully functional eSewa payment gateway integration for processing online payments in Nepal.

## 📋 Test Credentials

Use these credentials for testing in UAT (development) environment:

- **eSewa ID**: 9806800001, 9806800002, 9806800003, 9806800004, or 9806800005
- **Password**: Nepal@123
- **MPIN**: 1122
- **Merchant ID**: EPAYTEST
- **Secret Key**: 8gBm/:&EnhH.1/q
- **Token**: 123456

### For SDK Integration (if needed):
- **client_id**: JB0BBQ4aD0UqIThFJwAKBgAXEUkEGQUBBAwdOgABHD4DChwUAB0R
- **client_secret**: BhwIWQQADhIYSxILExMcAgFXFhcOBwAKBgAXEQ==

## 🚀 Quick Start

### 1. Environment Setup

Make sure your `.env` file has the following variables:

```bash
# eSewa Configuration (UAT)
ESEWA_MERCHANT_ID="EPAYTEST"
ESEWA_SECRET_KEY="8gBm/:&EnhH.1/q"
ESEWA_API_URL="https://uat.esewa.com.np"
NEXTAUTH_URL="http://localhost:3000"
```

### 2. Testing the Integration

Open the test page in your browser:
```
http://localhost:3000/test-esewa.html
```

## 📡 API Endpoints

### 1. Initiate Payment
**POST** `/api/v1/checkout/payment/initiate`

**Request Body:**
```json
{
  "orderId": "uuid-of-order",
  "paymentMethod": "esewa",
  "returnUrl": "http://localhost:3000/checkout/success",
  "failureUrl": "http://localhost:3000/checkout/failure"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "paymentGateway": "esewa",
    "paymentUrl": "https://uat.esewa.com.np/epay/main?...",
    "orderId": "order-uuid",
    "orderNumber": "ORD-123456",
    "amount": 1000,
    "message": "Redirect to eSewa for payment"
  }
}
```

### 2. Verify Payment
**POST** `/api/v1/checkout/payment/verify`

**Request Body:**
```json
{
  "orderId": "uuid-of-order",
  "refId": "esewa-reference-id",
  "oid": "transaction-uuid",
  "amt": "1000"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Payment verified successfully",
    "orderId": "order-uuid",
    "orderNumber": "ORD-123456",
    "paymentStatus": "paid",
    "transactionId": "esewa-ref-id"
  }
}
```

## 🔄 Payment Flow

```
1. User places order
   ↓
2. Call /api/v1/checkout/payment/initiate
   ↓
3. Get paymentUrl from response
   ↓
4. Redirect user to eSewa payment page
   ↓
5. User completes payment on eSewa
   ↓
6. eSewa redirects to your returnUrl with parameters:
   - oid (order ID)
   - refId (eSewa reference ID)
   - amt (amount)
   ↓
7. Call /api/v1/checkout/payment/verify with refId
   ↓
8. Order status updated to "paid"
   ↓
9. Show success message to user
```

## 🧪 Testing Steps

### Using the Test Page

1. **Start your development server:**
   ```bash
   npm run dev
   ```

2. **Open test page:**
   ```
   http://localhost:3000/test-esewa.html
   ```

3. **Create Test Order:**
   - Enter amount (e.g., 1000 NPR)
   - Enter email
   - Click "Create Order"
   - Copy the Order ID

4. **Initiate Payment:**
   - Paste Order ID
   - Select "eSewa" as payment method
   - Click "Initiate Payment"
   - Click "Open eSewa Payment Page"

5. **Complete Payment on eSewa:**
   - Enter eSewa ID: 9806800001
   - Enter Password: Nepal@123
   - Enter MPIN: 1122
   - Confirm payment

6. **Verify Payment:**
   - After successful payment, you'll be redirected back
   - Click "Verify Payment Now"
   - Order status will be updated

### Using cURL

**1. Initiate Payment:**
```bash
curl -X POST http://localhost:3000/api/v1/checkout/payment/initiate \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "YOUR_ORDER_ID",
    "paymentMethod": "esewa",
    "returnUrl": "http://localhost:3000/test-esewa-success.html",
    "failureUrl": "http://localhost:3000/test-esewa-failure.html"
  }'
```

**2. Verify Payment:**
```bash
curl -X POST http://localhost:3000/api/v1/checkout/payment/verify \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "YOUR_ORDER_ID",
    "refId": "ESEWA_REFERENCE_ID"
  }'
```

## 📁 File Structure

```
src/
├── lib/
│   └── integrations/
│       └── esewa/
│           ├── client.ts         # eSewa API client
│           └── types.ts          # TypeScript interfaces
└── app/
    └── api/
        └── v1/
            └── checkout/
                └── payment/
                    ├── initiate/
                    │   └── route.ts    # Payment initiation
                    └── verify/
                        └── route.ts     # Payment verification

public/
├── test-esewa.html              # Interactive test page
├── test-esewa-success.html      # Success callback page
└── test-esewa-failure.html      # Failure callback page
```

## 🔧 Implementation Details

### eSewa Client (`src/lib/integrations/esewa/client.ts`)

**Key Functions:**

1. **`createEsewaPaymentRequest()`**
   - Generates payment parameters
   - Creates HMAC signature
   - Returns payment request object

2. **`getEsewaPaymentUrl()`**
   - Builds eSewa payment URL with parameters
   - Returns complete redirect URL

3. **`verifyEsewaPayment()`**
   - Verifies transaction with eSewa API
   - Parses XML response
   - Returns verification status

### Security Features

- **HMAC Signature**: All requests signed with SHA256
- **Transaction UUID**: Unique identifier prevents duplicate payments
- **Amount Verification**: Server-side validation of payment amount
- **Reference ID**: eSewa provides unique refId for each transaction

## 🌐 Frontend Integration Example

### React/Next.js Component

```typescript
'use client';

import { useState } from 'react';

export default function CheckoutPage({ orderId }: { orderId: string }) {
  const [loading, setLoading] = useState(false);

  const handleEsewaPayment = async () => {
    setLoading(true);
    
    try {
      const response = await fetch('/api/v1/checkout/payment/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          paymentMethod: 'esewa',
          returnUrl: `${window.location.origin}/payment/success`,
          failureUrl: `${window.location.origin}/payment/failure`,
        }),
      });

      const data = await response.json();

      if (data.success && data.data.paymentUrl) {
        // Redirect to eSewa
        window.location.href = data.data.paymentUrl;
      } else {
        alert('Payment initiation failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handleEsewaPayment}
      disabled={loading}
    >
      {loading ? 'Processing...' : 'Pay with eSewa'}
    </button>
  );
}
```

### Success Page Handler

```typescript
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const verifyPayment = async () => {
      const oid = searchParams.get('oid');
      const refId = searchParams.get('refId');
      const amt = searchParams.get('amt');

      if (!oid || !refId) {
        console.error('Missing payment parameters');
        return;
      }

      try {
        const response = await fetch('/api/v1/checkout/payment/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: oid, refId, amt }),
        });

        const data = await response.json();
        
        if (data.success) {
          setVerified(true);
        } else {
          console.error('Verification failed:', data.message);
        }
      } catch (error) {
        console.error('Verification error:', error);
      }
    };

    verifyPayment();
  }, [searchParams]);

  return (
    <div>
      {verified ? (
        <h1>Payment Successful!</h1>
      ) : (
        <h1>Verifying payment...</h1>
      )}
    </div>
  );
}
```

## 🔄 Switching to Production

When moving to production:

1. **Update Environment Variables:**
```bash
# Production eSewa Configuration
ESEWA_MERCHANT_ID="YOUR_PRODUCTION_MERCHANT_ID"
ESEWA_SECRET_KEY="YOUR_PRODUCTION_SECRET_KEY"
ESEWA_API_URL="https://esewa.com.np"
NEXTAUTH_URL="https://yourdomain.com"
```

2. **Get Production Credentials:**
   - Contact eSewa: https://esewa.com.np
   - Complete merchant registration
   - Receive production merchant ID and secret key

3. **Test thoroughly** in UAT before going live

## ⚠️ Important Notes

1. **UAT vs Production:**
   - UAT URL: `https://uat.esewa.com.np`
   - Production URL: `https://esewa.com.np`

2. **Verification is Critical:**
   - Always verify payments server-side
   - Never trust client-side payment confirmations
   - eSewa verification API returns XML response

3. **Amount Format:**
   - Use decimal numbers (e.g., 1000.00)
   - Amounts are in NPR (Nepali Rupees)

4. **Transaction UUID:**
   - Must be unique for each transaction
   - We use Order ID as transaction UUID

5. **Success/Failure URLs:**
   - Must be accessible publicly in production
   - Include protocol (http:// or https://)

## 🐛 Troubleshooting

### Common Issues:

**1. Payment URL not opening:**
- Check ESEWA_API_URL in .env
- Verify order exists in database
- Check console for errors

**2. Verification failing:**
- Ensure refId is correct from eSewa callback
- Check ESEWA_SECRET_KEY matches
- Verify ESEWA_MERCHANT_ID is correct

**3. "Invalid signature" error:**
- Secret key mismatch
- Check environment variables
- Ensure correct encoding

**4. Callback not working:**
- Check returnUrl is publicly accessible
- Verify URL protocol (http/https)
- Test with ngrok for local testing

## 📞 Support

For eSewa merchant support:
- **Website**: https://esewa.com.np
- **Email**: merchant@esewa.com.np
- **Phone**: +977-1-5970032

## 📝 Additional Resources

- [eSewa Merchant Documentation](https://developer.esewa.com.np)
- [eSewa API Reference](https://developer.esewa.com.np/pages/Epay)

## ✅ Testing Checklist

- [ ] Environment variables configured
- [ ] Test credentials working
- [ ] Payment initiation successful
- [ ] Redirect to eSewa working
- [ ] Payment completion on eSewa
- [ ] Callback URL receives parameters
- [ ] Payment verification successful
- [ ] Order status updated
- [ ] Cart cleared after payment
- [ ] Error handling tested
- [ ] Production credentials obtained (for production)

---

**Created:** January 30, 2026
**Version:** 1.0
**Status:** ✅ Fully Implemented with Test Credentials
