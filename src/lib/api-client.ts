/** fetch + JSON for our API routes. A 401 means the session ended: go to the login page. */
export async function apiFetch<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);
  if (res.status === 401) {
    // A full reload on purpose: drops all client state of the ended session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
    throw new Error("請先登入");
  }
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? "發生錯誤");
  return body as T;
}
