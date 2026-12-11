import { CATEGORY_ICON, CATEGORY_TINT, MAIN_CURRENCY, formatAmount, type CategoryTotal } from "@/lib/expense";

/** Big blue headline card: the period's total spending. */
export function TotalCard({ label, total, count }: { label: string; total: number; count: number }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2f86ea] via-accent to-[#174f9e] p-5 text-white shadow-accent">
      {/* soft light circles for depth */}
      <span className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10" />
      <span className="pointer-events-none absolute -bottom-16 right-16 h-32 w-32 rounded-full bg-white/5" />
      <p className="relative text-sm text-white/85">{label}</p>
      <p className="relative mt-1 font-mono text-4xl font-bold tracking-tight tabular-nums">
        {total.toLocaleString()}
        <span className="ml-1 text-base font-medium text-white/85">{MAIN_CURRENCY}</span>
      </p>
      <p className="relative mt-2 text-sm text-white/85">共 {count} 筆</p>
    </section>
  );
}

/** Ranked bar list of spending per category. Rows must be sorted high → low. */
export function CategoryBreakdown({
  title,
  rows,
  otherCurrencyCount,
  emptyText,
}: {
  title: string;
  rows: CategoryTotal[];
  otherCurrencyCount: number;
  emptyText: string;
}) {
  const total = rows.reduce((sum, r) => sum + r.amount, 0);
  const max = rows[0]?.amount ?? 0;

  return (
    <section className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-black/5">
      <h2 className="mb-4 text-sm font-semibold text-zinc-900">{title}</h2>
      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-400">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map(({ category, amount, count }) => {
            const pct = total ? Math.round((amount / total) * 100) : 0;
            return (
              <li key={category}>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium text-zinc-800">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg text-sm ${CATEGORY_TINT[category] ?? "bg-zinc-100"}`}
                    >
                      {CATEGORY_ICON[category] ?? "📦"}
                    </span>
                    {category}
                    <span className="text-xs font-normal text-zinc-400">{count} 筆</span>
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-zinc-900">
                    {formatAmount(amount, MAIN_CURRENCY)}
                    <span className="ml-2 inline-block w-9 text-right text-xs font-normal text-zinc-400">{pct}%</span>
                  </span>
                </div>
                <div className="ml-9 mt-1.5 h-2 rounded bg-zinc-100">
                  <div className="h-2 rounded bg-bar" style={{ width: `${max ? (amount / max) * 100 : 0}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {otherCurrencyCount > 0 && (
        <p className="mt-4 text-xs text-zinc-400">另有 {otherCurrencyCount} 筆非 {MAIN_CURRENCY} 支出未計入統計</p>
      )}
    </section>
  );
}

export function StatsSkeleton() {
  return (
    <div className="flex flex-col gap-4 px-4">
      <div className="h-32 animate-pulse rounded-3xl bg-zinc-200/60" />
      <div className="h-64 animate-pulse rounded-3xl bg-zinc-200/60" />
    </div>
  );
}
