export interface EsewaInitiateRequest {
  amount: number;
  taxAmount: number;
  totalAmount: number;
  transactionUuid: string;
  productCode: string;
  productServiceCharge: number;
  productDeliveryCharge: number;
  successUrl: string;
  failureUrl: string;
  signedFieldNames: string;
  signature: string;
}

export interface EsewaSuccessResponse {
  oid: string;
  amt: number;
  refId: string;
}

export interface EsewaFailureResponse {
  error: string;
  errorMessage: string;
}

export interface EsewaVerificationResponse {
  success: boolean;
  transactionUuid: string;
  refId: string;
  amount: string;
  message: string;
}
