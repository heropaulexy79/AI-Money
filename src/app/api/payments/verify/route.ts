import { NextRequest, NextResponse } from "next/server";
import {
  getPaymentByReference,
  getRegistrationByReference,
  logFunnelEvent,
  markPaymentStatus,
  markPaymentVerified,
} from "@/lib/db";
import {
  getPaystackSecretKey,
  isValidVerifiedPaystackData,
  verifyPaystackTransaction,
} from "@/lib/paystack";

export async function GET(request: NextRequest) {
  const reference = request.nextUrl.searchParams.get("reference")?.trim();

  if (!reference) {
    return NextResponse.json(
      { verified: false, error: "Payment reference is required." },
      { status: 400 }
    );
  }

  const existing = getPaymentByReference(reference);
  const existingReg = getRegistrationByReference(reference);

  if (existing && existing.status === "verified") {
    return NextResponse.json({
      verified: true,
      status: "verified",
      reference: existing.reference,
      email: existing.email,
      alreadyRegistered: Boolean(existingReg),
      accessToken: existingReg?.access_token ?? null,
    });
  }

  if (!getPaystackSecretKey()) {
    return NextResponse.json(
      {
        verified: false,
        status: "unconfigured",
        error: "Paystack secret key is not configured.",
      },
      { status: 503 }
    );
  }

  try {
    const paystackRes = await verifyPaystackTransaction(reference);
    const data = paystackRes.data;

    if (isValidVerifiedPaystackData(data) && data) {
      markPaymentVerified({
        reference: data.reference,
        transactionId: String(data.id),
        email: data.customer?.email || existing?.email || "",
        amountKobo: data.amount,
        currency: data.currency,
        channel: data.channel ?? null,
        paidAt: data.paid_at ?? null,
        rawPayload: JSON.stringify(data),
      });

      logFunnelEvent({
        eventName: "payment_verified_server",
        reference: data.reference,
      });

      return NextResponse.json({
        verified: true,
        status: "verified",
        reference: data.reference,
        email: data.customer?.email || existing?.email || "",
        alreadyRegistered: Boolean(existingReg),
        accessToken: existingReg?.access_token ?? null,
      });
    }

    const remoteStatus = data?.status || "failed";
    const mappedStatus =
      remoteStatus === "abandoned" ? "abandoned" : "failed";

    if (remoteStatus === "failed" || remoteStatus === "abandoned") {
      markPaymentStatus({
        reference,
        status: mappedStatus,
        transactionId: data?.id ? String(data.id) : null,
        rawPayload: data ? JSON.stringify(data) : null,
      });
    }

    return NextResponse.json(
      {
        verified: false,
        status: remoteStatus,
        reference,
        error:
          "Your payment could not be verified as completed. If you were debited, please wait a moment and check again.",
      },
      { status: 402 }
    );
  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      {
        verified: false,
        status: "error",
        error: "Unable to verify payment right now. Please try again.",
      },
      { status: 500 }
    );
  }
}

