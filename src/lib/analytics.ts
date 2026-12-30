"use client";

export type FunnelEventName =
  | "landing_page_view"
  | "purchase_cta_click"
  | "checkout_initiated"
  | "payment_successful"
  | "payment_failed"
  | "registration_page_viewed"
  | "registration_completed"
  | "whatsapp_group_clicked";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const META_EVENT_MAP: Record<FunnelEventName, string> = {
  landing_page_view: "ViewContent",
  purchase_cta_click: "Lead",
  checkout_initiated: "InitiateCheckout",
  payment_successful: "Purchase",
  payment_failed: "PaymentFailed",
  registration_page_viewed: "ViewContent",
  registration_completed: "CompleteRegistration",
  whatsapp_group_clicked: "Subscribe",
};

export function trackFunnelEvent(
  eventName: FunnelEventName,
  params?: Record<string, string | number | boolean | undefined>
): void {
  if (typeof window === "undefined") return;

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, {
        currency: "NGN",
        value: 3000,
        ...params,
      });
    }

    if (typeof window.fbq === "function") {
      const metaEvent = META_EVENT_MAP[eventName] || eventName;
      const isStandard = [
        "ViewContent",
        "Lead",
        "InitiateCheckout",
        "Purchase",
        "CompleteRegistration",
        "Subscribe",
      ].includes(metaEvent);

      window.fbq(isStandard ? "track" : "trackCustom", metaEvent, {
        currency: "NGN",
        value: 3000,
        ...params,
      });
    }

    // Fire-and-forget server-side audit log
    fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName,
        reference: typeof params?.reference === "string" ? params.reference : undefined,
        metadata: params ?? {},
      }),
      keepalive: true,
    }).catch(() => {
      // Ignore analytics network errors so UX is never disrupted
    });
  } catch {
    // Never break user flow for analytics
  }
}

