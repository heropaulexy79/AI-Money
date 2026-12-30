"use client";

import { useState } from "react";

interface BookMockupProps {
  size?: "hero" | "showcase" | "compact";
  className?: string;
}

export function BookMockup({ size = "hero", className = "" }: BookMockupProps) {
  const [customImageMissing, setCustomImageMissing] = useState(false);

  const dimensions =
    size === "hero"
      ? "w-[235px] h-[332px] sm:w-[270px] sm:h-[382px] lg:w-[300px] lg:h-[424px]"
      : size === "showcase"
        ? "w-[240px] h-[340px] sm:w-[280px] sm:h-[396px]"
        : "w-[200px] h-[284px] sm:w-[230px] sm:h-[326px]";

  return (
    <div className={`book-3d-wrapper relative flex items-center justify-center ${className}`}>
      {/* Subtle ambient studio glow behind the book */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(255,197,47,0.18)_0%,rgba(6,19,41,0)_70%)] blur-2xl"
      />

      <div className={`book-3d relative ${dimensions}`}>
        {/* 3D Book Spine */}
        <div
          aria-hidden="true"
          className="absolute inset-y-1 -left-4 w-5 origin-right rounded-l-sm bg-gradient-to-r from-[#040B18] via-[#0B1E3D] to-[#132E59] border-y border-l border-[#FFC52F]/35"
          style={{ transform: "rotateY(-80deg) translateX(2px)" }}
        />

        {/* 3D Page Stack Edge */}
        <div
          aria-hidden="true"
          className="absolute inset-y-2 -right-2.5 w-3 rounded-r-sm bg-gradient-to-b from-[#E5E9F0] via-[#CBD5E1] to-[#94A3B8] opacity-90 shadow-inner"
          style={{ transform: "translateZ(-6px)" }}
        />

        {/* Main Front Cover */}
        <div className="relative h-full w-full overflow-hidden rounded-r-xl rounded-l-sm border border-[#FFC52F]/45 bg-[#081730] shadow-[0_28px_60px_-15px_rgba(0,0,0,0.85)]">
          {!customImageMissing ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/images/playbook-cover.png"
              alt="AI Money Playbook for Dummies book cover"
              className="h-full w-full object-cover"
              onError={() => setCustomImageMissing(true)}
            />
          ) : (
            /* High-craft typographic cover matching the midnight navy & gold identity */
            <div className="relative flex h-full w-full flex-col justify-between bg-[radial-gradient(circle_at_80%_15%,rgba(255,197,47,0.22),transparent_48%),linear-gradient(165deg,#0E2547_0%,#061329_70%,#040D1D_100%)] p-5 sm:p-6">
              {/* Subtle geometric circuit grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15"
                style={{
                  backgroundImage:
                    "radial-gradient(#FFC52F 1px, transparent 1px)",
                  backgroundSize: "18px 18px",
                }}
              />

              {/* Top Eyebrow */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FFC52F]">
                  Beginner&apos;s Guide
                </span>
                <span className="rounded border border-[#FFC52F]/40 bg-[#FFC52F]/10 px-2 py-0.5 text-[10px] font-bold text-[#FFC52F]">
                  2027 EDITION
                </span>
              </div>

              {/* Center Title Block */}
              <div className="relative z-10 my-auto py-3">
                <div className="mb-3 h-0.5 w-12 bg-gradient-to-r from-[#FFC52F] to-[#FFAA18]" />
                <h3 className="text-2xl font-extrabold leading-[1.02] tracking-tight text-white sm:text-[28px]">
                  AI MONEY
                  <span className="block text-[#FFC52F]">PLAYBOOK</span>
                </h3>
                <div className="mt-2.5 inline-block rounded bg-[#FFC52F] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#061329]">
                  For Dummies
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#B8C2D1]">
                  Practical ways to turn AI tools into valuable skills &amp;
                  income opportunities.
                </p>
              </div>

              {/* Bottom Footer */}
              <div className="relative z-10 border-t border-[#FFC52F]/25 pt-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFAA18]">
                  Never Go Broke in 2027
                </p>
                <p className="mt-0.5 text-[10px] text-[#B8C2D1]">
                  No Coding Required
                </p>
              </div>
            </div>
          )}

          {/* Subtle glossy spine highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-white/15 to-transparent"
          />
        </div>
      </div>
    </div>
  );
}

