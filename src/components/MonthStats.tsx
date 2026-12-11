import { MAIN_CURRENCY, type CategoryTotal, type ExpenseItem } from "@/lib/expense";
import { CategoryBreakdown, TotalCard } from "./StatsParts";

type Props = { month: string; isCurrentMonth: boolean; expenses: ExpenseItem[] };

/** One month's total plus spending per category. */
export function MonthStats({ month, isCurrentMonth, expenses }: Props) {
  const [y, m] = month.split("-").map(Number);
  const main = expenses.filter((e) => e.currency === MAIN_CURRENCY);

  const byCategory = new Map<string, CategoryTotal>();
  for (const e of main) {
    const c = byCategory.get(e.category) ?? { category: e.category, amount: 0, count: 0 };
    c.amount += e.amount;
    c.count += 1;
    byCategory.set(e.category, c);
  }
  const rows = [...byCategory.values()].sort((a, b) => b.amount - a.amount);

  return (
    <div className="flex flex-col gap-4 px-4">
      <TotalCard
        label={`${y}年${m}月${isCurrentMonth ? "目前" : ""}支出`}
        total={main.reduce((sum, e) => sum + e.amount, 0)}
        count={main.length}
      />
      <CategoryBreakdown
        title={`${m}月各分類支出`}
        rows={rows}
        otherCurrencyCount={expenses.length - main.length}
        emptyText="這個月沒有記帳"
      />
    </div>
  );
}
