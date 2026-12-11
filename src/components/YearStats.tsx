"use client";

import { useEffect, useState } from "react";
import { MAIN_CURRENCY, formatAmount, type YearStats as YearStatsData } from "@/lib/expense";
import { CategoryBreakdown, StatsSkeleton, TotalCard } from "./StatsParts";
import { apiFetch } from "@/lib/api-client";

type Props = {
  year: number;
  isCurrentYear: boolean;
  /** Month (1-12) to highlight first: the selected month. */
  initialMonth: number;
  /** Re-fetch when this changes (e.g. after adding expenses). */
  version: number;
  onOpenMonth: (month: number) => void;
};

/** A year's total, spending per month (bar chart) and per category. */
export function YearStats({ year, isCurrentYear, initialMonth, version, onOpenMonth }: Props) {
  const [data, setData] = useState<{ key: string; stats: YearStatsData | null; error?: string } | null>(null);
  const [activeMonth, setActiveMonth] = useState(initialMonth);
  const key = `${year}:${version}`;

  useEffect(() => {
    let cancelled = false;
    apiFetch<YearStatsData>(`/api/stats?year=${year}`)
      .then((body) => {
        if (!cancelled) setData({ key, stats: body });
      })
      .catch((err) => {
        if (!cancelled) setData({ key, stats: null, error: err instanceof Error ? err.message : "讀取失敗" });
      });
    return () => {
      cancelled = true;
    };
  }, [year, key]);

  if (data?.key !== key) return <StatsSkeleton />;
  if (!data.stats) {
    return <p className="mx-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{data.error}</p>;
  }

  const { months, categories, otherCurrencyCount } = data.stats;
  const total = months.reduce((sum, m) => sum + m.amount, 0);
  const count = months.reduce((sum, m) => sum + m.count, 0);
  const max = Math.max(...months.map((m) => m.amount));
  const active = months[activeMonth - 1];

  return (
    <div className="flex flex-col gap-4 px-4">
      <TotalCard label={`${year}年${isCurrentYear ? "目前" : ""}支出`} total={total} count={count} />

      <section className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-black/5">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-zinc-900">每月支出</h2>
          <button
            onClick={() => onOpenMonth(activeMonth)}
            className="rounded-full bg-accent-soft px-3 py-1 text-sm text-accent active:opacity-70"
            aria-label={`查看${activeMonth}月統計`}
          >
            {activeMonth}月{" "}
            <span className="font-mono font-semibold tabular-nums">{formatAmount(active.amount, MAIN_CURRENCY)}</span>
            <span className="ml-1">›</span>
          </button>
        </div>

        {/* 12 bars anchored to a shared baseline; tap a bar to read its value. */}
        <div className="flex h-36 items-end gap-[2px] border-b border-zinc-200">
          {months.map((m, i) => {
            const month = i + 1;
            const isActive = month === activeMonth;
            const h = max ? (m.amount / max) * 100 : 0;
            return (
              <button
                key={month}
                onClick={() => setActiveMonth(month)}
                aria-label={`${month}月 ${formatAmount(m.amount, MAIN_CURRENCY)}`}
                aria-pressed={isActive}
                className="flex h-full flex-1 items-end justify-center"
              >
                <span
                  className={`w-full max-w-5 rounded-t ${isActive ? "bg-bar" : "bg-bar-muted"}`}
                  style={{ height: m.amount ? `max(${h}%, 3px)` : 0 }}
                />
              </button>
            );
          })}
        </div>
        <div className="mt-1.5 flex gap-[2px]">
          {months.map((_, i) => (
            <span
              key={i}
              className={`flex-1 text-center text-[10px] tabular-nums ${i + 1 === activeMonth ? "font-semibold text-accent" : "text-zinc-400"}`}
            >
              {i + 1}
            </span>
          ))}
        </div>
      </section>

      <CategoryBreakdown
        title={`${year}年各分類支出`}
        rows={categories}
        otherCurrencyCount={otherCurrencyCount}
        emptyText="這一年沒有記帳"
      />
    </div>
  );
}
