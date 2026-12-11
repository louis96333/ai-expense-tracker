"use client";

import { useSyncExternalStore } from "react";

/**
 * BYOK: the user's own OpenAI API key lives only in this browser (localStorage).
 * It is sent with each AI request in the `X-OpenAI-Key` header and never saved on the server.
 */
const STORAGE_KEY = "openai-api-key";
export const API_KEY_HEADER = "X-OpenAI-Key";

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function getApiKey(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return ""; // storage blocked (e.g. some private modes)
  }
}

export function setApiKey(key: string) {
  localStorage.setItem(STORAGE_KEY, key.trim());
  emit();
}

export function clearApiKey() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage blocked: nothing saved anyway
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep other tabs in sync too.
  const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The saved key ("" when none). Always "" during server rendering. */
export function useApiKey(): string {
  return useSyncExternalStore(subscribe, getApiKey, () => "");
}

/** Show only the start and end of a key, e.g. "sk-proj…a1B2". */
export function maskApiKey(key: string) {
  return key.length <= 12 ? "••••" : `${key.slice(0, 7)}…${key.slice(-4)}`;
}
