"use client";

import { useEffect, useRef, useState } from "react";
import { trackFunnelEvent } from "@/lib/analytics";
import { BookMockup } from "./BookMockup";
import { CheckoutModal } from "./CheckoutModal";
import { FaqAccordion } from "./FaqAccordion";
import { Reveal } from "./Reveal";
import { StickyMobileCta } from "./StickyMobileCta";

const OPPORTUNITY_CATEGORIES = [
  {
    title: "AI-Powered Content Creation",
    description:
      "Use modern AI tools to draft, edit, repurpose, and structure written, visual, and social media content faster.",
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 20h9M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "AI-Assisted Freelancing",
    description:
      "Deliver writing, research, administration, and client support services more efficiently using AI workflows.",
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
      </svg>
    ),
  },
  {
    title: "Business Automation",
    description:
      "Help small businesses streamline repetitive tasks, customer replies, and daily operations without complex code.",
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "AI-Powered Digital Products",
    description:
      "Organize useful knowledge, templates, and guides into digital resources people can purchase online.",
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" strokeLinecap="round" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
  },
  {
    title: "AI-Assisted Research & Productivity",
    description:
      "Summarize long documents, analyze market information, and organize ideas in a fraction of the usual time.",
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="11" cy="11" r="8" />
        <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "AI-Enhanced Marketing & Business Services",
    description:
      "Support brands with campaign ideas, product descriptions, ad angles, and customer communication.",
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 3v18h18" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18 9l-5 5-4-4-3 3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const AUDIENCE_LIST = [
  {
    label: "Students",
    detail: "Who want to develop practical digital skills beyond the classroom.",
  },
  {
    label: "Graduates",
    detail: "Looking for new, relevant opportunities in a changing job market.",
  },
  {
    label: "Professionals",
    detail: "Interested in building additional income streams alongside their work.",
  },
  {
    label: "Entrepreneurs",
    detail: "Who want to leverage AI to work smarter and serve customers better.",
  },
  {
    label: "Freelancers",
    detail: "Who want to expand their services and deliver faster results.",
  },
  {
    label: "Beginners",
    detail: "Who want to understand AI without learning programming first.",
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
    <div className="min-h-screen bg-[#061329] text-white">
      {/* Minimal Top Brand Bar */}
      <header className="border-b border-white/10 bg-[#061329]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFC52F] text-xs font-extrabold text-[#061329]">
              AI
            </span>
            <span className="text-sm font-extrabold tracking-wide text-white sm:text-base">
              AI MONEY PLAYBOOK
            </span>
          </div>

          <button
            type="button"
            onClick={() => handlePurchaseClick("header")}
            className="rounded-lg border border-[#FFC52F]/50 bg-[#FFC52F]/10 px-3.5 py-2 text-xs font-bold text-[#FFC52F] transition hover:bg-[#FFC52F] hover:text-[#061329] sm:text-sm"
          >
            Get Copy — ₦3,000
          </button>
        </div>
      </header>

      <main className="pb-24 md:pb-0">
        {/* SECTION 1: HERO — WIN THE FIRST FIVE SECONDS */}
        <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,rgba(255,197,47,0.14),transparent_55%),linear-gradient(180deg,#061329_0%,#0A1C38_100%)] pt-8 pb-16 sm:pt-14 sm:pb-24">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy */}
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#FFC52F]/35 bg-[#FFC52F]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FFC52F] sm:text-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FFC52F]" />
                2027 IS CLOSER THAN YOU THINK. ARE YOU PREPARED?
              </p>

              <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
                NEVER GO BROKE IN{" "}
                <span className="text-[#FFC52F]">2027.</span>
              </h1>

              <p className="mt-4 text-lg font-bold leading-snug text-[#FFAA18] sm:text-2xl">
                Discover Practical Ways to Turn AI Skills Into Income
                Opportunities.
              </p>

              {/* Mobile-first compact product visual above CTA on small screens */}
              <div className="my-7 flex justify-center lg:hidden">
                <BookMockup size="compact" />
              </div>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#B8C2D1] sm:text-lg">
                AI is changing how people work, create, sell and earn. Discover
                practical ways to use today&apos;s AI tools, identify
                opportunities and start building valuable skills, even if you
                have never written a line of code.
              </p>

              <div className="mt-5 inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#061329]/70 px-4 py-2.5">
                <svg
                  className="h-5 w-5 shrink-0 text-[#FFC52F]"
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
                <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-white sm:text-sm">
                  NO CODING REQUIRED TO GET STARTED.
                </span>
              </div>

              <div ref={heroCtaRef} className="mt-7 space-y-3">
                <p className="text-sm font-semibold text-[#B8C2D1]">
                  Get Your Copy for Just{" "}
                  <span className="text-xl font-extrabold text-[#FFC52F]">
                    ₦3,000.
                  </span>
                </p>

                <button
                  type="button"
                  onClick={() => handlePurchaseClick("hero")}
                  className="w-full rounded-2xl bg-[#FFC52F] px-7 py-4 text-base font-extrabold tracking-wide text-[#061329] shadow-[0_16px_40px_-10px_rgba(255,197,47,0.55)] transition hover:bg-[#FFAA18] active:scale-[0.99] sm:w-auto sm:px-9 sm:py-5 sm:text-lg"
                >
                  GET THE AI MONEY PLAYBOOK — ₦3,000
                </button>

                <p className="text-xs text-[#B8C2D1] sm:text-sm">
                  One-time payment. Instant access to the registration process.
                </p>
              </div>
            </div>

            {/* Desktop 3D Book Mockup */}
            <div className="hidden justify-center lg:col-span-5 lg:flex">
              <BookMockup size="hero" />
            </div>
          </div>

          {/* Animated gold accent line */}
          <div
            aria-hidden="true"
            className="gold-divider-glow mx-auto mt-14 h-px max-w-5xl bg-gradient-to-r from-transparent via-[#FFC52F]/60 to-transparent"
          />
        </section>

        {/* SECTION 2: THE PROBLEM — CREATE RECOGNITION */}
        <section className="bg-[#061329] py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFC52F]">
                The Reality Right Now
              </p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                THE WORLD IS CHANGING. YOUR INCOME STRATEGY SHOULD TOO.
              </h2>
              <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#B8C2D1] sm:text-lg">
                Artificial Intelligence is transforming how businesses operate and
                how people create value. Some people are already learning to use
                these tools to work smarter, offer services, create content and
                solve business problems. Meanwhile, many people are still
                watching from the sidelines because they don&apos;t know where
                to begin.
              </p>
            </Reveal>

            {/* Editorial contrast timeline instead of 4 generic boxes */}
            <div className="mt-10 border-l-2 border-[#FFC52F]/35 pl-6 sm:pl-8">
              <div className="space-y-7">
                {[
                  "You keep hearing about AI but don't know how to turn it into an opportunity.",
                  "You want to develop a valuable skill but don't know which direction to take.",
                  "You see people discussing AI income but struggle to separate practical opportunities from hype.",
                  "You want to explore new income streams without spending a fortune learning where to start.",
                ].map((point, index) => (
                  <Reveal key={point} delayMs={index * 70}>
                    <div className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-[#061329] bg-[#FFC52F] sm:-left-[39px]"
                      />
                      <p className="text-base font-medium leading-relaxed text-white sm:text-lg">
                        {point}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            <Reveal delayMs={150}>
              <div className="mt-10 rounded-2xl border border-[#FFC52F]/25 bg-[#0A1C38] p-6 sm:p-8">
                <p className="text-lg font-bold leading-relaxed text-white sm:text-xl">
                  You don&apos;t have to understand everything about AI before
                  you take your first step.{" "}
                  <span className="text-[#FFC52F]">
                    You just need a practical starting point.
                  </span>
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* SECTION 3: THE OPPORTUNITY — BUILD DESIRE */}
        <section className="bg-[#0A1C38] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <div className="max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFC52F]">
                  Where AI Creates Value
                </p>
                <h2 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                  AI IS MORE THAN A TECHNOLOGY TREND. IT IS A NEW OPPORTUNITY TO
                  CREATE VALUE.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#B8C2D1] sm:text-lg">
                  Across industries, people are exploring different ways to
                  apply AI tools depending on their interests, existing skills,
                  and willingness to learn:
                </p>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {OPPORTUNITY_CATEGORIES.map((item, idx) => (
                <Reveal key={item.title} delayMs={idx * 60}>
                  <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#061329] p-6 transition hover:border-[#FFC52F]/40">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFC52F]/15 text-[#FFC52F]">
                      {item.icon}
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#B8C2D1]">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            <p className="mt-6 text-xs text-[#B8C2D1]">
              Note: These categories illustrate broad areas of the AI economy
              that individuals explore based on their interests, effort, and
              market demand.
            </p>
          </div>
        </section>

        {/* SECTION 4: INTRODUCE THE PRODUCT */}
        <section className="bg-[#061329] py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
            <div className="flex justify-center lg:col-span-5">
              <Reveal>
                <BookMockup size="showcase" />
              </Reveal>
            </div>

            <div className="lg:col-span-7">
              <Reveal>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFC52F]">
                  The Guide
                </p>
                <h2 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                  MEET YOUR STARTING POINT: THE AI MONEY PLAYBOOK.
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
                  ].map((bullet) => (
                    <li key={bullet} className="flex items-start gap-3">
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
                        {bullet}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => handlePurchaseClick("product_intro")}
                    className="w-full rounded-2xl bg-[#FFC52F] px-7 py-4 text-base font-extrabold text-[#061329] shadow-[0_14px_32px_-10px_rgba(255,197,47,0.45)] transition hover:bg-[#FFAA18] sm:w-auto"
                  >
                    GET THE PLAYBOOK FOR ₦3,000
                  </button>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* SECTION 5: WHO IS THIS FOR? */}
        <section className="bg-[#0A1C38] py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFC52F]">
                Built for Beginners &amp; Action-Takers
              </p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                THIS PLAYBOOK IS FOR YOU IF...
              </h2>
            </Reveal>

            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              {AUDIENCE_LIST.map((audience, idx) => (
                <Reveal key={audience.label} delayMs={idx * 50}>
                  <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-[#061329]/90 p-5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFC52F]/15 text-sm font-extrabold text-[#FFC52F]">
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-white">
                        {audience.label}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#B8C2D1]">
                        {audience.detail}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delayMs={150}>
              <p className="mt-8 text-center text-base font-semibold text-[#FFAA18] sm:text-lg">
                You do not need to be a programmer, AI engineer or technology
                expert to begin exploring AI opportunities.
              </p>
            </Reveal>
          </div>
        </section>

        {/* SECTION 6: ADDRESS OBJECTIONS */}
        <section id="faq" className="bg-[#061329] py-16 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <Reveal>
              <p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-[#FFC52F]">
                Clear Answers
              </p>
              <h2 className="mt-3 text-center text-3xl font-extrabold text-white sm:text-4xl">
                YOU MAY BE WONDERING...
              </h2>
            </Reveal>

            <div className="mt-10">
              <FaqAccordion />
            </div>
          </div>
        </section>

        {/* SECTION 7: PRICE ANCHORING AND FINAL OFFER */}
        <section className="bg-[linear-gradient(180deg,#0A1C38_0%,#061329_100%)] py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <Reveal>
              <div className="mx-auto max-w-3xl text-center">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFC52F]">
                  Simple Perspective
                </p>
                <h2 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                  A BURGER TODAY OR A SKILLSET THAT COULD OPEN NEW OPPORTUNITIES
                  TOMORROW?
                </h2>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {/* Left: Burger */}
              <Reveal>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#061329]/80 p-7 text-center sm:p-8">
                  <div>
                    <span className="inline-block rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-[#B8C2D1]">
                      Short-Term Spend
                    </span>
                    <h3 className="mt-4 text-2xl font-extrabold text-white">
                      A Burger Today.
                    </h3>
                    <p className="mt-2 text-3xl font-extrabold text-[#B8C2D1]">
                      ₦3,000.
                    </p>
                  </div>
                  <p className="mt-6 text-base text-[#B8C2D1]">
                    An experience that lasts a few minutes.
                  </p>
                </div>
              </Reveal>

              {/* Right: Playbook */}
              <Reveal delayMs={80}>
                <div className="flex h-full flex-col justify-between rounded-2xl border-2 border-[#FFC52F] bg-[#0D2344] p-7 text-center shadow-[0_24px_60px_-20px_rgba(255,197,47,0.3)] sm:p-8">
                  <div>
                    <span className="inline-block rounded-full bg-[#FFC52F] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#061329]">
                      Educational Investment
                    </span>
                    <h3 className="mt-4 text-2xl font-extrabold text-white">
                      The AI Money Playbook.
                    </h3>
                    <p className="mt-2 text-3xl font-extrabold text-[#FFC52F]">
                      ₦3,000.
                    </p>
                  </div>
                  <p className="mt-6 text-base font-medium text-white">
                    An educational resource you can revisit as you explore AI
                    opportunities.
                  </p>
                </div>
              </Reveal>
            </div>

            <Reveal delayMs={120}>
              <div className="mt-10 rounded-3xl border border-[#FFC52F]/35 bg-[#0A1C38] p-7 text-center sm:p-10">
                <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#FFC52F]">
                  YOUR COPY FOR JUST ₦3,000.
                </p>
                <div className="mt-5 flex justify-center">
                  <button
                    type="button"
                    onClick={() => handlePurchaseClick("price_anchor")}
                    className="w-full rounded-2xl bg-[#FFC52F] px-8 py-4 text-base font-extrabold text-[#061329] shadow-[0_16px_40px_-10px_rgba(255,197,47,0.55)] transition hover:bg-[#FFAA18] active:scale-[0.99] sm:w-auto sm:px-10 sm:py-5 sm:text-lg"
                  >
                    YES! I WANT THE AI MONEY PLAYBOOK.
                  </button>
                </div>
                <p className="mt-3 text-xs text-[#B8C2D1] sm:text-sm">
                  One-time payment. No subscription.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* SECTION 8: FINAL CTA */}
        <section className="border-t border-white/10 bg-[#061329] py-16 sm:py-24">
          <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 sm:px-6 md:grid-cols-12">
            <div className="flex justify-center md:col-span-5">
              <Reveal>
                <BookMockup size="compact" />
              </Reveal>
            </div>

            <div className="text-center md:col-span-7 md:text-left">
              <Reveal>
                <h2 className="text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                  DON&apos;T JUST WATCH THE AI REVOLUTION. LEARN HOW TO
                  PARTICIPATE.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#B8C2D1] sm:text-lg">
                  Start exploring practical ways to use AI, build valuable skills
                  and discover new opportunities.
                </p>

                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => handlePurchaseClick("final_cta")}
                    className="w-full rounded-2xl bg-[#FFC52F] px-8 py-4 text-base font-extrabold text-[#061329] shadow-[0_16px_40px_-10px_rgba(255,197,47,0.5)] transition hover:bg-[#FFAA18] active:scale-[0.99] sm:w-auto sm:px-10 sm:py-5 sm:text-lg"
                  >
                    GET STARTED FOR ₦3,000.
                  </button>
                  <p className="mt-3 text-xs text-[#B8C2D1]">
                    Instant access to registration &amp; WhatsApp community after
                    payment.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-white/10 bg-[#040D1D] px-4 py-10 pb-28 text-center text-xs text-[#B8C2D1] sm:px-6 md:pb-10">
        <div className="mx-auto max-w-4xl space-y-3">
          <p className="font-bold text-white">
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

