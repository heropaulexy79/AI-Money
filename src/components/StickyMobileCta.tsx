"use client";

interface StickyMobileCtaProps {
  visible: boolean;
  onPurchaseClick: () => void;
}

export function StickyMobileCta({
  visible,
  onPurchaseClick,
}: StickyMobileCtaProps) {
  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-[#FFC52F]/25 bg-[#061329]/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-300 md:hidden ${
        visible ? "translate-y-0" : "translate-y-full pointer-events-none"
      }`}
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-extrabold tracking-wide text-white">
            AI MONEY PLAYBOOK — <span className="text-[#FFC52F]">₦3,000</span>
          </p>
          <p className="truncate text-[11px] text-[#B8C2D1]">
            One-time payment • No coding required
          </p>
        </div>

        <button
          type="button"
          onClick={onPurchaseClick}
          className="shrink-0 rounded-xl bg-[#FFC52F] px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-[#061329] shadow-[0_8px_20px_-4px_rgba(255,197,47,0.5)] active:scale-[0.98]"
        >
          GET YOUR COPY
        </button>
      </div>
    </div>
  );
}

