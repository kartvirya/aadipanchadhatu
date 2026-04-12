import crypto from "crypto";
import { EsewaInitiateRequest, EsewaVerificationResponse } from "./types";

// Environment-based configuration for production readiness
const isProduction = process.env.ESEWA_ENVIRONMENT === "production";
const isUat = process.env.ESEWA_ENVIRONMENT === "uat";

// eSewa configuration with proper environment handling
const MERCHANT_ID = (() => {
  if (process.env.ESEWA_MERCHANT_ID) return process.env.ESEWA_MERCHANT_ID;
  if (process.env.NEXT_PUBLIC_ESEWA_MERCHANT_CODE) return process.env.NEXT_PUBLIC_ESEWA_MERCHANT_CODE;
  return isProduction ? "" : "EPAYTEST"; // Force explicit config for production
})();

const SECRET_KEY = (() => {
  if (process.env.ESEWA_SECRET_KEY) return process.env.ESEWA_SECRET_KEY;
  return isProduction ? "" : "8gBm/:&EnhH.1/q"; // Force explicit config for production
})();

// eSewa ePay v2 form URL with environment-aware defaults
const ESEWA_V2_FORM_URL = (() => {
  if (process.env.ESEWA_V2_FORM_URL) return process.env.ESEWA_V2_FORM_URL;
  if (isProduction) return "https://epay.esewa.com.np/api/epay/main/v2/form";
  return "https://rc-epay.esewa.com.np/api/epay/main/v2/form";
})();

// Legacy API base for transrec verification
const API_URL = (() => {
  if (process.env.ESEWA_API_URL) return process.env.ESEWA_API_URL;
  if (process.env.NEXT_PUBLIC_ESEWA_PAYMENT_URL) {
    return process.env.NEXT_PUBLIC_ESEWA_PAYMENT_URL.replace("/epay/main", "");
  }
  if (isProduction) return "https://esewa.com.np";
  return "https://uat.esewa.com.np";
})();

// Retry configuration
const MAX_RETRIES = parseInt(process.env.ESEWA_MAX_RETRIES || "3", 10);
const RETRY_DELAY = parseInt(process.env.ESEWA_RETRY_DELAY_MS || "2000", 10);

// Validate production configuration
if (isProduction && (!MERCHANT_ID || !SECRET_KEY)) {
  console.warn("⚠️ eSewa production environment requires ESEWA_MERCHANT_ID and ESEWA_SECRET_KEY");
}

/** False when product_code or signing secret would be empty (misconfigured env). */
export function isEsewaConfigured(): boolean {
  return Boolean(MERCHANT_ID?.trim() && SECRET_KEY);
}

/**
 * Sleep utility for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** Generate eSewa v2 signature. Field order MUST be: total_amount, transaction_uuid, product_code */
export function generateEsewaV2Signature(
  totalAmount: string,
  transactionUuid: string,
  productCode: string
): string {
  const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
  return crypto.createHmac("sha256", SECRET_KEY).update(message).digest("base64");
}

export function generateEsewaSignature(data: Record<string, string>): string {
  const message = Object.keys(data)
    .sort()
    .map((key) => `${key}=${data[key]}`)
    .join(",");

  return crypto
    .createHmac("sha256", SECRET_KEY)
    .update(message)
    .digest("base64");
}

export function verifyEsewaSignature(
  data: Record<string, string>,
  signature: string
): boolean {
  const calculatedSignature = generateEsewaSignature(data);
  return calculatedSignature === signature;
}

export function createEsewaPaymentRequest(
  amount: number,
  transactionUuid: string,
  successUrl: string,
  failureUrl: string
): EsewaInitiateRequest {
  const taxAmount = 0;
  const totalAmount = amount;
  const productCode = MERCHANT_ID;
  const productServiceCharge = 0;
  const productDeliveryCharge = 0;

  // eSewa v2 requires exact order: total_amount, transaction_uuid, product_code
  const signature = generateEsewaV2Signature(
    totalAmount.toString(),
    transactionUuid,
    productCode
  );

  return {
    amount: totalAmount,
    taxAmount,
    totalAmount,
    transactionUuid,
    productCode,
    productServiceCharge,
    productDeliveryCharge,
    successUrl,
    failureUrl,
    signedFieldNames: "total_amount,transaction_uuid,product_code",
    signature,
  };
}

/** Returns eSewa ePay v2 form URL and data for POST submission */
export function getEsewaV2FormData(
  request: EsewaInitiateRequest
): { action: string; fields: Record<string, string> } {
  return {
    action: ESEWA_V2_FORM_URL,
    fields: {
      amount: request.amount.toString(),
      tax_amount: request.taxAmount.toString(),
      total_amount: request.totalAmount.toString(),
      transaction_uuid: request.transactionUuid,
      product_code: request.productCode,
      product_service_charge: request.productServiceCharge.toString(),
      product_delivery_charge: request.productDeliveryCharge.toString(),
      success_url: request.successUrl,
      failure_url: request.failureUrl,
      signed_field_names: request.signedFieldNames,
      signature: request.signature,
    },
  };
}

/** @deprecated Use getEsewaV2FormData for ePay v2. Legacy v1 endpoint may not work. */
export function getEsewaPaymentUrl(request: EsewaInitiateRequest): string {
  const params = new URLSearchParams({
    amt: request.totalAmount.toString(),
    psc: request.productServiceCharge.toString(),
    pdc: request.productDeliveryCharge.toString(),
    txAmt: request.taxAmount.toString(),
    tAmt: request.totalAmount.toString(),
    pid: request.transactionUuid,
    scd: request.productCode,
    su: request.successUrl,
    fu: request.failureUrl,
  });

  return `${API_URL}/epay/main?${params.toString()}`;
}

/** Verify eSewa v2 success response signature */
export function verifyEsewaV2ResponseSignature(
  data: Record<string, unknown>,
  receivedSignature: string
): boolean {
  const signedFieldNames = (data.signed_field_names as string) || "";
  const fields = signedFieldNames.split(",").map((f) => f.trim());
  const parts: string[] = [];
  for (const field of fields) {
    if (field && data[field] !== undefined && data[field] !== null) {
      parts.push(`${field}=${data[field]}`);
    }
  }
  const message = parts.join(",");
  const expected = crypto.createHmac("sha256", SECRET_KEY).update(message).digest("base64");
  return expected === receivedSignature;
}

/**
 * Verify eSewa payment transaction with retry logic (legacy transrec API - may work for v2)
 * @param transactionUuid - Unique transaction ID (order ID)
 * @param totalAmount - Total amount to verify
 * @param refId - eSewa reference ID from success callback
 */
export async function verifyEsewaPayment(
  transactionUuid: string,
  totalAmount: string,
  refId: string
): Promise<EsewaVerificationResponse> {
  let lastError: any = null;
  
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const verificationUrl = `${API_URL}/epay/transrec`;
      
      const params = new URLSearchParams({
        amt: totalAmount,
        rid: refId,
        pid: transactionUuid,
        scd: MERCHANT_ID,
      });

      console.log(`eSewa verification attempt ${attempt}/${MAX_RETRIES} for transaction ${transactionUuid}`);
      
      const response = await fetch(`${verificationUrl}?${params.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/xml',
        },
        // Add timeout for production reliability
        signal: AbortSignal.timeout(30000), // 30 second timeout
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const xmlText = await response.text();
      
      // Parse eSewa XML response
      // eSewa returns XML like: <response><response_code>Success</response_code>...</response>
      const isSuccess = xmlText.includes('<response_code>Success</response_code>') ||
                       xmlText.includes('Success');
      
      if (isSuccess) {
        console.log(`✅ eSewa payment verified successfully: ${transactionUuid}`);
        return {
          success: true,
          transactionUuid,
          refId,
          amount: totalAmount,
          message: 'Payment verified successfully',
        };
      } else {
        console.warn(`❌ eSewa verification failed for ${transactionUuid}: ${xmlText}`);
        return {
          success: false,
          transactionUuid,
          refId,
          amount: totalAmount,
          message: `Payment verification failed: ${xmlText}`,
        };
      }
    } catch (error: any) {
      lastError = error;
      console.error(`eSewa verification attempt ${attempt} failed:`, error.message);
      
      // Don't retry on certain errors
      if (error.name === 'AbortError' || error.message?.includes('404')) {
        break;
      }
      
      // Wait before retrying (except on last attempt)
      if (attempt < MAX_RETRIES) {
        console.log(`Retrying in ${RETRY_DELAY}ms...`);
        await sleep(RETRY_DELAY);
      }
    }
  }
  
  return {
    success: false,
    transactionUuid,
    refId,
    amount: totalAmount,
    message: `Payment verification failed after ${MAX_RETRIES} attempts: ${lastError?.message || 'Unknown error'}`,
  };
}

/**
 * Get eSewa configuration info for debugging
 */
export function getEsewaConfig() {
  return {
    environment: isProduction ? 'production' : (isUat ? 'uat' : 'development'),
    merchantId: MERCHANT_ID ? MERCHANT_ID.substring(0, 4) + '***' : 'NOT_SET',
    hasSecretKey: Boolean(SECRET_KEY),
    apiUrl: API_URL,
    formUrl: ESEWA_V2_FORM_URL,
    maxRetries: MAX_RETRIES,
    retryDelay: RETRY_DELAY,
  };
}
