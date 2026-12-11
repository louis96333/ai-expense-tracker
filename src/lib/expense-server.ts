import "server-only";
import { CATEGORIES, type ExpenseItem } from "./expense";
import type { CurrentUser } from "./dal";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** The recorder (or an admin) may edit / delete an expense. */
export function canModify(user: CurrentUser, ownerId: unknown) {
  return user.role === "admin" || String(ownerId) === user.id;
}

/** Shape a DB document for the client. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toExpenseItem(doc: any, recordedBy: string, canEdit: boolean): ExpenseItem {
  return {
    id: String(doc._id),
    description: doc.description,
    amount: doc.amount,
    currency: doc.currency,
    category: doc.category,
    merchant: doc.merchant ?? null,
    payer: doc.payer ?? null,
    date: doc.date,
    note: doc.note ?? null,
    recordedBy,
    canEdit,
  };
}

export type ExpenseUpdate = Pick<
  ExpenseItem,
  "description" | "amount" | "currency" | "category" | "merchant" | "payer" | "date" | "note"
>;

function optionalText(v: unknown, max: number): string | null | undefined {
  if (v === null || v === undefined) return null;
  if (typeof v !== "string") return undefined; // invalid
  const t = v.trim();
  if (t.length > max) return undefined;
  return t || null;
}

/** Validate an edit from the client. Returns the clean fields, or an error message. */
export function parseExpenseUpdate(body: unknown): { data: ExpenseUpdate } | { error: string } {
  if (!body || typeof body !== "object") return { error: "資料格式錯誤" };
  const b = body as Record<string, unknown>;

  const description = typeof b.description === "string" ? b.description.trim() : "";
  if (!description) return { error: "請輸入項目名稱" };
  if (description.length > 50) return { error: "項目名稱最多 50 個字" };

  const amount = typeof b.amount === "number" ? b.amount : Number(b.amount);
  if (!Number.isFinite(amount) || amount <= 0) return { error: "金額必須大於 0" };
  if (amount > 1_000_000_000) return { error: "金額太大了" };

  const currency = typeof b.currency === "string" ? b.currency.trim().toUpperCase() : "";
  if (!/^[A-Z]{3}$/.test(currency)) return { error: "幣別需為 3 個英文字母，例如 TWD" };

  const category = typeof b.category === "string" ? b.category : "";
  if (!(CATEGORIES as readonly string[]).includes(category)) return { error: "分類不正確" };

  const date = typeof b.date === "string" ? b.date : "";
  if (!DATE_RE.test(date) || Number.isNaN(Date.parse(date))) return { error: "日期格式不正確" };

  const merchant = optionalText(b.merchant, 50);
  const payer = optionalText(b.payer, 30);
  const note = optionalText(b.note, 100);
  if (merchant === undefined) return { error: "店家最多 50 個字" };
  if (payer === undefined) return { error: "付款人最多 30 個字" };
  if (note === undefined) return { error: "備註最多 100 個字" };

  return {
    data: { description, amount: Math.round(amount * 100) / 100, currency, category, merchant, payer, date, note },
  };
}
