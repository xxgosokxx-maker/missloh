import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users, sessions } from "@/lib/db/schema";
import { generatePin, hashPin, pinLookup } from "@/lib/pin";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "teacher") {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const { id } = await params;
  const [row] = await db
    .select({ authKind: users.authKind })
    .from(users)
    .where(eq(users.id, id));
  if (!row) {
    return new NextResponse("Not found", { status: 404 });
  }
  if (row.authKind !== "pin") {
    return new NextResponse("Not a PIN student", { status: 400 });
  }

  const pin = generatePin();
  const pinHash = await hashPin(pin);

  await db
    .update(users)
    .set({ pinHash, pinLookup: pinLookup(pin), pinUpdatedAt: new Date() })
    .where(eq(users.id, id));

  await db.delete(sessions).where(eq(sessions.userId, id));

  return NextResponse.json({ pin });
}
