"use server";

import { timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, classCodes } from "@/lib/db/schema";
import { pinLookup, verifyPin } from "@/lib/pin";
import { createStudentSession } from "@/lib/studentSession";
import { getIp, isRateLimited, recordAttempt } from "@/lib/rateLimit";

const GENERIC_ERROR = "Invalid class code or PIN.";

function constantTimeEquals(a: string, b: string): boolean {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ab.length !== bb.length) {
    const len = Math.max(ab.length, bb.length, 1);
    const pa = Buffer.alloc(len);
    const pb = Buffer.alloc(len);
    ab.copy(pa);
    bb.copy(pb);
    timingSafeEqual(pa, pb);
    return false;
  }
  return timingSafeEqual(ab, bb);
}

export async function studentSignInAction(
  _prev: unknown,
  formData: FormData
): Promise<{ ok: false; error: string } | void> {
  const classCode = String(formData.get("classCode") ?? "");
  const pin = String(formData.get("pin") ?? "");

  const ip = getIp(await headers());

  if (await isRateLimited(ip, "pin")) {
    return { ok: false, error: "Too many attempts. Try again in 15 minutes." };
  }

  const validCodes = await db.select({ code: classCodes.code }).from(classCodes);
  let codeOk = false;
  for (const row of validCodes) {
    if (constantTimeEquals(classCode, row.code)) codeOk = true;
  }
  if (validCodes.length === 0) {
    constantTimeEquals(classCode, classCode);
  }

  if (!codeOk) {
    await recordAttempt(ip, "class_code", false);
    await recordAttempt(ip, "pin", false);
    return { ok: false, error: GENERIC_ERROR };
  }

  const lookup = pinLookup(pin);
  const [match] = await db
    .select({ id: users.id, pinHash: users.pinHash })
    .from(users)
    .where(and(eq(users.authKind, "pin"), eq(users.pinLookup, lookup)))
    .limit(1);

  let matchedId: string | null = null;
  if (match && (await verifyPin(pin, match.pinHash))) {
    matchedId = match.id;
  } else {
    // Legacy PIN students created before pin_lookup existed can't be
    // backfilled without their plaintext PIN, so fall back to a scan of only
    // those rows and record the lookup on the first successful sign-in.
    const legacy = await db
      .select({ id: users.id, pinHash: users.pinHash })
      .from(users)
      .where(and(eq(users.authKind, "pin"), isNull(users.pinLookup)));
    for (const s of legacy) {
      if (await verifyPin(pin, s.pinHash)) {
        matchedId = s.id;
        await db
          .update(users)
          .set({ pinLookup: lookup })
          .where(eq(users.id, s.id));
        break;
      }
    }
  }

  if (!matchedId) {
    await recordAttempt(ip, "pin", false);
    return { ok: false, error: GENERIC_ERROR };
  }

  await recordAttempt(ip, "pin", true);
  await db
    .update(users)
    .set({ lastLoginAt: new Date() })
    .where(eq(users.id, matchedId));
  await createStudentSession(matchedId);
  redirect("/student");
}
