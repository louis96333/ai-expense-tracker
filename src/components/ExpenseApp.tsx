"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { formatAmount, type ExpenseItem } from "@/lib/expense";
import { DateStrip } from "./DateStrip";
import { ExpenseCard } from "./ExpenseCard";
import { MonthStats } from "./MonthStats";
import { StatsSkeleton } from "./StatsParts";
import { YearStats } from "./YearStats";
import { UserMenu } from "./UserMenu";
import { EditExpenseSheet } from "./EditExpenseSheet";
import { apiFetch } from "@/lib/api-client";
import { ApiKeySheet } from "./ApiKeySheet";
import { API_KEY_HEADER, getApiKey } from "@/lib/api-key";

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];
type Tab = "list" | "stats";

function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function ExpenseApp({
  today,
  user,
}: {
  today: string;
  user: { name: string; email: string; ledger: "personal" | "shared" };
}) {
  const [tab, setTab] = useState<Tab>("list");
  const [statsMode, setStatsMode] = useState<"month" | "year">("month");
  const yearView = tab === "stats" && statsMode === "year";
  const [selected, setSelected] = useState(today);
  const month = selected.slice(0, 7);

  // Month data; `loading` is derived so the effect never sets state synchronously.
  const [data, setData] = useState<{ month: string; version: number; expenses: ExpenseItem[] } | null>(null);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const loading = data?.month !== month || data.version !== version;

  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [editing, setEditing] = useState<ExpenseItem | null>(null);
  const closeEditor = useCallback(() => setEditing(null), []);
  const [keySheet, setKeySheet] = useState(false);
  const closeKeySheet = useCallback(() => setKeySheet(false), []);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ expenses: ExpenseItem[] }>(`/api/expenses?month=${month}`)
      .then((body) => {
        if (cancelled) return;
        setData({ month, version, expenses: body.expenses });
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setData({ month, version, expenses: [] });
        setError(err instanceof Error ? err.message : "讀取失敗");
      });
    return () => {
      cancelled = true;
    };
  }, [month, version]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const expenses = useMemo(() => (data?.month === month ? data.expenses : []), [data, month]);
  const daysWithExpenses = useMemo(() => new Set(expenses.map((e) => e.date)), [expenses]);
  const dayExpenses = expenses.filter((e) => e.date === selected);
  const dayTotals = dayExpenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.currency] = (acc[e.currency] ?? 0) + e.amount;
    return acc;
  }, {});

  const [y, m, d] = selected.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(y, m - 1, d).getDay()];

  function changeMonth(delta: number) {
    const next = shiftMonth(month, delta);
    setSelected(next === today.slice(0, 7) ? today : `${next}-01`);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || submitting) return;
    const apiKey = getApiKey();
    if (!apiKey) {
      setKeySheet(true); // BYOK: ask for the user's own key first
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const { expenses: added } = await apiFetch<{ expenses: ExpenseItem[] }>("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json", [API_KEY_HEADER]: apiKey },
        body: JSON.stringify({ text }),
      });
      if (added.length === 0) {
        setToast("沒有找到花費，換個說法試試");
      } else {
        setText("");
        setToast(`已新增 ${added.length} 筆`);
        setSelected(added[0].date); // jump to the day it was recorded on
        setTab("list");
        setVersion((v) => v + 1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "無法連線到伺服器");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-app text-zinc-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-app/85 pb-3 pt-[max(env(safe-area-inset-top),0.75rem)] backdrop-blur-xl">
        <div className="flex items-center justify-between px-5 pb-1">
          <p className="text-sm text-zinc-500">
            嗨，<span className="font-semibold text-zinc-900">{user.name}</span>
            <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-xs text-zinc-600 shadow-card ring-1 ring-black/5">
              {user.ledger === "shared" ? "👥 共同記帳本" : "👤 個人記帳本"}
            </span>
          </p>
          <UserMenu user={user} onOpenApiKey={() => setKeySheet(true)} />
        </div>
        <div className="flex items-center justify-between px-4 pb-3">
          <button
            onClick={() => changeMonth(yearView ? -12 : -1)}
            aria-label={yearView ? "上一年" : "上個月"}
            className="rounded-full p-2 text-zinc-500 active:bg-black/5"
          >
            <Chevron dir="left" />
          </button>
          <h1 className="text-lg font-bold tracking-tight text-zinc-900">{yearView ? `${y}年` : `${y}年${m}月`}</h1>
          <button
            onClick={() => changeMonth(yearView ? 12 : 1)}
            aria-label={yearView ? "下一年" : "下個月"}
            className="rounded-full p-2 text-zinc-500 active:bg-black/5"
          >
            <Chevron dir="right" />
          </button>
        </div>
        {tab === "stats" && (
          <div className="mx-4 grid grid-cols-2 rounded-full bg-zinc-200/70 p-1 text-sm" role="tablist">
            {(["month", "year"] as const).map((mode) => (
              <button
                key={mode}
                role="tab"
                aria-selected={statsMode === mode}
                onClick={() => setStatsMode(mode)}
                className={`rounded-full py-1.5 transition-colors ${
                  statsMode === mode ? "bg-white font-semibold text-zinc-900 shadow-card" : "text-zinc-500"
                }`}
              >
                {mode === "month" ? "月" : "年"}
              </button>
            ))}
          </div>
        )}
        {tab === "list" && (
          <DateStrip
            month={month}
            selected={selected}
            today={today}
            daysWithExpenses={daysWithExpenses}
            onSelect={setSelected}
          />
        )}
      </header>

      {/* Content; bottom padding leaves room for the input bar + tab bar */}
      <main className="flex-1 pb-44 pt-2">
        {error && (
          <p className="mx-4 mb-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-100">{error}</p>
        )}

        {tab === "list" ? (
          <div className="flex flex-col gap-3 px-4">
            <div className="flex items-end justify-between px-1">
              <p className="text-sm font-medium text-zinc-500">
                {m}月{d}日 星期{weekday}
              </p>
              <p className="font-mono text-sm font-semibold tabular-nums text-zinc-900">
                {Object.entries(dayTotals)
                  .map(([cur, amt]) => `-${formatAmount(amt, cur)}`)
                  .join(" · ") || "—"}
              </p>
            </div>
            {loading ? (
              <div className="flex flex-col gap-3">
                {[0, 1].map((i) => (
                  <div key={i} className="h-20 animate-pulse rounded-2xl bg-zinc-200/60" />
                ))}
              </div>
            ) : dayExpenses.length === 0 ? (
              <div className="mt-2 flex flex-col items-center gap-2 rounded-3xl bg-white py-14 text-zinc-400 shadow-card ring-1 ring-black/5">
                <span className="text-4xl">📝</span>
                <p className="text-sm">這天還沒有記帳</p>
              </div>
            ) : (
              dayExpenses.map((item) => (
                <ExpenseCard key={item.id} item={item} showRecorder={user.ledger === "shared"} onEdit={setEditing} />
              ))
            )}
          </div>
        ) : yearView ? (
          <YearStats
            key={y} // remount per year so the highlighted month resets
            year={y}
            isCurrentYear={y === Number(today.slice(0, 4))}
            initialMonth={m}
            version={version}
            onOpenMonth={(mm) => {
              const next = `${y}-${String(mm).padStart(2, "0")}`;
              setSelected(next === today.slice(0, 7) ? today : `${next}-01`);
              setStatsMode("month");
            }}
          />
        ) : loading ? (
          <StatsSkeleton />
        ) : (
          <MonthStats month={month} isCurrentMonth={month === today.slice(0, 7)} expenses={expenses} />
        )}
      </main>

      {editing && (
        <EditExpenseSheet
          item={editing}
          onClose={closeEditor}
          onSaved={(saved) => {
            setEditing(null);
            setToast("已更新");
            setSelected(saved.date); // follow it if the date changed
            setVersion((v) => v + 1);
          }}
          onDeleted={() => {
            setEditing(null);
            setToast("已刪除");
            setVersion((v) => v + 1);
          }}
        />
      )}

      {keySheet && <ApiKeySheet onClose={closeKeySheet} onSaved={() => setToast("已儲存 API Key")} />}

      {/* Toast */}
      {toast && (
        <div className="fixed inset-x-0 bottom-40 z-30 mx-auto w-fit rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-float">
          {toast}
        </div>
      )}

      {/* Bottom: input bar + tab bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-md border-t border-black/5 bg-white/85 backdrop-blur-xl">
        <form onSubmit={handleSubmit} className="flex items-center gap-2 px-4 pt-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={submitting}
            placeholder="例如：中午吃牛肉麵 200"
            className="h-12 min-w-0 flex-1 rounded-full bg-zinc-100 px-5 text-[16px] text-zinc-900 placeholder:text-zinc-400 transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={submitting || !text.trim()}
            aria-label="AI 記帳"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-white shadow-accent transition active:scale-95 disabled:opacity-40 disabled:shadow-none"
          >
            {submitting ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            )}
          </button>
        </form>
        <nav className="flex pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2">
          <TabButton active={tab === "list"} onClick={() => setTab("list")} label="明細" icon="list" />
          <TabButton active={tab === "stats"} onClick={() => setTab("stats")} label="統計" icon="stats" />
        </nav>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon: "list" | "stats";
}) {
  return (
    <button
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`flex flex-1 flex-col items-center gap-0.5 py-1 text-[11px] ${active ? "font-semibold text-accent" : "text-zinc-400"}`}
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        {icon === "list" ? (
          <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
        ) : (
          <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
        )}
      </svg>
      {label}
    </button>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d={dir === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
    </svg>
  );
}
