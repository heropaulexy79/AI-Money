"use client";

import { useState } from "react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Do I need to know how to code?",
    answer:
      "No. The guide is positioned for beginners and introduces opportunities that do not require coding to get started.",
  },
  {
    question: "Is this suitable for complete beginners?",
    answer:
      "Yes. It is designed to provide a practical starting point for people who are new to exploring AI income opportunities.",
  },
  {
    question: "Will this guarantee that I make money?",
    answer:
      "No guide can guarantee income. Your results depend on your effort, skills, execution, market demand and other factors. This playbook is an educational resource to help you understand potential opportunities.",
  },
  {
    question: "How much does it cost?",
    answer: "Just ₦3,000. A one-time payment.",
  },
  {
    question: "How do I receive the guide?",
    answer:
      "After your ₦3,000 Paystack payment and quick registration, the ebook is sent to your email address and you receive access to join the WhatsApp community.",
  },
  {
    question: "What happens after payment?",
    answer:
      "You will be directed to a short registration form to confirm your name, email, and WhatsApp number. Once completed, your ebook is sent to your email and you unlock the WhatsApp group invite.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className={`overflow-hidden rounded-2xl border transition-colors ${
              isOpen
                ? "border-[#FFC52F]/45 bg-[#0D2344]"
                : "border-white/10 bg-[#0A1C38]/80 hover:border-white/20"
            }`}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
            >
              <span className="text-base font-bold text-white sm:text-lg">
                {item.question}
              </span>
              <span
                aria-hidden="true"
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-transform duration-200 ${
                  isOpen
                    ? "rotate-45 border-[#FFC52F] bg-[#FFC52F] text-[#061329]"
                    : "border-white/15 text-[#FFC52F]"
                }`}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                </svg>
              </span>
            </button>

            <div
              className={`grid transition-all duration-200 ease-out ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-sm leading-relaxed text-[#B8C2D1] sm:px-6 sm:text-base">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

