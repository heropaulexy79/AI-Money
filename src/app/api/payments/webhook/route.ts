import { NextRequest, NextResponse } from "next/server";
import {
  logFunnelEvent,
  markPaymentStatus,
  markPaymentVerified,
} from "@/lib/db";
import {
  isValidVerifiedPaystackData,
  PaystackVerifyData,
  verifyPaystackWebhookSignature,
} from "@/lib/paystack";

interface PaystackWebhookPayload {
  event?: string;
  data?: PaystackVerifyData;
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-paystack-signature");

    if (!verifyPaystackWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    const payload = JSON.parse(rawBody) as PaystackWebhookPayload;

    if (payload.event === "charge.success" && payload.data) {
      if (isValidVerifiedPaystackData(payload.data)) {
        const result = markPaymentVerified({
          reference: payload.data.reference,
          transactionId: String(payload.data.id),
          email: payload.data.customer?.email || "",
          amountKobo: payload.data.amount,
          currency: payload.data.currency,
          channel: payload.data.channel ?? null,
          paidAt: payload.data.paid_at ?? null,
          rawPayload: rawBody,
        });

        logFunnelEvent({
          eventName: "webhook_charge_success",
          reference: payload.data.reference,
          metadata: { alreadyVerified: result.alreadyVerified },
        });
      }
    } else if (payload.event === "charge.failed" && payload.data?.reference) {
      markPaymentStatus({
        reference: payload.data.reference,
        status: "failed",
        transactionId: payload.data.id ? String(payload.data.id) : null,
        rawPayload: rawBody,
      });

      logFunnelEvent({
        eventName: "webhook_charge_failed",
        reference: payload.data.reference,
      });
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error("Paystack webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 400 }
    );
  }
}

