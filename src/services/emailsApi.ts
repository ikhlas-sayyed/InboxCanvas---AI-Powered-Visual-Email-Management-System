import { http } from "./http";
import { EmailItem } from "../types";

export async function fetchEmails(): Promise<EmailItem[]> {
  const res = await http.get<EmailItem[]>("/emails");
  return res.data;
}


