import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cashProfits } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const result = await db.select().from(cashProfits).orderBy(desc(cashProfits.profitDate));
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { amount, notes, profitDate } = body;
    const [profit] = await db.insert(cashProfits).values({
      amount: String(amount),
      notes,
      profitDate: profitDate ? new Date(profitDate) : new Date(),
    }).returning();
    return NextResponse.json(profit);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
