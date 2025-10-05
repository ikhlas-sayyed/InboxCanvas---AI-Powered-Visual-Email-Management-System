import { http } from "./http";

export async function getMe() {
  const res = await http.get<{ authenticated: boolean; user?: { id: string; email: string; name?: string } }>("/auth/me");
  return res.data;
}


