// Shared between server and client.

export const CATEGORIES = ["飲食", "交通", "購物", "娛樂", "住宿", "生活用品", "醫療", "其他"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_ICON: Record<string, string> = {
  飲食: "🍜",
  交通: "🚌",
  購物: "🛍️",
  娛樂: "🎮",
  住宿: "🏨",
  生活用品: "🧴",
  醫療: "💊",
  其他: "📦",
};

// Soft tile behind each category's icon (decoration only; charts use the single bar color).
export const CATEGORY_TINT: Record<string, string> = {
  飲食: "bg-orange-50",
  交通: "bg-sky-50",
  購物: "bg-pink-50",
  娛樂: "bg-violet-50",
  住宿: "bg-indigo-50",
  生活用品: "bg-emerald-50",
  醫療: "bg-rose-50",
  其他: "bg-zinc-100",
};

export type ExpenseItem = {
  id: string;
  description: string;
  amount: number;
  currency: string;
  category: string;
  merchant: string | null;
  payer: string | null;
  date: string; // YYYY-MM-DD
  note: string | null;
  recordedBy: string; // name of the user who recorded it
  canEdit: boolean; // the signed-in user may edit / delete it (decided on the server)
};

// Amounts in different currencies can't be added up, so statistics use this one only.
export const MAIN_CURRENCY = "TWD";

export type CategoryTotal = { category: string; amount: number; count: number };

export type YearStats = {
  year: number;
  months: { amount: number; count: number }[]; // index 0 = January
  categories: CategoryTotal[]; // sorted by amount, high → low
  otherCurrencyCount: number;
};

export const APP_TIMEZONE = process.env.APP_TIMEZONE ?? "Asia/Taipei";

/** Today as YYYY-MM-DD in the app's timezone (server-side source of truth). */
export function todayKey(timeZone = APP_TIMEZONE) {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
}

export function formatAmount(amount: number, currency: string) {
  return `${amount.toLocaleString()} ${currency}`;
}
