import { http } from "./http";

export async function categorizeInitial(emailSubjectsAndSenders: string[]) {
  const res = await http.post("/ai/categorize-initial", { emailSubjectsAndSenders });
  return res.data;
}

export async function summarizeEmail(sender: string, subject: string, body: string) {
  const res = await http.post("/ai/summarize-email", { sender, subject, body });
  return res.data;
}

export async function generateResponse(thread: string, intent: string, tone: string) {
  const res = await http.post("/ai/generate-response", { thread, intent, tone });
  return res.data;
}

export async function processAllEmails() {
  const res = await http.post("/ai/process-all", {});
  return res.data as { ok: boolean; processed: number };
}


