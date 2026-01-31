import { NextRequest } from "next/server";
import { redirect } from "next/navigation";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const orderId = formData.get("oid")?.toString() || formData.get("pid")?.toString() || "";

    // Redirect to failure page
    const baseUrl = process.env.NEXTAUTH_URL || process.env.APP_URL || "http://localhost:3000";
    if (orderId) {
      redirect(`${baseUrl}/orders/${orderId}?payment=failed`);
    } else {
      redirect(`${baseUrl}/checkout?payment=failed`);
    }
  } catch (error: any) {
    const baseUrl = process.env.NEXTAUTH_URL || process.env.APP_URL || "http://localhost:3000";
    redirect(`${baseUrl}/checkout?payment=failed`);
  }
}

export async function GET(request: NextRequest) {
  // Handle GET request
  return POST(request);
}
