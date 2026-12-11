import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ExpenseApp } from "@/components/ExpenseApp";
import { getCurrentUser } from "@/lib/dal";
import { todayKey } from "@/lib/expense";

export default function Home() {
  return (
    <Suspense fallback={<div className="mx-auto min-h-dvh w-full max-w-md bg-app" />}>
      <App />
    </Suspense>
  );
}

async function App() {
  // Reads the session cookie, so this renders per request ("today" stays current too).
  const user = await getCurrentUser();
  if (!user) redirect("/api/auth/clear-session");
  return (
    <ExpenseApp
      key={user.ledger} // remount (and reload data) when the account switches ledger
      today={todayKey()}
      user={{ name: user.name, email: user.email, ledger: user.ledger }}
    />
  );
}
