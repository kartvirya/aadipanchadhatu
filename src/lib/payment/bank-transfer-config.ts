/**
 * Bank transfer instructions for checkout (manual payment).
 * Set NEXT_PUBLIC_* vars so the client order-success page can display them.
 */
export type PublicBankDetails = {
  bankName: string;
  accountName: string;
  accountNumber: string;
  branch?: string;
  swift?: string;
};

export function getPublicBankTransferDetails(): PublicBankDetails | null {
  const bankName = process.env.NEXT_PUBLIC_BANK_NAME?.trim();
  const accountName = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME?.trim();
  const accountNumber = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NUMBER?.trim();
  if (!bankName || !accountName || !accountNumber) {
    return null;
  }
  return {
    bankName,
    accountName,
    accountNumber,
    branch: process.env.NEXT_PUBLIC_BANK_BRANCH?.trim() || undefined,
    swift: process.env.NEXT_PUBLIC_BANK_SWIFT?.trim() || undefined,
  };
}
