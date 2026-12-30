"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { trackFunnelEvent } from "@/lib/analytics";

interface RegistrationFormProps {
  paymentReference: string;
  transactionId: string;
  defaultEmail: string;
}

export function RegistrationForm({
  paymentReference,
  transactionId,
  defaultEmail,
}: RegistrationFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(defaultEmail);
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    trackFunnelEvent("registration_page_viewed", {
      reference: paymentReference,
    });
  }, [paymentReference]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentReference,
          fullName,
          email,
          whatsappPhone,
          consentAccepted,
        }),
      });

      const data = (await response.json()) as {
        success?: boolean;
        accessToken?: string;
        alreadyRegistered?: boolean;
        error?: string;
        errors?: Record<string, string>;
      };

      if (response.status === 409 && data.alreadyRegistered && data.accessToken) {
        router.replace(`/success?token=${encodeURIComponent(data.accessToken)}`);
        return;
      }

      if (!response.ok || !data.accessToken) {
        if (data.errors) setFieldErrors(data.errors);
        setFormError(data.error || "Please check your details and try again.");
        setSubmitting(false);
        return;
      }

      trackFunnelEvent("registration_completed", {
        reference: paymentReference,
      });
      router.replace(`/success?token=${encodeURIComponent(data.accessToken)}`);
    } catch {
      setFormError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
      {/* Hidden server-verified payment metadata */}
      <input type="hidden" name="paymentReference" value={paymentReference} />
      <input type="hidden" name="transactionId" value={transactionId} />
      <input type="hidden" name="paymentStatus" value="verified" />

      <div>
        <label
          htmlFor="fullName"
          className="block text-sm font-semibold text-white"
        >
          Full Name
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          required
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="e.g. Chinedu Okafor"
          className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-3.5 text-base text-white placeholder:text-[#64748B] focus:border-[#FFC52F] focus:outline-none focus:ring-2 focus:ring-[#FFC52F]/30"
        />
        {fieldErrors.fullName ? (
          <p className="mt-1.5 text-xs text-red-300">{fieldErrors.fullName}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-semibold text-white"
        >
          Email Address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-3.5 text-base text-white placeholder:text-[#64748B] focus:border-[#FFC52F] focus:outline-none focus:ring-2 focus:ring-[#FFC52F]/30"
        />
        {fieldErrors.email ? (
          <p className="mt-1.5 text-xs text-red-300">{fieldErrors.email}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="whatsappPhone"
          className="block text-sm font-semibold text-white"
        >
          WhatsApp Phone Number
        </label>
        <input
          id="whatsappPhone"
          name="whatsappPhone"
          type="tel"
          required
          autoComplete="tel"
          value={whatsappPhone}
          onChange={(e) => setWhatsappPhone(e.target.value)}
          placeholder="0803 123 4567 or +234 803 123 4567"
          className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-3.5 text-base text-white placeholder:text-[#64748B] focus:border-[#FFC52F] focus:outline-none focus:ring-2 focus:ring-[#FFC52F]/30"
        />
        {fieldErrors.whatsappPhone ? (
          <p className="mt-1.5 text-xs text-red-300">
            {fieldErrors.whatsappPhone}
          </p>
        ) : null}
      </div>

      <div className="rounded-xl border border-white/10 bg-[#061329]/70 p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={consentAccepted}
            onChange={(e) => setConsentAccepted(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-white/20 bg-[#061329] text-[#FFC52F] accent-[#FFC52F]"
          />
          <span className="text-xs leading-relaxed text-[#B8C2D1]">
            I consent to my name, email address, and WhatsApp phone number being
            used for AI Money Playbook product registration, community access
            verification, and relevant product communication.
          </span>
        </label>
        {fieldErrors.consentAccepted ? (
          <p className="mt-2 text-xs text-red-300">
            {fieldErrors.consentAccepted}
          </p>
        ) : null}
      </div>

      {formError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          {formError}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFC52F] px-6 py-4 text-base font-extrabold text-[#061329] shadow-[0_14px_32px_-10px_rgba(255,197,47,0.5)] transition hover:bg-[#FFAA18] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#061329] border-t-transparent" />
            Completing Registration...
          </>
        ) : (
          "COMPLETE REGISTRATION & ACCESS COMMUNITY"
        )}
      </button>
    </form>
  );
}

