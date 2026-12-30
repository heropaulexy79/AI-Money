import crypto from "node:crypto";
import { PRODUCT_CURRENCY, PRODUCT_PRICE_KOBO } from "./constants";

const PAYSTACK_BASE_URL = "https://api.paystack.co";

export interface PaystackInitializeResponse {
  status: boolean;
  message: string;
  data?: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export interface PaystackVerifyData {
  id: number;
  status: string;
  reference: string;
  amount: number;
  currency: string;
  channel?: string;
  paid_at?: string;
  customer?: {
    email?: string;
  };
}

export interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data?: PaystackVerifyData;
}

export function getPaystackSecretKey(): string | null {
  const key = process.env.PAYSTACK_SECRET_KEY?.trim();
  return key && key.length > 0 ? key : null;
}

export function generatePaymentReference(): string {
  const uuid = crypto.randomUUID().replace(/-/g, "").slice(0, 16).toUpperCase();
  return `AMP-${uuid}`;
}

export async function initializePaystackTransaction(params: {
  email: string;
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}): Promise<PaystackInitializeResponse> {
  const secretKey = getPaystackSecretKey();
  if (!secretKey) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  }

  const response = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: PRODUCT_PRICE_KOBO,
      currency: PRODUCT_CURRENCY,
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata ?? {},
    }),
    cache: "no-store",
  });

  const data = (await response.json()) as PaystackInitializeResponse;
  if (!response.ok || !data.status || !data.data?.authorization_url) {
    throw new Error(data.message || "Unable to initialize Paystack checkout.");
  }

  return data;
}

export async function verifyPaystackTransaction(
  reference: string
): Promise<PaystackVerifyResponse> {
  const secretKey = getPaystackSecretKey();
  if (!secretKey) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  }

  const encodedRef = encodeURIComponent(reference);
  const response = await fetch(
    `${PAYSTACK_BASE_URL}/transaction/verify/${encodedRef}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
      cache: "no-store",
    }
  );

  const data = (await response.json()) as PaystackVerifyResponse;
  if (!response.ok) {
    throw new Error(data.message || "Unable to verify Paystack transaction.");
  }

  return data;
}

export function isValidVerifiedPaystackData(data: PaystackVerifyData | undefined): boolean {
  if (!data) return false;
  return (
    data.status === "success" &&
    data.amount === PRODUCT_PRICE_KOBO &&
    data.currency === PRODUCT_CURRENCY
  );
}

export function verifyPaystackWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const secretKey = getPaystackSecretKey();
  if (!secretKey || !signatureHeader) {
    return false;
  }

  const expectedHash = crypto
    .createHmac("sha512", secretKey)
    .update(rawBody)
    .digest("hex");

  const expectedBuffer = Buffer.from(expectedHash, "utf8");
  const receivedBuffer = Buffer.from(signatureHeader.trim(), "utf8");

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}

