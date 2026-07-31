import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { expenses } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const result = await db.select().from(expenses).orderBy(desc(expenses.expenseDate));
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { category, description, amount, expenseDate } = body;
    const [expense] = await db.insert(expenses).values({
      category,
      description,
      amount: String(amount),
      expenseDate: expenseDate ? new Date(expenseDate) : new Date(),
    }).returning();
    return NextResponse.json(expense);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
