import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cashProfits } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { amount, notes, profitDate } = body;
    const [profit] = await db.update(cashProfits).set({
      amount: String(amount),
      notes,
      profitDate: profitDate ? new Date(profitDate) : new Date(),
      updatedAt: new Date(),
    }).where(eq(cashProfits.id, parseInt(id))).returning();
    return NextResponse.json(profit);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.delete(cashProfits).where(eq(cashProfits.id, parseInt(id)));
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
