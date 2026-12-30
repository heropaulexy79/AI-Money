"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { trackFunnelEvent } from "@/lib/analytics";
import { BookMockup } from "./BookMockup";
import { CheckoutModal } from "./CheckoutModal";
import { FaqAccordion } from "./FaqAccordion";
import { Reveal } from "./Reveal";
import { StickyMobileCta } from "./StickyMobileCta";

const OPPORTUNITY_STREAMS = [
  {
    num: "01",
    title: "AI-Powered Content Creation",
    detail:
      "Draft, edit, and repurpose written, visual, and social content faster without starting from a blank page.",
  },
  {
    num: "02",
    title: "AI-Assisted Freelancing",
    detail:
      "Offer writing, research, admin, and client support services with higher speed and consistency.",
  },
  {
    num: "03",
    title: "Business Automation",
    detail:
      "Help everyday businesses streamline repetitive workflows and customer communication without coding.",
  },
  {
    num: "04",
    title: "AI-Powered Digital Products",
    detail:
      "Package practical knowledge, templates, and guides into digital resources people can buy online.",
  },
  {
    num: "05",
    title: "AI-Assisted Research & Productivity",
    detail:
      "Summarize long reports, analyze market trends, and organize ideas in a fraction of the usual time.",
  },
  {
    num: "06",
    title: "AI-Enhanced Marketing & Services",
    detail:
      "Support growing brands with campaign concepts, product copy, and structured customer messaging.",
  },
];

const AUDIENCE_SEGMENTS = [
  {
    who: "Students",
    line: "Who want to build relevant digital skills beyond the classroom.",
  },
  {
    who: "Graduates",
    line: "Looking for practical new directions in a fast-changing job market.",
  },
  {
    who: "Young Professionals",
    line: "Interested in exploring additional income streams alongside their work.",
  },
  {
    who: "Entrepreneurs",
    line: "Who want to leverage AI tools to work smarter and serve customers better.",
  },
  {
    who: "Freelancers & Creators",
    line: "Who want to expand their services and deliver faster results.",
  },
  {
    who: "Complete Beginners",
    line: "Who want to understand AI opportunities without learning programming first.",
  },
];

export function LandingFunnel() {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const heroCtaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    trackFunnelEvent("landing_page_view");
  }, []);

  useEffect(() => {
    const target = heroCtaRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyCta(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  function handlePurchaseClick(source: string) {
    trackFunnelEvent("purchase_cta_click", { source });
    setCheckoutOpen(true);
  }

  return (
    <div className="min-h-screen bg-[#05070D] text-white">
      {/* High-Contrast Direct-Response Announcement Strip */}
      <div className="bg-[#FFC52F] px-4 py-2 text-center text-[11px] font-bold uppercase tracking-[0.12em] text-[#061329] sm:text-xs">
        2027 EDITION • NO CODING REQUIRED • EBOOK SENT TO YOUR EMAIL + WHATSAPP
        COMMUNITY • JUST ₦3,000
      </div>

      {/* Minimal Sticky Campaign Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#05070D]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FFC52F]" />
            <span className="font-display text-base font-bold uppercase tracking-[0.12em] text-white sm:text-lg">
              AI Money Playbook
            </span>
          </div>

          <button
            type="button"
            onClick={() => handlePurchaseClick("header")}
            className="rounded-lg bg-[#FFC52F] px-4 py-2 font-display text-sm font-bold uppercase tracking-wider text-[#061329] transition hover:bg-[#FFA51F] sm:px-5"
          >
            Get Copy — ₦3,000
          </button>
        </div>
      </header>

      <main className="pb-24 md:pb-0">
        {/* ============================================================
            SECTION 1: DRAMATIC ASYMMETRIC HERO (BILLBOARD IMPACT)
        ============================================================ */}
        <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_78%_30%,rgba(255,197,47,0.18),transparent_52%),radial-gradient(ellipse_at_15%_85%,rgba(12,32,64,0.65),transparent_55%),linear-gradient(180deg,#05070D_0%,#061329_100%)] pt-8 pb-14 sm:pt-12 sm:pb-20 lg:pt-14 lg:pb-24">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            {/* Left High-Impact Sales Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded bg-[#FFC52F]/15 px-3 py-1.5 ring-1 ring-[#FFC52F]/40">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFC52F] sm:text-xs">
                  NO CODING REQUIRED TO GET STARTED.
                </span>
              </div>

              <h1 className="font-display mt-5 text-[42px] font-bold uppercase leading-[0.98] tracking-[-0.01em] text-white sm:text-6xl lg:text-[68px]">
                WHAT IF <span className="text-[#FFC52F]">₦3,000</span> COULD
                CHANGE HOW YOU APPROACH MONEY IN{" "}
                <span className="text-[#FFA51F]">2027?</span>
              </h1>

              {/* Mobile-first Book Presentation */}
              <div className="my-7 flex justify-center lg:hidden">
                <BookMockup size="compact" priority />
              </div>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B8C2D1] sm:text-lg lg:text-xl">
                Discover practical ways to use AI tools, build valuable skills,
                and explore new income opportunities—
                <span className="font-bold text-white">
                  even if you have never written a line of code.
                </span>
              </p>

              {/* Price & Primary CTA Lockup */}
              <div
                ref={heroCtaRef}
                className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7"
              >
                <button
                  type="button"
                  onClick={() => handlePurchaseClick("hero")}
                  className="group inline-flex w-full items-center justify-center gap-3 rounded-xl bg-[#FFC52F] px-8 py-4.5 font-display text-xl font-bold uppercase tracking-wider text-[#061329] shadow-[0_20px_50px_-10px_rgba(255,197,47,0.6)] transition hover:bg-[#FFA51F] active:scale-[0.99] sm:w-auto sm:px-10 sm:py-5 sm:text-2xl"
                >
                  GET YOUR AI MONEY PLAYBOOK
                  <svg
                    className="h-5 w-5 transition-transform group-hover:translate-x-1"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                  >
                    <path
                      d="M5 12h14M13 5l7 7-7 7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                <div className="flex items-baseline gap-2.5 sm:flex-col sm:gap-0">
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#B8C2D1]">
                    JUST
                  </span>
                  <span className="font-display text-4xl font-bold tracking-tight text-[#FFC52F] sm:text-5xl">
                    ₦3,000
                  </span>
                </div>
              </div>

              {/* Paystack & Instant Delivery Trust Strip */}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#B8C2D1] sm:text-sm">
                <span className="flex items-center gap-1.5 text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#25D366]" />
                  Ebook sent to your email
                </span>
                <span className="flex items-center gap-1.5 text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#25D366]" />
                  WhatsApp community access
                </span>
                <span>Paystack: Card • Bank Transfer • USSD</span>
              </div>
            </div>

            {/* Right Desktop 3D Book Showcase */}
            <div className="hidden justify-center lg:col-span-5 lg:flex">
              <BookMockup size="hero" priority />
            </div>
          </div>

          {/* 3-Step Friction-Remover Strip */}
          <div className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-4 border-y border-white/10 py-5 md:grid-cols-3 md:gap-8">
              {[
                {
                  step: "STEP 01",
                  title: "Pay ₦3,000 Securely",
                  desc: "Fast checkout via Paystack (Card, Transfer, or USSD).",
                },
                {
                  step: "STEP 02",
                  title: "30-Second Registration",
                  desc: "Confirm your name, email, and WhatsApp number.",
                },
                {
                  step: "STEP 03",
                  title: "Get Your Ebook + Community",
                  desc: "Playbook sent to your email + instant WhatsApp group invite.",
                },
              ].map((item) => (
                <div key={item.step} className="flex items-start gap-3.5">
                  <span className="rounded bg-[#FFC52F]/15 px-2.5 py-1 font-display text-xs font-bold tracking-wider text-[#FFC52F]">
                    {item.step}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{item.title}</p>
                    <p className="text-xs text-[#B8C2D1]">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 2: SPLIT-SCREEN VISUAL STORY — THE PROBLEM
        ============================================================ */}
        <section className="bg-[#061329] py-16 sm:py-24 lg:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
            <div className="lg:col-span-5">
              <Reveal>
                <div className="relative overflow-hidden rounded-2xl shadow-[0_30px_70px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/10">
                  <Image
                    src="/2.jpeg"
                    alt="Young Nigerian professional exploring AI income opportunities on a laptop"
                    width={960}
                    height={1440}
                    className="h-auto w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061329] via-transparent to-transparent opacity-70"
                  />
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-7">
              <Reveal>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFC52F]">
                  Chapter 01 — The Shift
                </p>
                <h2 className="font-display mt-3 text-3xl font-bold uppercase leading-[1.03] tracking-tight text-white sm:text-5xl lg:text-[54px]">
                  THE WORLD IS CHANGING.{" "}
                  <span className="text-[#FFC52F]">
                    YOUR INCOME STRATEGY SHOULD TOO.
                  </span>
                </h2>
                <p className="mt-5 text-base leading-relaxed text-[#B8C2D1] sm:text-lg">
                  AI is transforming how businesses operate and how people
                  create value. Some people are already using these tools to
                  work smarter and solve real problems—while others watch from
                  the sidelines.
                </p>
              </Reveal>

              <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
                {[
                  "You keep hearing about AI, but don't know how to turn it into a practical opportunity.",
                  "You want to develop a valuable digital skill, but don't know which direction to take.",
                  "You see people talking about AI income, yet struggle to separate real skills from online hype.",
                  "You want to explore new income streams without spending a fortune just to get started.",
                ].map((statement, i) => (
                  <Reveal key={statement} delayMs={i * 60}>
                    <div className="flex items-start gap-4 py-4">
                      <span className="font-display mt-0.5 text-lg font-bold text-[#FFC52F]">
                        0{i + 1}
                      </span>
                      <p className="text-sm font-medium leading-relaxed text-white sm:text-base">
                        {statement}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>

              <Reveal delayMs={140}>
                <p className="mt-7 border-l-4 border-[#FFC52F] pl-4 text-lg font-bold leading-snug text-white sm:text-xl">
                  You don&apos;t have to understand everything about AI before
                  taking your first step.{" "}
                  <span className="text-[#FFC52F]">
                    You just need a practical starting point.
                  </span>
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 3: THE OPPORTUNITY — EDITORIAL INDEX MATRIX
        ============================================================ */}
        <section className="bg-[#05070D] py-16 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-8">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFC52F]">
                    Chapter 02 — The Opportunity
                  </p>
                  <h2 className="font-display mt-3 text-3xl font-bold uppercase leading-[1.03] tracking-tight text-white sm:text-5xl lg:text-[54px]">
                    AI IS MORE THAN A TREND.{" "}
                    <span className="text-[#FFC52F]">
                      IT IS A NEW WAY TO CREATE VALUE.
                    </span>
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-[#B8C2D1] sm:text-base lg:col-span-4">
                  Depending on your interests, existing skills, and willingness
                  to learn, here are real areas people explore with AI tools:
                </p>
              </div>
            </Reveal>

            <div className="mt-12 grid gap-x-10 gap-y-8 border-t border-white/10 pt-10 md:grid-cols-2 lg:grid-cols-3">
              {OPPORTUNITY_STREAMS.map((item, idx) => (
                <Reveal key={item.num} delayMs={idx * 50}>
                  <div className="group border-b border-white/10 pb-7 transition-colors hover:border-[#FFC52F]/60">
                    <span className="font-display text-3xl font-bold text-[#FFC52F] transition-colors group-hover:text-[#FFA51F]">
                      {item.num}
                    </span>
                    <h3 className="mt-2.5 text-xl font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#B8C2D1]">
                      {item.detail}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            <p className="mt-6 text-xs text-[#64748B]">
              These categories illustrate areas of the AI economy that
              individuals explore based on their effort, skills, and market
              demand.
            </p>
          </div>
        </section>

        {/* ============================================================
            SECTION 4: PRODUCT SHOWCASE ("KNOWLEDGE IS YOUR NEXT ASSET")
        ============================================================ */}
        <section className="relative overflow-hidden bg-[linear-gradient(180deg,#0C2040_0%,#061329_100%)] py-16 sm:py-24 lg:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
            <div className="lg:col-span-6">
              <Reveal>
                <div className="overflow-hidden rounded-2xl shadow-[0_32px_80px_-20px_rgba(0,0,0,0.85)] ring-1 ring-[#FFC52F]/25">
                  <Image
                    src="/3.jpeg"
                    alt="Knowledge Is Your Next Asset — AI Money Playbook on laptop, tablet, and phone"
                    width={1024}
                    height={1024}
                    className="h-auto w-full object-cover"
                  />
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-6">
              <Reveal>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFC52F]">
                  Chapter 03 — The Playbook
                </p>
                <h2 className="font-display mt-3 text-3xl font-bold uppercase leading-[1.03] tracking-tight text-white sm:text-5xl lg:text-[52px]">
                  MEET YOUR STARTING POINT:{" "}
                  <span className="text-[#FFC52F]">THE AI MONEY PLAYBOOK.</span>
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#B8C2D1] sm:text-lg">
                  A beginner-friendly guide designed to help you understand how
                  AI tools can become practical instruments for creating value
                  and exploring income opportunities.
                </p>

                <ul className="mt-7 space-y-3.5">
                  {[
                    "Understand practical AI income opportunities.",
                    "Discover valuable skills worth developing.",
                    "Explore tools that can help you work smarter.",
                    "Learn where beginners can start.",
                    "Develop a better understanding of the evolving AI economy.",
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FFC52F] text-[#061329]">
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                        >
                          <path
                            d="M20 6L9 17l-5-5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                      <span className="text-base font-medium text-white">
                        {point}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => handlePurchaseClick("product_showcase")}
                    className="w-full rounded-xl bg-[#FFC52F] px-8 py-4 font-display text-lg font-bold uppercase tracking-wider text-[#061329] shadow-[0_16px_40px_-10px_rgba(255,197,47,0.5)] transition hover:bg-[#FFA51F] sm:w-auto sm:text-xl"
                  >
                    GET YOUR AI MONEY PLAYBOOK — ₦3,000
                  </button>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 5: WHO IS THIS FOR? (TYPOGRAPHIC SPLIT)
        ============================================================ */}
        <section className="bg-[#061329] py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
            <div className="lg:col-span-5">
              <Reveal>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFC52F]">
                  Built For Action-Takers
                </p>
                <h2 className="font-display mt-3 text-3xl font-bold uppercase leading-[1.03] tracking-tight text-white sm:text-5xl">
                  THIS PLAYBOOK IS{" "}
                  <span className="text-[#FFC52F]">FOR YOU</span> IF...
                </h2>
                <p className="mt-5 text-base font-semibold leading-relaxed text-[#FFA51F]">
                  You do not need to be a programmer, AI engineer or technology
                  expert to begin exploring AI opportunities.
                </p>
              </Reveal>
            </div>

            <div className="divide-y divide-white/10 border-t border-white/10 lg:col-span-7 lg:border-t-0">
              {AUDIENCE_SEGMENTS.map((seg, idx) => (
                <Reveal key={seg.who} delayMs={idx * 45}>
                  <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                    <span className="font-display text-xl font-bold uppercase tracking-wide text-white">
                      {seg.who}
                    </span>
                    <span className="text-sm text-[#B8C2D1] sm:text-right sm:text-base">
                      {seg.line}
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 6: THE ICONIC BURGER COMPARISON + OFFER STACK
        ============================================================ */}
        <section className="relative overflow-hidden bg-[radial-gradient(circle_at_center,rgba(255,197,47,0.14),transparent_60%),#05070D] py-16 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="mx-auto max-w-4xl text-center">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFC52F]">
                  Put ₦3,000 In Perspective
                </p>
                <h2 className="font-display mt-3 text-3xl font-bold uppercase leading-[1.03] tracking-tight text-white sm:text-5xl lg:text-[54px]">
                  A BURGER TODAY OR AN EDUCATIONAL RESOURCE FOR{" "}
                  <span className="text-[#FFC52F]">
                    TOMORROW&apos;S OPPORTUNITIES?
                  </span>
                </h2>
              </div>
            </Reveal>

            <div className="mt-12 grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <Reveal>
                  <div className="overflow-hidden rounded-2xl shadow-[0_30px_70px_-15px_rgba(0,0,0,0.9)] ring-1 ring-[#FFC52F]/30">
                    <Image
                      src="/1.jpeg"
                      alt="A Burger Today (₦3,000) vs Never Go Broke in 2027 AI Money Playbook (₦3,000)"
                      width={1024}
                      height={1024}
                      className="h-auto w-full object-cover"
                    />
                  </div>
                </Reveal>
              </div>

              <div className="space-y-5 lg:col-span-6">
                <Reveal>
                  <div className="border-l-2 border-white/25 bg-[#061329]/70 p-5 sm:p-6">
                    <div className="flex items-baseline justify-between">
                      <h3 className="font-display text-2xl font-bold uppercase text-white">
                        A Burger Today.
                      </h3>
                      <span className="font-display text-2xl font-bold text-[#B8C2D1]">
                        ₦3,000
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#B8C2D1] sm:text-base">
                      An experience that lasts a few minutes.
                    </p>
                  </div>
                </Reveal>

                <Reveal delayMs={80}>
                  <div className="border-l-4 border-[#FFC52F] bg-[#0C2040] p-6 shadow-[0_20px_50px_-15px_rgba(255,197,47,0.22)]">
                    <div className="flex items-baseline justify-between">
                      <h3 className="font-display text-2xl font-bold uppercase text-white">
                        The AI Money Playbook.
                      </h3>
                      <span className="font-display text-3xl font-bold text-[#FFC52F]">
                        ₦3,000
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-white sm:text-base">
                      An educational resource you can revisit as you explore AI
                      opportunities.
                    </p>

                    <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm text-[#B8C2D1]">
                      <p className="font-bold uppercase tracking-wider text-[#FFC52F]">
                        What you receive for ₦3,000:
                      </p>
                      <p className="text-white">
                        ✓ AI Money Playbook Ebook (Sent directly to your email)
                      </p>
                      <p className="text-white">
                        ✓ Access to join the AI Money Playbook WhatsApp Community
                      </p>
                    </div>
                  </div>
                </Reveal>

                <Reveal delayMs={140}>
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => handlePurchaseClick("burger_anchor")}
                      className="w-full rounded-xl bg-[#FFC52F] px-8 py-4.5 font-display text-xl font-bold uppercase tracking-wider text-[#061329] shadow-[0_18px_40px_-10px_rgba(255,197,47,0.6)] transition hover:bg-[#FFA51F] active:scale-[0.99] sm:text-2xl"
                    >
                      YES! SEND ME THE PLAYBOOK — ₦3,000
                    </button>
                    <p className="mt-3 text-xs text-[#B8C2D1]">
                      One-time payment. No subscription. Instant registration +
                      email delivery.
                    </p>
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 7: ADDRESS OBJECTIONS (FAQ)
        ============================================================ */}
        <section id="faq" className="bg-[#0C2040] py-16 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <Reveal>
              <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-[#FFC52F]">
                Questions Answered
              </p>
              <h2 className="font-display mt-3 text-center text-3xl font-bold uppercase tracking-tight text-white sm:text-5xl">
                YOU MAY BE WONDERING...
              </h2>
            </Reveal>

            <div className="mt-10">
              <FaqAccordion />
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 8: FINAL CINEMATIC CTA
        ============================================================ */}
        <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_bottom,rgba(255,197,47,0.16),transparent_60%),#05070D] py-16 sm:py-24 lg:py-28">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 md:grid-cols-12 lg:px-8">
            <div className="flex justify-center md:col-span-5">
              <Reveal>
                <BookMockup size="showcase" />
              </Reveal>
            </div>

            <div className="text-center md:col-span-7 md:text-left">
              <Reveal>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFC52F]">
                  Your Next Step
                </p>
                <h2 className="font-display mt-3 text-3xl font-bold uppercase leading-[1.03] tracking-tight text-white sm:text-5xl lg:text-[54px]">
                  DON&apos;T JUST WATCH THE AI REVOLUTION.{" "}
                  <span className="text-[#FFC52F]">
                    LEARN HOW TO PARTICIPATE.
                  </span>
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#B8C2D1] sm:text-lg">
                  Get the AI Money Playbook sent to your email and unlock access
                  to the WhatsApp community for a one-time payment of ₦3,000.
                </p>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => handlePurchaseClick("final_cta")}
                    className="w-full rounded-xl bg-[#FFC52F] px-9 py-4.5 font-display text-xl font-bold uppercase tracking-wider text-[#061329] shadow-[0_18px_45px_-10px_rgba(255,197,47,0.55)] transition hover:bg-[#FFA51F] active:scale-[0.99] sm:w-auto sm:py-5 sm:text-2xl"
                  >
                    GET YOUR AI MONEY PLAYBOOK — ₦3,000
                  </button>
                  <p className="mt-3 text-xs text-[#B8C2D1]">
                    One-time payment • Protected by Paystack • Ebook sent to
                    your email + WhatsApp community access
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-white/10 bg-[#05070D] px-4 py-10 pb-28 text-center text-xs text-[#B8C2D1] sm:px-6 md:pb-10">
        <div className="mx-auto max-w-4xl space-y-3">
          <p className="font-display text-sm font-bold uppercase tracking-[0.14em] text-white">
            AI Money Playbook for Dummies — Never Go Broke in 2027
          </p>
          <p className="leading-relaxed">
            Educational Disclaimer: This playbook is an educational resource
            designed to introduce practical AI tools and concepts. Purchasing
            this guide does not guarantee income, employment, clients, or
            financial results. Individual outcomes depend on effort, skill
            development, execution, and market demand.
          </p>
          <p className="pt-2 text-[#64748B]">
            &copy; 2026 AI Money Playbook. All rights reserved.
          </p>
        </div>
      </footer>

      <StickyMobileCta
        visible={showStickyCta && !checkoutOpen}
        onPurchaseClick={() => handlePurchaseClick("sticky_mobile")}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}
