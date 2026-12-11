import { NextResponse } from "next/server";
import { getCurrentUser, visibleExpensesFilter } from "@/lib/dal";
import { connectDB } from "@/lib/mongodb";
import { Expense } from "@/models/Expense";
import { MAIN_CURRENCY, type CategoryTotal, type YearStats } from "@/lib/expense";

// GET /api/stats?year=YYYY → totals per month and per category in the user's ledger (main currency only).
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "請先登入" }, { status: 401 });

  const year = new URL(req.url).searchParams.get("year");
  if (!year || !/^\d{4}$/.test(year)) {
    return NextResponse.json({ error: "year must be YYYY" }, { status: 400 });
  }

  try {
    await connectDB();
    const inYear = { ...visibleExpensesFilter(user), date: { $gte: `${year}-01-01`, $lte: `${year}-12-31` } };

    const [groups, otherCurrencyCount] = await Promise.all([
      Expense.aggregate<{ _id: { month: string; category: string }; amount: number; count: number }>([
        { $match: { ...inYear, currency: MAIN_CURRENCY } },
        {
          $group: {
            _id: { month: { $substrBytes: ["$date", 5, 2] }, category: "$category" },
            amount: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
      ]),
      Expense.countDocuments({ ...inYear, currency: { $ne: MAIN_CURRENCY } }),
    ]);

    const months = Array.from({ length: 12 }, () => ({ amount: 0, count: 0 }));
    const categories = new Map<string, CategoryTotal>();
    for (const g of groups) {
      const m = months[Number(g._id.month) - 1];
      m.amount += g.amount;
      m.count += g.count;
      const c = categories.get(g._id.category) ?? { category: g._id.category, amount: 0, count: 0 };
      c.amount += g.amount;
      c.count += g.count;
      categories.set(g._id.category, c);
    }

    const stats: YearStats = {
      year: Number(year),
      months,
      categories: [...categories.values()].sort((a, b) => b.amount - a.amount),
      otherCurrencyCount,
    };
    return NextResponse.json(stats);
  } catch (err) {
    console.error("MongoDB error:", err);
    const message = err instanceof Error ? err.message : "Database error";
    return NextResponse.json({ error: `讀取失敗（MongoDB: ${message}）` }, { status: 500 });
  }
}
