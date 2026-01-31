import { useState, useCallback } from 'react';

interface PaymentState {
  loading: boolean;
  error: string | null;
  success: boolean;
}

interface UseEsewaPaymentOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
  onVerified?: (data: any) => void;
}

export function useEsewaPayment(options: UseEsewaPaymentOptions = {}) {
  const [state, setState] = useState<PaymentState>({
    loading: false,
    error: null,
    success: false,
  });

  const initiatePayment = useCallback(
    async (orderId: string) => {
      setState({ loading: true, error: null, success: false });

      try {
        const baseUrl = window.location.origin;
        const response = await fetch('/api/v1/checkout/payment/initiate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderId,
            paymentMethod: 'esewa',
            returnUrl: `${baseUrl}/checkout/payment/success`,
            failureUrl: `${baseUrl}/checkout/payment/failure`,
          }),
        });

        const data = await response.json();

        if (data.success && data.data.paymentUrl) {
          setState({ loading: false, error: null, success: true });
          options.onSuccess?.(data.data);
          
          // Redirect to eSewa
          window.location.href = data.data.paymentUrl;
        } else {
          const errorMsg = data.message || 'Payment initiation failed';
          setState({ loading: false, error: errorMsg, success: false });
          options.onError?.(errorMsg);
        }
      } catch (error: any) {
        const errorMsg = error.message || 'An error occurred';
        setState({ loading: false, error: errorMsg, success: false });
        options.onError?.(errorMsg);
      }
    },
    [options]
  );

  const verifyPayment = useCallback(
    async (orderId: string, refId: string, amount?: string) => {
      setState({ loading: true, error: null, success: false });

      try {
        const response = await fetch('/api/v1/checkout/payment/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderId,
            refId,
            oid: orderId,
            amt: amount,
          }),
        });

        const data = await response.json();

        if (data.success) {
          setState({ loading: false, error: null, success: true });
          options.onVerified?.(data.data);
          return data.data;
        } else {
          const errorMsg = data.message || 'Payment verification failed';
          setState({ loading: false, error: errorMsg, success: false });
          options.onError?.(errorMsg);
          return null;
        }
      } catch (error: any) {
        const errorMsg = error.message || 'Verification error occurred';
        setState({ loading: false, error: errorMsg, success: false });
        options.onError?.(errorMsg);
        return null;
      }
    },
    [options]
  );

  const reset = useCallback(() => {
    setState({ loading: false, error: null, success: false });
  }, []);

  return {
    ...state,
    initiatePayment,
    verifyPayment,
    reset,
  };
}
