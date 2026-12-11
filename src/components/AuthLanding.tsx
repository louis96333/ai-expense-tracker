
const FEATURES = [
  {
    icon: "🪄",
    tint: "bg-violet-50",
    title: "說一句就好",
    desc: "金額、分類、店家、日期，AI 自動幫你整理好，不用一格一格填。",
  },
  {
    icon: "📊",
    tint: "bg-sky-50",
    title: "每月每年一目了然",
    desc: "分類排行和每月趨勢，錢花在哪裡一眼就懂。",
  },
  {
    icon: "👥",
    tint: "bg-emerald-50",
    title: "自己記，或一起記",
    desc: "個人帳本只有自己看得到；共同帳本讓家人朋友一起記。",
  },
];

// Static example of what the AI does with one sentence.
const DEMO_INPUT = "昨天跟小美吃火鍋 1200，搭計程車回家 250";
const DEMO_ITEMS = [
  { icon: "🍲", tint: "bg-orange-50", title: "晚餐 火鍋", meta: "飲食 · 付款人 小美", amount: "1,200" },
  { icon: "🚕", tint: "bg-sky-50", title: "計程車", meta: "交通 · 回家", amount: "250" },
];

/** Landing page shell around an auth card (login / signup). */
export function AuthLanding({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-app text-zinc-900">
      {/* Soft background glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-[#2f86ea]/20 blur-3xl" />
        <div className="absolute -right-24 top-24 h-80 w-80 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-violet-200/30 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-5 pb-[max(env(safe-area-inset-bottom),2rem)] pt-[max(env(safe-area-inset-top),1.25rem)] sm:px-8">
        {/* Top bar */}
        <header className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2f86ea] to-[#174f9e] text-xl shadow-accent">
            💰
          </div>
          <span className="text-lg font-bold tracking-tight">AI 記帳本</span>
        </header>

        <main className="mt-10 grid gap-10 lg:mt-16 lg:grid-cols-[1.1fr_1fr] lg:gap-x-16 lg:gap-y-12">
          {/* Left column on desktop (hero + demo). On phones `contents` lets the form sit between them. */}
          <div className="contents lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:gap-12">
          {/* Hero */}
          <section className="order-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-accent shadow-card ring-1 ring-black/5 backdrop-blur">
              ✨ AI 智慧記帳
            </span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              一句話，
              <br />
              就<span className="bg-gradient-to-r from-[#2f86ea] to-[#174f9e] bg-clip-text text-transparent">記好一筆帳</span>
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-zinc-500 sm:text-lg">
              像傳訊息一樣輸入你的花費，AI 自動拆成一筆筆帳目。自己記帳，或和家人朋友共用一本帳。
            </p>
          </section>

          {/* Demo */}
          <section aria-label="使用範例" className="order-3">
            <div className="max-w-md rounded-[28px] bg-white/70 p-4 shadow-card ring-1 ring-black/5 backdrop-blur sm:p-5">
              <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-sm text-white shadow-accent">
                {DEMO_INPUT}
              </div>
              <p className="mb-2 mt-4 flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                <span className="text-accent">✨</span> AI 自動整理成 {DEMO_ITEMS.length} 筆
              </p>
              <div className="flex flex-col gap-2">
                {DEMO_ITEMS.map((item) => (
                  <div key={item.title} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-card ring-1 ring-black/5">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${item.tint}`}>
                      {item.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.title}</p>
                      <p className="truncate text-xs text-zinc-400">{item.meta}</p>
                    </div>
                    <span className="font-mono text-sm font-semibold tabular-nums">-{item.amount} TWD</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
          </div>

          {/* Login / signup card: `order-2` puts it between hero and demo on phones; right column on desktop */}
          <section className="order-2 w-full max-w-md lg:sticky lg:top-10 lg:col-start-2 lg:row-start-1 lg:justify-self-end lg:self-start">
            {children}
          </section>

          {/* Features */}
          {/* Phones: compact rows. Wider: three cards across the full width. */}
          <section aria-label="功能特色" className="order-4 grid gap-3 sm:grid-cols-3 lg:col-span-2 lg:gap-5">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="flex gap-3 rounded-3xl bg-white/70 p-4 shadow-card ring-1 ring-black/5 backdrop-blur sm:flex-col sm:gap-0 lg:p-6"
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${f.tint}`}>{f.icon}</div>
                <div>
                  <h3 className="font-semibold sm:mt-3">{f.title}</h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-zinc-500 sm:mt-1">{f.desc}</p>
                </div>
              </div>
            ))}
          </section>
        </main>

        <footer className="mt-14 text-center text-xs text-zinc-400">AI 記帳本 · 一句話記帳</footer>
      </div>
    </div>
  );
}
