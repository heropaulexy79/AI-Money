export interface EmailDeliveryResult {
  status: "sent" | "not_configured" | "failed";
  error?: string;
}

export async function sendPlaybookEmail(params: {
  to: string;
  fullName: string;
  paymentReference: string;
  accessToken: string;
  siteUrl: string;
}): Promise<EmailDeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "AI Money Playbook <onboarding@resend.dev>";

  if (!apiKey) {
    return {
      status: "not_configured",
      error: "RESEND_API_KEY is not configured.",
    };
  }

  const base = params.siteUrl.replace(/\/+$/, "");
  const downloadLink = `${base}/api/ebook/download?token=${encodeURIComponent(
    params.accessToken
  )}`;
  const communityPageLink = `${base}/success?token=${encodeURIComponent(
    params.accessToken
  )}`;

  const html = `
    <div style="background:#05070D;color:#FFFFFF;font-family:Arial,sans-serif;padding:32px 20px;">
      <div style="max-width:560px;margin:0 auto;background:#0A1C38;border:1px solid rgba(255,197,47,0.35);border-radius:16px;padding:32px;">
        <p style="color:#FFC52F;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;margin:0 0 12px;">
          AI MONEY PLAYBOOK FOR DUMMIES
        </p>
        <h1 style="font-size:26px;line-height:1.2;margin:0 0 16px;color:#FFFFFF;">
          Your Copy Is Ready, ${escapeHtml(params.fullName)}!
        </h1>
        <p style="color:#B8C2D1;font-size:15px;line-height:1.6;margin:0 0 24px;">
          Thank you for your ₦3,000 payment (Ref: <strong style="color:#FFFFFF;">${escapeHtml(
            params.paymentReference
          )}</strong>). You can download your copy of the AI Money Playbook and access the WhatsApp community below:
        </p>
        <div style="margin-bottom:16px;">
          <a href="${downloadLink}" style="display:inline-block;background:#FFC52F;color:#061329;font-weight:bold;font-size:15px;text-decoration:none;padding:14px 26px;border-radius:10px;">
            DOWNLOAD YOUR EBOOK
          </a>
        </div>
        <div style="margin-bottom:24px;">
          <a href="${communityPageLink}" style="display:inline-block;background:#25D366;color:#061329;font-weight:bold;font-size:15px;text-decoration:none;padding:14px 26px;border-radius:10px;">
            JOIN THE WHATSAPP COMMUNITY
          </a>
        </div>
        <p style="color:#64748B;font-size:12px;line-height:1.5;margin:0;">
          If the buttons above do not open, copy this link into your browser:<br />
          ${communityPageLink}
        </p>
      </div>
    </div>
  `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [params.to],
        subject: "Your AI Money Playbook + Community Access",
        html,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Resend email delivery failed:", errText);
      return { status: "failed", error: errText };
    }

    return { status: "sent" };
  } catch (error) {
    console.error("Email delivery exception:", error);
    return {
      status: "failed",
      error: error instanceof Error ? error.message : "Email send failed",
    };
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

