export interface ValidationResult<T> {
  valid: boolean;
  data?: T;
  errors?: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

/**
 * Validates Nigerian local/international numbers (e.g. 08031234567, +2348031234567, 2348031234567)
 * as well as standard international E.164 numbers (+[country][number], 8 to 15 digits).
 */
export function normalizeAndValidatePhone(raw: string): {
  valid: boolean;
  normalized?: string;
  error?: string;
} {
  const cleaned = raw.replace(/[\s\-().]/g, "");

  // Nigerian local format: 070, 080, 081, 090, 091 (11 digits)
  if (/^0[789][01]\d{8}$/.test(cleaned)) {
    return {
      valid: true,
      normalized: `+234${cleaned.slice(1)}`,
    };
  }

  // Nigerian without leading +: 23470..., 23480..., 23481..., 23490..., 23491...
  if (/^234[789][01]\d{8}$/.test(cleaned)) {
    return {
      valid: true,
      normalized: `+${cleaned}`,
    };
  }

  // Nigerian with +234
  if (/^\+234[789][01]\d{8}$/.test(cleaned)) {
    return {
      valid: true,
      normalized: cleaned,
    };
  }

  // General international E.164 format (+ followed by 8-15 digits, not starting with +0)
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) {
    return {
      valid: true,
      normalized: cleaned,
    };
  }

  return {
    valid: false,
    error:
      "Enter a valid WhatsApp number (e.g. 0803 123 4567 or +234 803 123 4567).",
  };
}

export function validateRegistrationInput(input: {
  fullName?: unknown;
  email?: unknown;
  whatsappPhone?: unknown;
  consentAccepted?: unknown;
}): ValidationResult<{
  fullName: string;
  email: string;
  whatsappPhone: string;
  consentAccepted: boolean;
}> {
  const errors: Record<string, string> = {};

  const fullName =
    typeof input.fullName === "string" ? input.fullName.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const whatsappRaw =
    typeof input.whatsappPhone === "string" ? input.whatsappPhone.trim() : "";
  const consentAccepted = input.consentAccepted === true;

  if (fullName.length < 2 || fullName.length > 120) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  }

  if (!email || !isValidEmail(email)) {
    errors.email = "Please enter a valid email address.";
  }

  const phoneCheck = normalizeAndValidatePhone(whatsappRaw);
  if (!phoneCheck.valid || !phoneCheck.normalized) {
    errors.whatsappPhone =
      phoneCheck.error || "Please enter a valid WhatsApp phone number.";
  }

  if (!consentAccepted) {
    errors.consentAccepted =
      "Please accept the privacy consent to complete your registration.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      fullName,
      email: email.toLowerCase(),
      whatsappPhone: phoneCheck.normalized!,
      consentAccepted,
    },
  };
}

