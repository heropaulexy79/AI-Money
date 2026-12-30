import crypto from "node:crypto";

export interface SignedAccessPayload {
  ref: string;
  fullName: string;
  email: string;
  emailStatus: string;
}

function getSigningSecret(): string {
  return (
    process.env.ACCESS_TOKEN_SECRET?.trim() ||
    process.env.PAYSTACK_SECRET_KEY?.trim() ||
    "dev-only-fallback-secret"
  );
}

export function createSignedAccessToken(payload: SignedAccessPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySignedAccessToken(
  token: string
): SignedAccessPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, receivedSig] = parts;
  if (!encoded || !receivedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  const a = Buffer.from(expectedSig, "utf8");
  const b = Buffer.from(receivedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<SignedAccessPayload>;
    if (!parsed.ref || !parsed.fullName || !parsed.email) {
      return null;
    }
    return {
      ref: parsed.ref,
      fullName: parsed.fullName,
      email: parsed.email,
      emailStatus: parsed.emailStatus || "pending",
    };
  } catch {
    return null;
  }
}

