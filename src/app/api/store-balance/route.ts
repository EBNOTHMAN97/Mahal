import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { salesInvoices, expenses, cashProfits, purchaseInvoices, monthlyOpeningBalance } from "@/db/schema";
import { eq, and, gte, lte } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const year = parseInt(searchParams.get("year") || String(new Date().getFullYear()));
    const month = parseInt(searchParams.get("month") || String(new Date().getMonth() + 1));

    const startDate = new Date(year, month - 1, 1, 0, 0, 0);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const salesData = await db.select().from(salesInvoices).where(
      and(gte(salesInvoices.invoiceDate, startDate), lte(salesInvoices.invoiceDate, endDate))
    );
    const expenseData = await db.select().from(expenses).where(
      and(gte(expenses.expenseDate, startDate), lte(expenses.expenseDate, endDate))
    );
    const cashData = await db.select().from(cashProfits).where(
      and(gte(cashProfits.profitDate, startDate), lte(cashProfits.profitDate, endDate))
    );
    const purchaseData = await db.select().from(purchaseInvoices).where(
      and(gte(purchaseInvoices.invoiceDate, startDate), lte(purchaseInvoices.invoiceDate, endDate))
    );

    const [monthBalance] = await db.select().from(monthlyOpeningBalance).where(
      and(eq(monthlyOpeningBalance.year, year), eq(monthlyOpeningBalance.month, month))
    );

    const totalSales = salesData.reduce((s, i) => s + parseFloat(i.totalAmount as string), 0);
    const totalExpenses = expenseData.reduce((s, i) => s + parseFloat(i.amount as string), 0);
    const totalCashProfit = cashData.reduce((s, i) => s + parseFloat(i.amount as string), 0);
    const totalPurchasesPaid = purchaseData.reduce((s, i) => s + parseFloat(i.paidAmount as string), 0);
    const openingBalance = monthBalance ? parseFloat(monthBalance.amount as string) : 0;
    const appBalance = monthBalance ? parseFloat(monthBalance.appBalance as string) : 0;

    // Store balance = opening + sales + cash profit - expenses - purchases paid
    const storeBalance = openingBalance + totalSales + totalCashProfit - totalExpenses - totalPurchasesPaid + appBalance;

    return NextResponse.json({
      openingBalance,
      appBalance,
      totalSales,
      totalExpenses,
      totalCashProfit,
      totalPurchasesPaid,
      storeBalance,
      year,
      month,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
