import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { monthlyOpeningBalance } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const year = searchParams.get("year");
    const month = searchParams.get("month");
    if (year && month) {
      const [record] = await db.select().from(monthlyOpeningBalance)
        .where(and(eq(monthlyOpeningBalance.year, parseInt(year)), eq(monthlyOpeningBalance.month, parseInt(month))));
      return NextResponse.json(record || null);
    }
    const result = await db.select().from(monthlyOpeningBalance);
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { year, month, amount, appBalance } = body;
    // Upsert
    const [existing] = await db.select().from(monthlyOpeningBalance)
      .where(and(eq(monthlyOpeningBalance.year, year), eq(monthlyOpeningBalance.month, month)));
    if (existing) {
      const [updated] = await db.update(monthlyOpeningBalance).set({
        amount: String(amount),
        appBalance: String(appBalance || 0),
        updatedAt: new Date(),
      }).where(eq(monthlyOpeningBalance.id, existing.id)).returning();
      return NextResponse.json(updated);
    }
    const [record] = await db.insert(monthlyOpeningBalance).values({
      year,
      month,
      amount: String(amount),
      appBalance: String(appBalance || 0),
    }).returning();
    return NextResponse.json(record);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
