import { NextRequest, NextResponse } from "next/server";
import {
  createRegistration,
  getPaymentByReference,
  getRegistrationByReference,
  logFunnelEvent,
  markPaymentVerified,
  updateRegistrationEmailStatus,
} from "@/lib/db";
import { sendPlaybookEmail } from "@/lib/email";
import {
  getPaystackSecretKey,
  isValidVerifiedPaystackData,
  verifyPaystackTransaction,
} from "@/lib/paystack";
import { createSignedAccessToken } from "@/lib/token";
import { validateRegistrationInput } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      paymentReference?: unknown;
      fullName?: unknown;
      email?: unknown;
      whatsappPhone?: unknown;
      consentAccepted?: unknown;
    };

    const paymentReference =
      typeof body.paymentReference === "string"
        ? body.paymentReference.trim()
        : "";

    if (!paymentReference) {
      return NextResponse.json(
        { error: "A verified payment reference is required." },
        { status: 403 }
      );
    }

    let payment = getPaymentByReference(paymentReference);

    // If payment is not yet marked verified locally, verify server-side with Paystack
    if ((!payment || payment.status !== "verified") && getPaystackSecretKey()) {
      try {
        const verifyRes = await verifyPaystackTransaction(paymentReference);
        if (isValidVerifiedPaystackData(verifyRes.data) && verifyRes.data) {
          markPaymentVerified({
            reference: verifyRes.data.reference,
            transactionId: String(verifyRes.data.id),
            email: verifyRes.data.customer?.email || payment?.email || "",
            amountKobo: verifyRes.data.amount,
            currency: verifyRes.data.currency,
            channel: verifyRes.data.channel ?? null,
            paidAt: verifyRes.data.paid_at ?? null,
            rawPayload: JSON.stringify(verifyRes.data),
          });
          payment = getPaymentByReference(paymentReference);
        }
      } catch {
        // Handled by verification check below
      }
    }

    if (!payment || payment.status !== "verified" || !payment.transaction_id) {
      return NextResponse.json(
        {
          error:
            "Payment could not be verified. Please complete payment before registering.",
        },
        { status: 403 }
      );
    }

    // Prevent duplicate registrations for the same verified payment
    const existingRegistration = getRegistrationByReference(paymentReference);
    if (existingRegistration) {
      return NextResponse.json(
        {
          error: "This payment has already been registered.",
          alreadyRegistered: true,
          accessToken: existingRegistration.access_token,
        },
        { status: 409 }
      );
    }

    const validation = validateRegistrationInput(body);
    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        {
          error: "Please correct the highlighted fields.",
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
      request.nextUrl.origin;

    const provisionalToken = createSignedAccessToken({
      ref: payment.reference,
      fullName: validation.data.fullName,
      email: validation.data.email,
      emailStatus: "sent",
    });

    const emailResult = await sendPlaybookEmail({
      to: validation.data.email,
      fullName: validation.data.fullName,
      paymentReference: payment.reference,
      accessToken: provisionalToken,
      siteUrl,
    });

    const accessToken = createSignedAccessToken({
      ref: payment.reference,
      fullName: validation.data.fullName,
      email: validation.data.email,
      emailStatus: emailResult.status,
    });

    const registration = createRegistration({
      paymentReference: payment.reference,
      transactionId: payment.transaction_id,
      fullName: validation.data.fullName,
      email: validation.data.email,
      whatsappPhone: validation.data.whatsappPhone,
      consentAccepted: validation.data.consentAccepted,
      accessToken,
    });

    updateRegistrationEmailStatus(registration.access_token, emailResult.status);

    logFunnelEvent({
      eventName: "registration_completed_server",
      reference: payment.reference,
      metadata: { emailStatus: emailResult.status },
    });

    return NextResponse.json(
      {
        success: true,
        accessToken: registration.access_token,
        emailStatus: emailResult.status,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Unable to complete registration. Please try again." },
      { status: 500 }
    );
  }
}

