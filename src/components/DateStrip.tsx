"use client";

import { useEffect, useRef } from "react";

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

type Props = {
  month: string; // YYYY-MM
  selected: string; // YYYY-MM-DD
  today: string;
  daysWithExpenses: Set<string>;
  onSelect: (date: string) => void;
};

/** Horizontally swipeable row of every day in the month. */
export function DateStrip({ month, selected, today, daysWithExpenses, onSelect }: Props) {
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const selectedRef = useRef<HTMLButtonElement>(null);

  // Keep the selected day centred when it changes (or the month changes).
  useEffect(() => {
    selectedRef.current?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [selected, month]);

  return (
    <div className="no-scrollbar flex snap-x gap-2 overflow-x-auto px-4 py-2">
      {Array.from({ length: daysInMonth }, (_, i) => {
        const day = i + 1;
        const key = `${month}-${String(day).padStart(2, "0")}`;
        const weekday = WEEKDAYS[new Date(y, m - 1, day).getDay()];
        const isSelected = key === selected;
        const isToday = key === today;
        const hasExpense = daysWithExpenses.has(key);
        return (
          <button
            key={key}
            ref={isSelected ? selectedRef : undefined}
            onClick={() => onSelect(key)}
            aria-pressed={isSelected}
            aria-label={`${m}月${day}日 星期${weekday}`}
            className={`flex h-16 w-12 shrink-0 snap-center flex-col items-center justify-center rounded-2xl transition-colors ${
              isSelected
                ? "bg-accent text-white shadow-accent"
                : isToday
                  ? "bg-white text-accent shadow-card ring-1 ring-accent/40"
                  : "bg-white text-zinc-800 shadow-card ring-1 ring-black/5 active:bg-zinc-50"
            }`}
          >
            <span className={`text-[11px] ${isSelected ? "text-white/80" : isToday ? "font-medium text-accent" : "text-zinc-400"}`}>
              {isToday ? "今天" : weekday}
            </span>
            <span className="text-lg font-semibold leading-tight tabular-nums">{day}</span>
            <span
              className={`mt-0.5 h-1 w-1 rounded-full ${
                hasExpense ? (isSelected ? "bg-white" : "bg-accent") : "bg-transparent"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
