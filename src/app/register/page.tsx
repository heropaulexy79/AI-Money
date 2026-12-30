import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RegistrationForm } from "@/components/RegistrationForm";
import {
  getPaymentByReference,
  getRegistrationByReference,
  markPaymentVerified,
} from "@/lib/db";
import {
  getPaystackSecretKey,
  isValidVerifiedPaystackData,
  verifyPaystackTransaction,
} from "@/lib/paystack";

interface RegisterPageProps {
  searchParams: Promise<{ reference?: string }>;
}

export default function RegisterPage({ searchParams }: RegisterPageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#061329] text-white">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#FFC52F] border-t-transparent" />
        </main>
      }
    >
      <RegisterPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function RegisterPageContent({ searchParams }: RegisterPageProps) {
  const { reference: rawRef } = await searchParams;
  const reference = rawRef?.trim() || "";

  if (!reference) {
    return <UnverifiedPaymentView />;
  }

  let payment = getPaymentByReference(reference);

  if ((!payment || payment.status !== "verified") && getPaystackSecretKey()) {
    try {
      const verifyRes = await verifyPaystackTransaction(reference);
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
        payment = getPaymentByReference(reference);
      }
    } catch {
      // Handled below
    }
  }

  if (!payment || payment.status !== "verified" || !payment.transaction_id) {
    return <UnverifiedPaymentView reference={reference} />;
  }

  const existingRegistration = getRegistrationByReference(reference);
  if (existingRegistration) {
    redirect(
      `/success?token=${encodeURIComponent(existingRegistration.access_token)}`
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,rgba(255,197,47,0.12),transparent_55%),#061329] px-4 py-12 text-white">
      <div className="w-full max-w-lg rounded-3xl border border-[#FFC52F]/25 bg-[#0A1C38] p-6 shadow-2xl sm:p-9">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Payment Verified (₦3,000)
        </div>

        <h1 className="font-display mt-4 text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
          YOU&apos;RE ONE STEP AWAY!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#B8C2D1] sm:text-base">
          Your ₦3,000 payment has been verified. Complete your details below to
          receive your AI Money Playbook by email and unlock the WhatsApp
          community.
        </p>

        <RegistrationForm
          paymentReference={payment.reference}
          transactionId={payment.transaction_id}
          defaultEmail={payment.email}
        />

        <p className="mt-5 text-center text-xs text-[#64748B]">
          Payment Ref: {payment.reference}
        </p>
      </div>
    </main>
  );
}

function UnverifiedPaymentView({ reference }: { reference?: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#061329] px-4 py-12 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0A1C38] p-7 text-center shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FFC52F]/15 text-[#FFC52F]">
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <h1 className="mt-5 text-xl font-extrabold text-white">
          Verified Payment Required
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#B8C2D1]">
          Registration is only available after a verified ₦3,000 payment for the
          AI Money Playbook.
        </p>
        {reference ? (
          <p className="mt-3 text-xs text-[#64748B]">Reference: {reference}</p>
        ) : null}

        <div className="mt-6 space-y-3">
          {reference ? (
            <Link
              href={`/payment/callback?reference=${encodeURIComponent(reference)}`}
              className="block w-full rounded-xl bg-[#FFC52F] px-5 py-3.5 text-sm font-extrabold text-[#061329] transition hover:bg-[#FFAA18]"
            >
              Verify Payment Now
            </Link>
          ) : null}
          <Link
            href="/"
            className="block w-full rounded-xl border border-white/15 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/5"
          >
            Go to AI Money Playbook Page
          </Link>
        </div>
      </div>
    </main>
  );
}

