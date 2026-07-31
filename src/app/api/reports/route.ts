import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { salesInvoices, expenses, cashProfits, purchaseInvoices, monthlyOpeningBalance } from "@/db/schema";
import { gte, lte, and, eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "daily";
    const dateStr = searchParams.get("date") || new Date().toISOString();
    const date = new Date(dateStr);

    let startDate: Date;
    let endDate: Date;

    if (type === "daily") {
      startDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0);
      endDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);
    } else if (type === "monthly") {
      startDate = new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0);
      endDate = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);
    } else {
      startDate = new Date(date.getFullYear(), 0, 1, 0, 0, 0);
      endDate = new Date(date.getFullYear(), 11, 31, 23, 59, 59);
    }

    const [salesData, expenseData, cashData, purchaseData] = await Promise.all([
      db.select().from(salesInvoices).where(
        and(gte(salesInvoices.invoiceDate, startDate), lte(salesInvoices.invoiceDate, endDate))
      ),
      db.select().from(expenses).where(
        and(gte(expenses.expenseDate, startDate), lte(expenses.expenseDate, endDate))
      ),
      db.select().from(cashProfits).where(
        and(gte(cashProfits.profitDate, startDate), lte(cashProfits.profitDate, endDate))
      ),
      db.select().from(purchaseInvoices).where(
        and(gte(purchaseInvoices.invoiceDate, startDate), lte(purchaseInvoices.invoiceDate, endDate))
      ),
    ]);

    const monthBalanceResult = await db.select().from(monthlyOpeningBalance).where(
      and(
        eq(monthlyOpeningBalance.year, date.getFullYear()),
        eq(monthlyOpeningBalance.month, date.getMonth() + 1)
      )
    );
    const monthBalance = monthBalanceResult[0] || null;

    const totalSales = salesData.reduce((s, i) => s + parseFloat(String(i.totalAmount || 0)), 0);
    const totalExpenses = expenseData.reduce((s, i) => s + parseFloat(String(i.amount || 0)), 0);
    const totalCashProfit = cashData.reduce((s, i) => s + parseFloat(String(i.amount || 0)), 0);
    const totalPurchases = purchaseData.reduce((s, i) => s + parseFloat(String(i.totalAmount || 0)), 0);
    const totalProfit = salesData.reduce((s, i) => s + parseFloat(String(i.profitAmount || 0)), 0);
    const netProfit = totalProfit + totalCashProfit - totalExpenses;

    return NextResponse.json({
      totalSales,
      totalExpenses,
      totalCashProfit,
      totalPurchases,
      totalProfit,
      netProfit,
      monthOpeningBalance: monthBalance ? parseFloat(String(monthBalance.amount)) : 0,
      monthAppBalance: monthBalance ? parseFloat(String(monthBalance.appBalance)) : 0,
      salesCount: salesData.length,
      purchaseCount: purchaseData.length,
      startDate,
      endDate,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
