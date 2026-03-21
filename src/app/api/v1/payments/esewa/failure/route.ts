import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const orderId = formData.get("oid")?.toString() || formData.get("pid")?.toString() || "";
    const baseUrl = process.env.NEXTAUTH_URL || process.env.APP_URL || "http://localhost:3000";
    const url = orderId ? `${baseUrl}/checkout?payment=failed&orderId=${orderId}` : `${baseUrl}/checkout?payment=failed`;
    return NextResponse.redirect(url);
  } catch {
    const baseUrl = process.env.NEXTAUTH_URL || process.env.APP_URL || "http://localhost:3000";
    return NextResponse.redirect(`${baseUrl}/checkout?payment=failed`);
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get("oid") || searchParams.get("pid") || "";
  const baseUrl = process.env.NEXTAUTH_URL || process.env.APP_URL || "http://localhost:3000";
  const url = orderId ? `${baseUrl}/checkout?payment=failed&orderId=${orderId}` : `${baseUrl}/checkout?payment=failed`;
  return NextResponse.redirect(url);
}
