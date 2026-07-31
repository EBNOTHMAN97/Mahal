import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { purchaseInvoices, purchaseInvoiceItems, products } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const invoices = await db
      .select()
      .from(purchaseInvoices)
      .orderBy(desc(purchaseInvoices.invoiceDate));

    const result = await Promise.all(
      invoices.map(async (inv) => {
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
          .where(eq(purchaseInvoiceItems.invoiceId, inv.id));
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
    const { supplierName, invoiceNumber, items, discountAmount, paidAmount, isCredit, notes, invoiceDate } = body;

    let total = 0;
    for (const item of items) {
      total += parseFloat(item.quantity) * parseFloat(item.buyPrice);
    }
    const discount = parseFloat(discountAmount || 0);
    const finalTotal = total - discount;
    const paid = parseFloat(paidAmount || 0);
    const remaining = finalTotal - paid;

    const [invoice] = await db.insert(purchaseInvoices).values({
      supplierName,
      invoiceNumber,
      totalAmount: String(finalTotal),
      discountAmount: String(discount),
      paidAmount: String(paid),
      remainingAmount: String(remaining),
      isCredit: isCredit || false,
      notes,
      invoiceDate: invoiceDate ? new Date(invoiceDate) : new Date(),
    }).returning();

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
      // Update product quantity and buy price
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
