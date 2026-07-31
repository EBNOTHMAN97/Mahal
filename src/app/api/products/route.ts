import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { eq, ilike, or } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    let result;
    if (search) {
      result = await db.select().from(products).where(ilike(products.name, `%${search}%`));
    } else {
      result = await db.select().from(products).orderBy(products.name);
    }
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, unit, buyPrice, sellPrice, quantity, minQuantity, openingStock } = body;
    const [product] = await db.insert(products).values({
      name,
      unit: unit || "قطعة",
      buyPrice: String(buyPrice || 0),
      sellPrice: String(sellPrice || 0),
      quantity: String(openingStock || quantity || 0),
      openingStock: String(openingStock || 0),
      minQuantity: String(minQuantity || 5),
    }).returning();
    return NextResponse.json(product);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
