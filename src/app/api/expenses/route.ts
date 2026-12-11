import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Expense } from "@/models/Expense";
import { User } from "@/models/User";
import type { ExpenseItem } from "@/lib/expense";
import { getCurrentUser, visibleExpensesFilter } from "@/lib/dal";
import { canModify, toExpenseItem } from "@/lib/expense-server";

// GET /api/expenses?month=YYYY-MM → expenses in the user's ledger for that month, oldest first.
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "請先登入" }, { status: 401 });

  const month = new URL(req.url).searchParams.get("month");
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return NextResponse.json({ error: "month must be YYYY-MM" }, { status: 400 });
  }

  try {
    await connectDB();
    // Dates are stored as YYYY-MM-DD strings, so a string range covers the month.
    const docs = await Expense.find({ ...visibleExpensesFilter(user), date: { $gte: `${month}-01`, $lte: `${month}-31` } })
      .sort({ date: 1, createdAt: 1 })
      .lean();

    // Look up recorder names separately (not populate) so the raw userId stays available
    // for the permission check, even if that account has since been deleted.
    const ownerIds = [...new Set(docs.map((d) => String(d.userId)))];
    const owners = await User.find({ _id: { $in: ownerIds } }).select("name").lean<{ _id: unknown; name: string }[]>();
    const nameById = new Map(owners.map((u) => [String(u._id), u.name]));

    const expenses: ExpenseItem[] = docs.map((d) =>
      toExpenseItem(d, nameById.get(String(d.userId)) ?? "已刪除的使用者", canModify(user, d.userId))
    );
    return NextResponse.json({ expenses });
  } catch (err) {
    console.error("MongoDB error:", err);
    const message = err instanceof Error ? err.message : "Database error";
    return NextResponse.json({ error: `讀取失敗（MongoDB: ${message}）` }, { status: 500 });
  }
}
