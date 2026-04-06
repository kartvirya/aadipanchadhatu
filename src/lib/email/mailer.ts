import nodemailer from "nodemailer";

export function isEmailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST?.trim() && process.env.EMAIL_FROM?.trim());
}

/**
 * Canonical HTTPS origin for links in emails (verify, password reset, etc.).
 * Order matters: NEXTAUTH_URL is runtime on Railway and works even when
 * NEXT_PUBLIC_APP_URL was missing at Docker build time.
 */
export function appBaseUrl(): string {
  const trim = (s: string) => s.replace(/\/$/, "");

  const tryUrl = (v: string | undefined) => {
    const t = v?.trim();
    return t ? trim(t) : "";
  };

  const fromExplicit =
    tryUrl(process.env.NEXT_PUBLIC_APP_URL) ||
    tryUrl(process.env.NEXTAUTH_URL) ||
    tryUrl(process.env.RAILWAY_STATIC_URL);

  if (fromExplicit) return fromExplicit;

  const domain = process.env.RAILWAY_PUBLIC_DOMAIN?.trim();
  if (domain) {
    const host = domain.replace(/^https?:\/\//i, "");
    return trim(`https://${host}`);
  }

  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000";
  }

  return "";
}

export function verificationEmailContent(params: {
  fullName: string | null;
  verifyUrl: string;
}): { subject: string; text: string; html: string } {
  const name = params.fullName?.trim() || "there";
  const subject = "Verify your SB Vision account";
  const text = `Hi ${name},\n\nPlease verify your email by opening this link (or paste it into your browser):\n\n${params.verifyUrl}\n\nThis link confirms you own this email address. If you did not register, you can ignore this message.\n\n— SB Vision`;
  const html = `
<!DOCTYPE html>
<html>
<body style="font-family: system-ui, sans-serif; line-height: 1.5; color: #111;">
  <p>Hi ${escapeHtml(name)},</p>
  <p>Please verify your email address for your SB Vision account.</p>
  <p>
    <a href="${escapeHtml(params.verifyUrl)}" style="display:inline-block;padding:12px 20px;background:#111;color:#fff;text-decoration:none;border-radius:8px;">Verify email</a>
  </p>
  <p style="font-size:14px;color:#555;">Or copy this link into your browser:<br/><span style="word-break:break-all;">${escapeHtml(params.verifyUrl)}</span></p>
  <p style="font-size:14px;color:#777;">If you did not register, you can ignore this email.</p>
</body>
</html>`.trim();
  return { subject, text, html };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function createTransport() {
  if (!isEmailConfigured()) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true",
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
  });
}

export async function sendTransactionalEmail(options: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<{ sent: boolean }> {
  const transport = createTransport();
  if (!transport) {
    console.warn(
      "[email] SMTP not configured (set SMTP_HOST and EMAIL_FROM). Skipping:",
      options.subject,
      "→",
      options.to
    );
    return { sent: false };
  }
  await transport.sendMail({
    from: process.env.EMAIL_FROM,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html ?? options.text.replace(/\n/g, "<br/>"),
  });
  return { sent: true };
}
