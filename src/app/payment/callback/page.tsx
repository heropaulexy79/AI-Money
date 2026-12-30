"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { trackFunnelEvent } from "@/lib/analytics";

function PaymentCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const reference =
    searchParams.get("reference") || searchParams.get("trxref") || "";

  const [state, setState] = useState<"verifying" | "failed" | "missing">(
    reference ? "verifying" : "missing"
  );
  const [message, setMessage] = useState<string>(
    "Confirming your payment with Paystack..."
  );

  const runVerification = useCallback(async () => {
    if (!reference) {
      setState("missing");
      setMessage("No payment reference was found in the URL.");
      return;
    }

    try {
      const res = await fetch(
        `/api/payments/verify?reference=${encodeURIComponent(reference)}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        verified?: boolean;
        alreadyRegistered?: boolean;
        accessToken?: string | null;
        error?: string;
      };

      if (res.ok && data.verified) {
        trackFunnelEvent("payment_successful", { reference });
        if (data.alreadyRegistered && data.accessToken) {
          router.replace(`/success?token=${encodeURIComponent(data.accessToken)}`);
        } else {
          router.replace(`/register?reference=${encodeURIComponent(reference)}`);
        }
        return;
      }

      trackFunnelEvent("payment_failed", { reference });
      setState("failed");
      setMessage(
        data.error ||
          "We could not verify this payment as completed. If you cancelled or experienced a network drop, you can try again."
      );
    } catch {
      trackFunnelEvent("payment_failed", { reference });
      setState("failed");
      setMessage(
        "Network error while verifying your payment. Please check your connection and try again."
      );
    }
  }, [reference, router]);

  useEffect(() => {
    const id = setTimeout(() => {
      void runVerification();
    }, 0);
    return () => clearTimeout(id);
  }, [runVerification]);

  function handleRetry() {
    setState("verifying");
    setMessage("Confirming your payment with Paystack...");
    void runVerification();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#061329] px-4 py-12 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0A1C38] p-7 text-center shadow-2xl">
        {state === "verifying" ? (
          <>
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#FFC52F] border-t-transparent" />
            <h1 className="mt-6 text-xl font-extrabold text-white">
              Verifying Your Payment
            </h1>
            <p className="mt-2 text-sm text-[#B8C2D1]">{message}</p>
            <p className="mt-4 text-xs text-[#64748B]">
              Reference: {reference}
            </p>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-[#FFAA18]">
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4M12 16h.01" strokeLinecap="round" />
              </svg>
            </div>
            <h1 className="mt-5 text-xl font-extrabold text-white">
              Payment Not Verified Yet
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#B8C2D1]">
              {message}
            </p>

            <div className="mt-6 space-y-3">
              {reference ? (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="w-full rounded-xl bg-[#FFC52F] px-5 py-3.5 text-sm font-extrabold text-[#061329] transition hover:bg-[#FFAA18]"
                >
                  Check Payment Status Again
                </button>
              ) : null}

              <Link
                href="/"
                className="block w-full rounded-xl border border-white/15 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/5"
              >
                Return to Sales Page
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function PaymentCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#061329] text-white">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#FFC52F] border-t-transparent" />
        </main>
      }
    >
      <PaymentCallbackContent />
    </Suspense>
  );
}

