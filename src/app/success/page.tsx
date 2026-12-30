import { Suspense } from "react";
import Link from "next/link";
import { WhatsAppCtaButton } from "@/components/WhatsAppCtaButton";
import { getRegistrationByAccessToken } from "@/lib/db";
import { verifySignedAccessToken } from "@/lib/token";

interface SuccessPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default function SuccessPage({ searchParams }: SuccessPageProps) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#061329] text-white">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#FFC52F] border-t-transparent" />
        </main>
      }
    >
      <SuccessPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SuccessPageContent({ searchParams }: SuccessPageProps) {
  const { token: rawToken } = await searchParams;
  const token = rawToken?.trim() || "";
  const dbRegistration = token ? getRegistrationByAccessToken(token) : undefined;
  const signedPayload = !dbRegistration && token ? verifySignedAccessToken(token) : null;

  const registration = dbRegistration
    ? {
        fullName: dbRegistration.full_name,
        email: dbRegistration.email,
        paymentReference: dbRegistration.payment_reference,
        emailStatus: dbRegistration.email_status,
        accessToken: dbRegistration.access_token,
      }
    : signedPayload
      ? {
          fullName: signedPayload.fullName,
          email: signedPayload.email,
          paymentReference: signedPayload.ref,
          emailStatus: signedPayload.emailStatus,
          accessToken: token,
        }
      : null;

  if (!registration) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#061329] px-4 py-12 text-white">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0A1C38] p-7 text-center shadow-2xl">
          <h1 className="text-xl font-extrabold text-white">
            Registration Required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#B8C2D1]">
            Please complete your payment and registration to access the AI Money
            Playbook community.
          </p>
          <Link
            href="/"
            className="mt-6 block w-full rounded-xl bg-[#FFC52F] px-5 py-3.5 text-sm font-extrabold text-[#061329] transition hover:bg-[#FFAA18]"
          >
            Return to Homepage
          </Link>
        </div>
      </main>
    );
  }

  const whatsappInviteUrl = process.env.WHATSAPP_GROUP_INVITE_URL?.trim() || "";
  const hasEbookDownload = Boolean(process.env.EBOOK_DOWNLOAD_URL?.trim());
  const emailSent = registration.emailStatus === "sent";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,rgba(255,197,47,0.14),transparent_55%),#061329] px-4 py-12 text-white">
      <div className="w-full max-w-lg rounded-3xl border border-[#FFC52F]/35 bg-[#0A1C38] p-7 shadow-2xl sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
          <svg
            className="h-8 w-8"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path
              d="M20 6L9 17l-5-5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <p className="mt-5 text-center text-xs font-bold uppercase tracking-[0.18em] text-[#FFC52F]">
          Registration Confirmed
        </p>

        <h1 className="font-display mt-2 text-center text-3xl font-bold uppercase leading-tight text-white sm:text-4xl">
          WELCOME TO THE AI MONEY PLAYBOOK COMMUNITY!
        </h1>

        <p className="mt-3 text-center text-sm leading-relaxed text-[#B8C2D1] sm:text-base">
          Your registration is complete,{" "}
          <span className="font-bold text-white">{registration.fullName}</span>
          .{" "}
          {emailSent
            ? `We have sent your AI Money Playbook to ${registration.email}.`
            : `Your copy is registered to ${registration.email}.`}
        </p>

        {/* Registration Confirmation Summary */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-[#061329] p-4 text-sm">
          <div className="flex items-center justify-between py-1">
            <span className="text-[#B8C2D1]">Registered Name</span>
            <span className="font-semibold text-white">
              {registration.fullName}
            </span>
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-[#B8C2D1]">Delivery Email</span>
            <span className="font-semibold text-white">
              {registration.email}
            </span>
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-[#B8C2D1]">Payment Ref</span>
            <span className="font-mono text-xs text-[#FFC52F]">
              {registration.paymentReference}
            </span>
          </div>
        </div>

        {/* Ebook Download + WhatsApp CTAs */}
        <div className="mt-7 space-y-3">
          {hasEbookDownload ? (
            <a
              href={`/api/ebook/download?token=${encodeURIComponent(
                registration.accessToken
              )}`}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FFC52F] px-7 py-4 font-display text-lg font-bold uppercase tracking-wider text-[#061329] shadow-[0_14px_34px_-10px_rgba(255,197,47,0.5)] transition hover:bg-[#FFA51F]"
            >
              DOWNLOAD YOUR EBOOK NOW
            </a>
          ) : null}

          {whatsappInviteUrl ? (
            <WhatsAppCtaButton
              inviteUrl={whatsappInviteUrl}
              reference={registration.paymentReference}
            />
          ) : (
            <div className="rounded-2xl border border-[#FFC52F]/35 bg-[#061329] p-5 text-center">
              <p className="text-sm font-bold text-[#FFC52F]">
                WhatsApp Group Link Not Configured Yet
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#B8C2D1]">
                Set <code className="text-white">WHATSAPP_GROUP_INVITE_URL</code>{" "}
                in your environment variables to activate the live WhatsApp
                community invite button.
              </p>
            </div>
          )}
        </div>

        {/* Next steps */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-[#061329]/60 p-5">
          <h2 className="text-sm font-bold text-white">What to do next:</h2>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#B8C2D1] sm:text-sm">
            <li>
              1. Check your email ({registration.email}) — including Spam or
              Promotions — for your AI Money Playbook copy.
            </li>
            <li>
              2. Tap the WhatsApp button above to join the official community
              group.
            </li>
            <li>
              3. Save the group and read the pinned welcome instructions once
              inside.
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}

