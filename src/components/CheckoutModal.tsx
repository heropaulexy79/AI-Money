"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { trackFunnelEvent } from "@/lib/analytics";
import { isValidEmail } from "@/lib/validation";

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
}

export function CheckoutModal({ open, onClose }: CheckoutModalProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, loading, onClose]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!isValidEmail(trimmedEmail)) {
      setError("Please enter a valid email address for your receipt and access.");
      return;
    }

    setLoading(true);
    trackFunnelEvent("checkout_initiated", { email: trimmedEmail });

    try {
      const response = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const data = (await response.json()) as {
        authorizationUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.authorizationUrl) {
        setError(
          data.error || "Unable to start Paystack checkout. Please try again."
        );
        setLoading(false);
        return;
      }

      window.location.href = data.authorizationUrl;
    } catch {
      setError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#030A17]/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-t-2xl border border-[#FFC52F]/25 bg-[#0A1C38] p-6 pb-8 shadow-2xl sm:rounded-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFC52F]">
              Secure Checkout
            </p>
            <h2
              id="checkout-modal-title"
              className="mt-1 text-xl font-extrabold text-white"
            >
              Get the AI Money Playbook
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close checkout"
            className="rounded-lg p-1.5 text-[#B8C2D1] transition hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* Order Summary */}
        <div className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-[#061329] px-4 py-3.5">
          <div>
            <p className="text-sm font-bold text-white">
              AI Money Playbook for Dummies
            </p>
            <p className="text-xs text-[#B8C2D1]">
              One-time payment • Ebook sent to your email + WhatsApp community
            </p>
          </div>
          <span className="text-lg font-extrabold text-[#FFC52F]">₦3,000</span>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="checkout-email"
              className="block text-sm font-semibold text-white"
            >
              Email Address
            </label>
            <p className="mt-0.5 text-xs text-[#B8C2D1]">
              Your payment receipt and AI Money Playbook ebook will be sent to
              this email.
            </p>
            <input
              ref={inputRef}
              id="checkout-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder="you@example.com"
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-3.5 text-base text-white placeholder:text-[#64748B] focus:border-[#FFC52F] focus:outline-none focus:ring-2 focus:ring-[#FFC52F]/30"
            />
          </div>

          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
            >
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFC52F] px-6 py-4 text-base font-extrabold text-[#061329] shadow-[0_12px_30px_-8px_rgba(255,197,47,0.5)] transition hover:bg-[#FFAA18] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#061329] border-t-transparent" />
                Connecting to Paystack...
              </>
            ) : (
              "PAY ₦3,000 SECURELY WITH PAYSTACK"
            )}
          </button>

          <p className="text-center text-xs text-[#B8C2D1]">
            Protected by Paystack • Card, Bank Transfer, USSD &amp; Mobile Money
          </p>
        </form>
      </div>
    </div>
  );
}

