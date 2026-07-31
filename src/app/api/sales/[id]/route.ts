import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { salesInvoices, salesInvoiceItems, products } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const [invoice] = await db.select().from(salesInvoices).where(eq(salesInvoices.id, parseInt(id)));
    if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });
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
      .where(eq(salesInvoiceItems.invoiceId, invoice.id));
    return NextResponse.json({ ...invoice, items });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { customerName, invoiceNumber, items, discountAmount, paidAmount, isCredit, notes, invoiceDate } = body;

    // Revert old items
    const oldItems = await db.select().from(salesInvoiceItems).where(eq(salesInvoiceItems.invoiceId, parseInt(id)));
    for (const oldItem of oldItems) {
      const [prod] = await db.select().from(products).where(eq(products.id, oldItem.productId));
      if (prod) {
        await db.update(products).set({
          quantity: String(parseFloat(prod.quantity as string) + parseFloat(oldItem.quantity as string)),
          updatedAt: new Date(),
        }).where(eq(products.id, oldItem.productId));
      }
    }
    await db.delete(salesInvoiceItems).where(eq(salesInvoiceItems.invoiceId, parseInt(id)));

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

    const [invoice] = await db.update(salesInvoices).set({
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
      updatedAt: new Date(),
    }).where(eq(salesInvoices.id, parseInt(id))).returning();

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

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const oldItems = await db.select().from(salesInvoiceItems).where(eq(salesInvoiceItems.invoiceId, parseInt(id)));
    for (const oldItem of oldItems) {
      const [prod] = await db.select().from(products).where(eq(products.id, oldItem.productId));
      if (prod) {
        await db.update(products).set({
          quantity: String(parseFloat(prod.quantity as string) + parseFloat(oldItem.quantity as string)),
          updatedAt: new Date(),
        }).where(eq(products.id, oldItem.productId));
      }
    }
    await db.delete(salesInvoices).where(eq(salesInvoices.id, parseInt(id)));
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
