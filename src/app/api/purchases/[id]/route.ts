import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { purchaseInvoices, purchaseInvoiceItems, products } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const [invoice] = await db.select().from(purchaseInvoices).where(eq(purchaseInvoices.id, parseInt(id)));
    if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const items = await db
      .select({
        id: purchaseInvoiceItems.id,
        productId: purchaseInvoiceItems.productId,
        productName: products.name,
        quantity: purchaseInvoiceItems.quantity,
        buyPrice: purchaseInvoiceItems.buyPrice,
        totalPrice: purchaseInvoiceItems.totalPrice,
      })
      .from(purchaseInvoiceItems)
      .leftJoin(products, eq(purchaseInvoiceItems.productId, products.id))
      .where(eq(purchaseInvoiceItems.invoiceId, invoice.id));
    return NextResponse.json({ ...invoice, items });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { supplierName, invoiceNumber, items, discountAmount, paidAmount, isCredit, notes, invoiceDate } = body;

    // Revert old items from inventory
    const oldItems = await db.select().from(purchaseInvoiceItems).where(eq(purchaseInvoiceItems.invoiceId, parseInt(id)));
    for (const oldItem of oldItems) {
      const [prod] = await db.select().from(products).where(eq(products.id, oldItem.productId));
      if (prod) {
        const newQty = parseFloat(prod.quantity as string) - parseFloat(oldItem.quantity as string);
        await db.update(products).set({ quantity: String(Math.max(0, newQty)), updatedAt: new Date() }).where(eq(products.id, oldItem.productId));
      }
    }
    await db.delete(purchaseInvoiceItems).where(eq(purchaseInvoiceItems.invoiceId, parseInt(id)));

    let total = 0;
    for (const item of items) {
      total += parseFloat(item.quantity) * parseFloat(item.buyPrice);
    }
    const discount = parseFloat(discountAmount || 0);
    const finalTotal = total - discount;
    const paid = parseFloat(paidAmount || 0);
    const remaining = finalTotal - paid;

    const [invoice] = await db.update(purchaseInvoices).set({
      supplierName,
      invoiceNumber,
      totalAmount: String(finalTotal),
      discountAmount: String(discount),
      paidAmount: String(paid),
      remainingAmount: String(remaining),
      isCredit: isCredit || false,
      notes,
      invoiceDate: invoiceDate ? new Date(invoiceDate) : new Date(),
      updatedAt: new Date(),
    }).where(eq(purchaseInvoices.id, parseInt(id))).returning();

    for (const item of items) {
      const qty = parseFloat(item.quantity);
      const price = parseFloat(item.buyPrice);
      await db.insert(purchaseInvoiceItems).values({
        invoiceId: invoice.id,
        productId: item.productId,
        quantity: String(qty),
        buyPrice: String(price),
        totalPrice: String(qty * price),
      });
      const [prod] = await db.select().from(products).where(eq(products.id, item.productId));
      if (prod) {
        await db.update(products).set({
          quantity: String(parseFloat(prod.quantity as string) + qty),
          buyPrice: String(price),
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
    const oldItems = await db.select().from(purchaseInvoiceItems).where(eq(purchaseInvoiceItems.invoiceId, parseInt(id)));
    for (const oldItem of oldItems) {
      const [prod] = await db.select().from(products).where(eq(products.id, oldItem.productId));
      if (prod) {
        const newQty = parseFloat(prod.quantity as string) - parseFloat(oldItem.quantity as string);
        await db.update(products).set({ quantity: String(Math.max(0, newQty)), updatedAt: new Date() }).where(eq(products.id, oldItem.productId));
      }
    }
    await db.delete(purchaseInvoices).where(eq(purchaseInvoices.id, parseInt(id)));
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
