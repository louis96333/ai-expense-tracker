import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

// Used when the cookie is validly signed but its user no longer exists:
// clear it, otherwise /login (proxy) and / (page) would redirect to each other forever.
export function GET(req: Request) {
  const res = NextResponse.redirect(new URL("/login", req.url));
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
