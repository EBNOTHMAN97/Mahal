import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { debtPayments, salesInvoices, purchaseInvoices } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const result = await db.select().from(debtPayments).orderBy(desc(debtPayments.paymentDate));
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, referenceId, amount, notes, paymentDate } = body;

    const [payment] = await db.insert(debtPayments).values({
      type,
      referenceId,
      amount: String(amount),
      notes,
      paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
    }).returning();

    // Update the invoice remaining amount
    const payAmt = parseFloat(amount);
    if (type === "customer") {
      const [inv] = await db.select().from(salesInvoices).where(eq(salesInvoices.id, referenceId));
      if (inv) {
        const newPaid = parseFloat(inv.paidAmount as string) + payAmt;
        const newRemaining = Math.max(0, parseFloat(inv.remainingAmount as string) - payAmt);
        await db.update(salesInvoices).set({
          paidAmount: String(newPaid),
          remainingAmount: String(newRemaining),
          updatedAt: new Date(),
        }).where(eq(salesInvoices.id, referenceId));
      }
    } else {
      const [inv] = await db.select().from(purchaseInvoices).where(eq(purchaseInvoices.id, referenceId));
      if (inv) {
        const newPaid = parseFloat(inv.paidAmount as string) + payAmt;
        const newRemaining = Math.max(0, parseFloat(inv.remainingAmount as string) - payAmt);
        await db.update(purchaseInvoices).set({
          paidAmount: String(newPaid),
          remainingAmount: String(newRemaining),
          updatedAt: new Date(),
        }).where(eq(purchaseInvoices.id, referenceId));
      }
    }

    return NextResponse.json(payment);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
