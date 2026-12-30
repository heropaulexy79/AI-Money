import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getRegistrationByAccessToken, logFunnelEvent } from "@/lib/db";
import { verifySignedAccessToken } from "@/lib/token";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")?.trim() || "";
  if (!token) {
    return NextResponse.json(
      { error: "Access token is required." },
      { status: 401 }
    );
  }

  const registration = getRegistrationByAccessToken(token);
  const signedPayload = !registration ? verifySignedAccessToken(token) : null;
  const paymentReference =
    registration?.payment_reference || signedPayload?.ref;

  if (!paymentReference) {
    return NextResponse.json(
      { error: "Invalid or unauthorized download token." },
      { status: 403 }
    );
  }

  logFunnelEvent({
    eventName: "ebook_download_requested",
    reference: paymentReference,
  });

  const externalUrl = process.env.EBOOK_DOWNLOAD_URL?.trim();
  if (externalUrl) {
    return NextResponse.redirect(externalUrl);
  }

  const localPdfPath = path.join(
    process.cwd(),
    "private",
    "ai-money-playbook.pdf"
  );
  if (fs.existsSync(localPdfPath)) {
    const fileBuffer = fs.readFileSync(localPdfPath);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          'attachment; filename="AI-Money-Playbook-For-Dummies.pdf"',
        "Cache-Control": "private, no-store",
      },
    });
  }

  return NextResponse.json(
    {
      error:
        "Ebook file is not configured yet. Set EBOOK_DOWNLOAD_URL or place private/ai-money-playbook.pdf on the server.",
    },
    { status: 503 }
  );
}

