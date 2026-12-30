import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export type PaymentStatus = "initialized" | "verified" | "failed" | "abandoned";

export interface PaymentRecord {
  id: number;
  reference: string;
  transaction_id: string | null;
  email: string;
  amount_kobo: number;
  currency: string;
  status: PaymentStatus;
  channel: string | null;
  paid_at: string | null;
  raw_payload: string | null;
  created_at: string;
  updated_at: string;
}

export interface RegistrationRecord {
  id: number;
  payment_reference: string;
  transaction_id: string;
  full_name: string;
  email: string;
  whatsapp_phone: string;
  consent_accepted: number;
  access_token: string;
  email_status: string;
  created_at: string;
}

let dbInstance: DatabaseSync | null = null;

function getDbPath(): string {
  const customPath = process.env.DATABASE_PATH;
  if (customPath) {
    const dir = path.dirname(customPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return customPath;
  }

  const isServerless = Boolean(
    process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
  );

  if (!isServerless) {
    try {
      const dataDir = path.join(process.cwd(), "data");
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      return path.join(dataDir, "funnel.db");
    } catch {
      // Fall through to writable temp directory on read-only filesystems
    }
  }

  const tmpDir = path.join(os.tmpdir(), "never-broke-data");
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }
  return path.join(tmpDir, "funnel.db");
}

export function getDb(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = getDbPath();
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT UNIQUE NOT NULL,
      transaction_id TEXT,
      email TEXT NOT NULL,
      amount_kobo INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'NGN',
      status TEXT NOT NULL DEFAULT 'initialized',
      channel TEXT,
      paid_at TEXT,
      raw_payload TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      payment_reference TEXT UNIQUE NOT NULL REFERENCES payments(reference),
      transaction_id TEXT NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      whatsapp_phone TEXT NOT NULL,
      consent_accepted INTEGER NOT NULL DEFAULT 1,
      access_token TEXT UNIQUE NOT NULL,
      email_status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS funnel_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_name TEXT NOT NULL,
      reference TEXT,
      metadata TEXT,
      created_at TEXT NOT NULL
    );
  `);

  // Safe migration for existing databases created before email_status was added
  const regCols = db
    .prepare(`PRAGMA table_info(registrations)`)
    .all() as Array<{ name: string }>;
  if (!regCols.some((c) => c.name === "email_status")) {
    db.exec(
      `ALTER TABLE registrations ADD COLUMN email_status TEXT NOT NULL DEFAULT 'pending';`
    );
  }

  dbInstance = db;
  return db;
}

export function createInitializedPayment(params: {
  reference: string;
  email: string;
  amountKobo: number;
  currency: string;
}): void {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO payments (reference, email, amount_kobo, currency, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'initialized', ?, ?)
  `);
  stmt.run(
    params.reference,
    params.email.trim().toLowerCase(),
    params.amountKobo,
    params.currency,
    now,
    now
  );
}

export function getPaymentByReference(
  reference: string
): PaymentRecord | undefined {
  const db = getDb();
  const stmt = db.prepare(`SELECT * FROM payments WHERE reference = ? LIMIT 1`);
  return stmt.get(reference) as PaymentRecord | undefined;
}

export function markPaymentVerified(params: {
  reference: string;
  transactionId: string;
  email: string;
  amountKobo: number;
  currency: string;
  channel?: string | null;
  paidAt?: string | null;
  rawPayload?: string | null;
}): { alreadyVerified: boolean } {
  const db = getDb();
  const existing = getPaymentByReference(params.reference);
  const now = new Date().toISOString();

  if (existing && existing.status === "verified") {
    return { alreadyVerified: true };
  }

  if (!existing) {
    const insertStmt = db.prepare(`
      INSERT INTO payments (
        reference, transaction_id, email, amount_kobo, currency, status,
        channel, paid_at, raw_payload, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 'verified', ?, ?, ?, ?, ?)
    `);
    insertStmt.run(
      params.reference,
      params.transactionId,
      params.email.trim().toLowerCase(),
      params.amountKobo,
      params.currency,
      params.channel ?? null,
      params.paidAt ?? now,
      params.rawPayload ?? null,
      now,
      now
    );
    return { alreadyVerified: false };
  }

  const updateStmt = db.prepare(`
    UPDATE payments
    SET status = 'verified',
        transaction_id = ?,
        channel = COALESCE(?, channel),
        paid_at = COALESCE(?, paid_at),
        raw_payload = COALESCE(?, raw_payload),
        updated_at = ?
    WHERE reference = ? AND status != 'verified'
  `);
  updateStmt.run(
    params.transactionId,
    params.channel ?? null,
    params.paidAt ?? now,
    params.rawPayload ?? null,
    now,
    params.reference
  );

  return { alreadyVerified: false };
}

export function markPaymentStatus(params: {
  reference: string;
  status: Exclude<PaymentStatus, "verified">;
  transactionId?: string | null;
  rawPayload?: string | null;
}): void {
  const db = getDb();
  const existing = getPaymentByReference(params.reference);
  if (existing?.status === "verified") {
    // Never downgrade a verified payment
    return;
  }

  const now = new Date().toISOString();
  if (!existing) {
    return;
  }

  const stmt = db.prepare(`
    UPDATE payments
    SET status = ?,
        transaction_id = COALESCE(?, transaction_id),
        raw_payload = COALESCE(?, raw_payload),
        updated_at = ?
    WHERE reference = ? AND status != 'verified'
  `);
  stmt.run(
    params.status,
    params.transactionId ?? null,
    params.rawPayload ?? null,
    now,
    params.reference
  );
}

export function getRegistrationByReference(
  paymentReference: string
): RegistrationRecord | undefined {
  const db = getDb();
  const stmt = db.prepare(
    `SELECT * FROM registrations WHERE payment_reference = ? LIMIT 1`
  );
  return stmt.get(paymentReference) as RegistrationRecord | undefined;
}

export function getRegistrationByAccessToken(
  accessToken: string
): RegistrationRecord | undefined {
  const db = getDb();
  const stmt = db.prepare(
    `SELECT * FROM registrations WHERE access_token = ? LIMIT 1`
  );
  return stmt.get(accessToken) as RegistrationRecord | undefined;
}

export function createRegistration(params: {
  paymentReference: string;
  transactionId: string;
  fullName: string;
  email: string;
  whatsappPhone: string;
  consentAccepted: boolean;
  accessToken: string;
}): RegistrationRecord {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO registrations (
      payment_reference, transaction_id, full_name, email,
      whatsapp_phone, consent_accepted, access_token, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    params.paymentReference,
    params.transactionId,
    params.fullName.trim(),
    params.email.trim().toLowerCase(),
    params.whatsappPhone.trim(),
    params.consentAccepted ? 1 : 0,
    params.accessToken,
    now
  );

  return getRegistrationByReference(params.paymentReference)!;
}

export function updateRegistrationEmailStatus(
  accessToken: string,
  emailStatus: "sent" | "not_configured" | "failed"
): void {
  const db = getDb();
  db.prepare(
    `UPDATE registrations SET email_status = ? WHERE access_token = ?`
  ).run(emailStatus, accessToken);
}

export function logFunnelEvent(params: {
  eventName: string;
  reference?: string | null;
  metadata?: Record<string, unknown>;
}): void {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO funnel_events (event_name, reference, metadata, created_at)
    VALUES (?, ?, ?, ?)
  `);
  stmt.run(
    params.eventName,
    params.reference ?? null,
    params.metadata ? JSON.stringify(params.metadata) : null,
    now
  );
}

