"use client";

import Image from "next/image";

interface BookMockupProps {
  size?: "hero" | "showcase" | "compact";
  priority?: boolean;
  className?: string;
}

export function BookMockup({
  size = "hero",
  priority = false,
  className = "",
}: BookMockupProps) {
  const sizeClasses =
    size === "hero"
      ? "w-[290px] sm:w-[360px] lg:w-[440px]"
      : size === "showcase"
        ? "w-[280px] sm:w-[340px] lg:w-[380px]"
        : "w-[240px] sm:w-[290px]";

  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
    >
      {/* Warm golden studio rim-light behind the book */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(255,197,47,0.22)_0%,rgba(255,165,31,0.08)_42%,transparent_72%)] blur-2xl"
      />

      <div className={`hero-book-float relative ${sizeClasses}`}>
        <div className="relative overflow-hidden rounded-2xl shadow-[0_32px_70px_-15px_rgba(0,0,0,0.9)] ring-1 ring-[#FFC52F]/25">
          <Image
            src="/book-cover.png"
            alt="Never Go Broke in 2027 — The Practical AI Income Guide"
            width={1024}
            height={1024}
            priority={priority}
            className="h-auto w-full object-cover"
          />
          {/* Subtle edge vignette to blend seamlessly into dark backgrounds */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_62%,rgba(5,7,13,0.45)_100%)]"
          />
        </div>
      </div>
    </div>
  );
}
