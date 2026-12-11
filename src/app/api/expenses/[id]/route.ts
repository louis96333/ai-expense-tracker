import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser, visibleExpensesFilter, type CurrentUser } from "@/lib/dal";
import { canModify, parseExpenseUpdate, toExpenseItem } from "@/lib/expense-server";
import { Expense } from "@/models/Expense";
import { User } from "@/models/User";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Load an expense the user may change. Not in the user's ledger → 404 (don't reveal it exists);
 * in the ledger but recorded by someone else → 403.
 */
async function findModifiable(user: CurrentUser, id: string) {
  if (!isValidObjectId(id)) return { error: NextResponse.json({ error: "找不到這筆記帳" }, { status: 404 }) };
  await connectDB();
  const doc = await Expense.findOne({ _id: id, ...visibleExpensesFilter(user) });
  if (!doc) return { error: NextResponse.json({ error: "找不到這筆記帳" }, { status: 404 }) };
  if (!canModify(user, doc.userId)) {
    return { error: NextResponse.json({ error: "只有記錄者可以修改這筆記帳" }, { status: 403 }) };
  }
  return { doc };
}

// PATCH /api/expenses/:id → edit an expense
export async function PATCH(req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "請先登入" }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "資料格式錯誤" }, { status: 400 });
  }
  const parsed = parseExpenseUpdate(body);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const { id } = await params;
    const found = await findModifiable(user, id);
    if (found.error) return found.error;

    // Only the editable fields; userId / ledger / sourceText never change here.
    found.doc.set(parsed.data);
    await found.doc.save();

    const owner = await User.findById(found.doc.userId).select("name").lean<{ name: string }>();
    return NextResponse.json({ expense: toExpenseItem(found.doc, owner?.name ?? "已刪除的使用者", true) });
  } catch (err) {
    console.error("Update expense error:", err);
    return NextResponse.json({ error: "儲存失敗，請稍後再試" }, { status: 500 });
  }
}

// DELETE /api/expenses/:id → delete an expense
export async function DELETE(_req: Request, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "請先登入" }, { status: 401 });

  try {
    const { id } = await params;
    const found = await findModifiable(user, id);
    if (found.error) return found.error;
    await found.doc.deleteOne();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete expense error:", err);
    return NextResponse.json({ error: "刪除失敗，請稍後再試" }, { status: 500 });
  }
}
