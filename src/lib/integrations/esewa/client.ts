import crypto from "crypto";
import { EsewaInitiateRequest, EsewaVerificationResponse } from "./types";

// eSewa Test Credentials
const MERCHANT_ID = process.env.ESEWA_MERCHANT_ID || "EPAYTEST";
const SECRET_KEY = process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q";
const API_URL = process.env.ESEWA_API_URL || "https://uat.esewa.com.np";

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

  const data: Record<string, string> = {
    total_amount: totalAmount.toString(),
    transaction_uuid: transactionUuid,
    product_code: productCode,
  };

  const signedFieldNames = Object.keys(data).sort().join(",");
  const signature = generateEsewaSignature(data);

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
    signedFieldNames,
    signature,
  };
}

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

/**
 * Verify eSewa payment transaction
 * @param transactionUuid - Unique transaction ID (order ID)
 * @param totalAmount - Total amount to verify
 * @param refId - eSewa reference ID from success callback
 */
export async function verifyEsewaPayment(
  transactionUuid: string,
  totalAmount: string,
  refId: string
): Promise<EsewaVerificationResponse> {
  try {
    const verificationUrl = `${API_URL}/epay/transrec`;
    
    const params = new URLSearchParams({
      amt: totalAmount,
      rid: refId,
      pid: transactionUuid,
      scd: MERCHANT_ID,
    });

    const response = await fetch(`${verificationUrl}?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/xml',
      },
    });

    const xmlText = await response.text();
    
    // Parse eSewa XML response
    // eSewa returns XML like: <response><response_code>Success</response_code>...</response>
    const isSuccess = xmlText.includes('<response_code>Success</response_code>') ||
                     xmlText.includes('Success');
    
    if (isSuccess) {
      return {
        success: true,
        transactionUuid,
        refId,
        amount: totalAmount,
        message: 'Payment verified successfully',
      };
    } else {
      return {
        success: false,
        transactionUuid,
        refId,
        amount: totalAmount,
        message: 'Payment verification failed',
      };
    }
  } catch (error: any) {
    console.error('eSewa verification error:', error);
    return {
      success: false,
      transactionUuid,
      refId,
      amount: totalAmount,
      message: error.message || 'Verification request failed',
    };
  }
}
