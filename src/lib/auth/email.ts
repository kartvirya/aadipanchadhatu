/** Normalize email for storage and consistent lookups (avoids case-only mismatches in production). */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
