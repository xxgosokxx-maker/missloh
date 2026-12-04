import {
  createHmac,
  randomBytes,
  randomInt,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt) as (
  pwd: string,
  salt: Buffer,
  keylen: number
) => Promise<Buffer>;

const N = 16384;
const R = 8;
const P = 1;
const KEYLEN = 32;

export async function hashPin(pin: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scryptAsync(pin, salt, KEYLEN);
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPin(
  pin: string,
  stored: string | null | undefined
): Promise<boolean> {
  if (!stored) return false;
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const salt = Buffer.from(parts[4], "base64");
  const key = Buffer.from(parts[5], "base64");
  try {
    const test = await scryptAsync(pin, salt, key.length);
    return test.length === key.length && timingSafeEqual(test, key);
  } catch {
    return false;
  }
}

export function generatePin(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

function pinPepper(): string {
  const pepper = process.env.PIN_PEPPER || process.env.AUTH_SECRET;
  if (!pepper) {
    throw new Error("PIN_PEPPER (or AUTH_SECRET) must be set for PIN lookups");
  }
  return pepper;
}

// Deterministic, peppered key so sign-in can find the one matching student in
// a single indexed query instead of scrypt-verifying every PIN student.
// The pepper keeps the 6-digit PIN space out of reach of a precomputed table.
export function pinLookup(pin: string): string {
  return createHmac("sha256", pinPepper()).update(pin).digest("hex");
}
