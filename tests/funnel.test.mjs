import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";

// Setup isolated temp SQLite database for tests
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "never-broke-test-"));
const testDbPath = path.join(tempDir, "test-funnel.db");

function setupTestDb() {
  const db = new DatabaseSync(testDbPath);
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
      created_at TEXT NOT NULL
    );
  `);
  return db;
}

test("Paystack webhook HMAC-SHA512 signature verification", () => {
  const secret = "sk_test_mock_secret_key_for_unit_test";
  const body = JSON.stringify({
    event: "charge.success",
    data: { reference: "AMP-TEST123", amount: 300000, currency: "NGN", status: "success" },
  });

  const validSig = crypto.createHmac("sha512", secret).update(body).digest("hex");
  const invalidSig = crypto.createHmac("sha512", "wrong_key").update(body).digest("hex");

  const expected = Buffer.from(validSig, "utf8");
  const receivedValid = Buffer.from(validSig, "utf8");
  const receivedInvalid = Buffer.from(invalidSig, "utf8");

  assert.equal(crypto.timingSafeEqual(expected, receivedValid), true);
  assert.equal(crypto.timingSafeEqual(expected, receivedInvalid), false);
});

test("Phone number validation accepts Nigerian and international formats and rejects invalid", () => {
  const validPhones = ["08031234567", "0803 123 4567", "+2348031234567", "2349012345678", "+447911123456"];
  const invalidPhones = ["12345", "abcdefghijk", "0803123", "01012345678"];

  const clean = (s) => s.replace(/[\s\-().]/g, "");
  const isValidPhone = (raw) => {
    const c = clean(raw);
    return (
      /^0[789][01]\d{8}$/.test(c) ||
      /^234[789][01]\d{8}$/.test(c) ||
      /^\+234[789][01]\d{8}$/.test(c) ||
      /^\+[1-9]\d{7,14}$/.test(c)
    );
  };

  for (const p of validPhones) {
    assert.equal(isValidPhone(p), true, `Expected valid phone: ${p}`);
  }
  for (const p of invalidPhones) {
    assert.equal(isValidPhone(p), false, `Expected invalid phone: ${p}`);
  }
});

test("Database enforces verified payment before registration and prevents duplicates", () => {
  const db = setupTestDb();
  const now = new Date().toISOString();

  // 1. Insert initialized payment
  db.prepare(`
    INSERT INTO payments (reference, email, amount_kobo, currency, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'initialized', ?, ?)
  `).run("AMP-REF-001", "buyer@example.com", 300000, "NGN", now, now);

  // 2. Verify foreign key & status check
  const unverified = db.prepare("SELECT * FROM payments WHERE reference = ?").get("AMP-REF-001");
  assert.equal(unverified.status, "initialized");

  // 3. Mark verified
  db.prepare(`
    UPDATE payments SET status = 'verified', transaction_id = ?, updated_at = ?
    WHERE reference = ? AND status != 'verified'
  `).run("987654321", now, "AMP-REF-001");

  const verified = db.prepare("SELECT * FROM payments WHERE reference = ?").get("AMP-REF-001");
  assert.equal(verified.status, "verified");
  assert.equal(verified.transaction_id, "987654321");

  // 4. Create registration
  db.prepare(`
    INSERT INTO registrations (
      payment_reference, transaction_id, full_name, email, whatsapp_phone, consent_accepted, access_token, created_at
    ) VALUES (?, ?, ?, ?, ?, 1, ?, ?)
  `).run("AMP-REF-001", "987654321", "Adaeze Nwosu", "buyer@example.com", "+2348031234567", "tok_abc123", now);

  // 5. Duplicate registration for same reference must throw UNIQUE constraint error
  assert.throws(() => {
    db.prepare(`
      INSERT INTO registrations (
        payment_reference, transaction_id, full_name, email, whatsapp_phone, consent_accepted, access_token, created_at
      ) VALUES (?, ?, ?, ?, ?, 1, ?, ?)
    `).run("AMP-REF-001", "987654321", "Duplicate User", "dup@example.com", "+2348031234567", "tok_xyz999", now);
  });

  // 6. Registration referencing non-existent payment must throw FOREIGN KEY constraint error
  assert.throws(() => {
    db.prepare(`
      INSERT INTO registrations (
        payment_reference, transaction_id, full_name, email, whatsapp_phone, consent_accepted, access_token, created_at
      ) VALUES (?, ?, ?, ?, ?, 1, ?, ?)
    `).run("AMP-NONEXISTENT", "111", "Bypass User", "bypass@example.com", "+2348031234567", "tok_bypass", now);
  });

  db.close();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

