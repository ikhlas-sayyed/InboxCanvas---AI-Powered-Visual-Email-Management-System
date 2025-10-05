import { http } from "./http";

export function connectGmail() {
  const base = http.defaults.baseURL || "http://localhost:4000";
  window.location.href = `${base}/auth/google`;
}

export async function syncInitial() {
  const res = await http.get<{ ok: boolean; total: number }>("/gmail/sync-initial");
  return res.data;
}

export async function pollNew() {
  const res = await http.get<{ ok: boolean; newCount: number }>("/gmail/poll");
  return res.data;
}

export async function markRead(gmailId: string) {
  const res = await http.post<{ ok: boolean }>("/gmail/mark-read", { gmailId });
  return res.data;
}


