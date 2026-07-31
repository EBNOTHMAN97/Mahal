import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { salesInvoices, salesInvoiceItems, products } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const invoices = await db
      .select()
      .from(salesInvoices)
      .orderBy(desc(salesInvoices.invoiceDate));

    const result = await Promise.all(
      invoices.map(async (inv) => {
        const items = await db
          .select({
            id: salesInvoiceItems.id,
            productId: salesInvoiceItems.productId,
            productName: products.name,
            quantity: salesInvoiceItems.quantity,
            sellPrice: salesInvoiceItems.sellPrice,
            buyPrice: salesInvoiceItems.buyPrice,
            totalPrice: salesInvoiceItems.totalPrice,
          })
          .from(salesInvoiceItems)
          .leftJoin(products, eq(salesInvoiceItems.productId, products.id))
          .where(eq(salesInvoiceItems.invoiceId, inv.id));
        return { ...inv, items };
      })
    );
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customerName, invoiceNumber, items, discountAmount, paidAmount, isCredit, notes, invoiceDate } = body;

    let total = 0;
    let costTotal = 0;
    for (const item of items) {
      total += parseFloat(item.quantity) * parseFloat(item.sellPrice);
      costTotal += parseFloat(item.quantity) * parseFloat(item.buyPrice);
    }
    const discount = parseFloat(discountAmount || 0);
    const finalTotal = total - discount;
    const paid = parseFloat(paidAmount || 0);
    const remaining = finalTotal - paid;
    const profit = finalTotal - costTotal;

    const [invoice] = await db.insert(salesInvoices).values({
      customerName,
      invoiceNumber,
      totalAmount: String(finalTotal),
      discountAmount: String(discount),
      paidAmount: String(paid),
      remainingAmount: String(remaining),
      costAmount: String(costTotal),
      profitAmount: String(profit),
      isCredit: isCredit || false,
      notes,
      invoiceDate: invoiceDate ? new Date(invoiceDate) : new Date(),
    }).returning();

    for (const item of items) {
      const qty = parseFloat(item.quantity);
      const price = parseFloat(item.sellPrice);
      const cost = parseFloat(item.buyPrice);
      await db.insert(salesInvoiceItems).values({
        invoiceId: invoice.id,
        productId: item.productId,
        quantity: String(qty),
        sellPrice: String(price),
        buyPrice: String(cost),
        totalPrice: String(qty * price),
      });
      // Deduct from inventory
      const [prod] = await db.select().from(products).where(eq(products.id, item.productId));
      if (prod) {
        await db.update(products).set({
          quantity: String(Math.max(0, parseFloat(prod.quantity as string) - qty)),
          updatedAt: new Date(),
        }).where(eq(products.id, item.productId));
      }
    }

    return NextResponse.json(invoice);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
