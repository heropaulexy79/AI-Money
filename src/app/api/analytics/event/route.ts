import { NextRequest, NextResponse } from "next/server";
import { logFunnelEvent } from "@/lib/db";

const ALLOWED_EVENTS = new Set([
  "landing_page_view",
  "purchase_cta_click",
  "checkout_initiated",
  "payment_successful",
  "payment_failed",
  "registration_page_viewed",
  "registration_completed",
  "whatsapp_group_clicked",
]);

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      eventName?: unknown;
      reference?: unknown;
      metadata?: unknown;
    };

    const eventName =
      typeof body.eventName === "string" ? body.eventName.trim() : "";

    if (!ALLOWED_EVENTS.has(eventName)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const reference =
      typeof body.reference === "string" ? body.reference.trim() : null;
    const metadata =
      body.metadata && typeof body.metadata === "object"
        ? (body.metadata as Record<string, unknown>)
        : undefined;

    logFunnelEvent({ eventName, reference, metadata });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

