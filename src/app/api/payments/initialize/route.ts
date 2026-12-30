import { NextRequest, NextResponse } from "next/server";
import { PRODUCT_CURRENCY, PRODUCT_PRICE_KOBO } from "@/lib/constants";
import { createInitializedPayment, logFunnelEvent } from "@/lib/db";
import {
  generatePaymentReference,
  getPaystackSecretKey,
  initializePaystackTransaction,
} from "@/lib/paystack";
import { isValidEmail } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: unknown };
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address to proceed to checkout." },
        { status: 400 }
      );
    }

    if (!getPaystackSecretKey()) {
      return NextResponse.json(
        {
          error:
            "Payment gateway is not configured yet. Please set PAYSTACK_SECRET_KEY in your environment.",
          code: "PAYSTACK_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const reference = generatePaymentReference();
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
      request.nextUrl.origin;
    const callbackUrl = `${siteUrl}/payment/callback`;

    createInitializedPayment({
      reference,
      email,
      amountKobo: PRODUCT_PRICE_KOBO,
      currency: PRODUCT_CURRENCY,
    });

    const paystackRes = await initializePaystackTransaction({
      email,
      reference,
      callbackUrl,
      metadata: {
        product: "AI Money Playbook for Dummies",
        price_ngn: 3000,
      },
    });

    logFunnelEvent({
      eventName: "checkout_initialized_server",
      reference,
      metadata: { email },
    });

    return NextResponse.json({
      authorizationUrl: paystackRes.data!.authorization_url,
      reference,
    });
  } catch (error) {
    console.error("Payment initialization error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Unable to start checkout. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

