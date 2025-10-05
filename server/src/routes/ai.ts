import { Router } from 'express';
import { cerebrasChat } from '../services/cerebras';
import { PrismaClient } from '@prisma/client';

export const aiRouter = Router();
const prisma = new PrismaClient();

aiRouter.post('/categorize-initial', async (req, res) => {
  const { emailSubjectsAndSenders } = req.body as { emailSubjectsAndSenders: string[] };
  const prompt = `You are an email categorization expert. Analyze these emails and create natural, intuitive categories. Emails Data:\n${emailSubjectsAndSenders.join('\n')}`;
  try {
    const data = await cerebrasChat([
      { role: 'system', content: 'You are a helpful assistant.' },
      { role: 'user', content: prompt }
    ], 0.3, 400);
    res.json(data);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

aiRouter.post('/summarize-email', async (req, res) => {
  const { sender, subject, body } = req.body as { sender: string; subject: string; body: string };
  const prompt = `Summarize this email concisely for quick scanning. From: ${sender}\nSubject: ${subject}\nBody: ${body}\nReturn JSON.`;
  try {
    const data = await cerebrasChat([
      { role: 'system', content: 'You are a helpful assistant.' },
      { role: 'user', content: prompt }
    ], 0.5, 300);
    res.json(data);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

aiRouter.post('/generate-response', async (req, res) => {
  const { thread, intent, tone } = req.body as { thread: string; intent: string; tone: string };
  const prompt = `You are writing an email response on behalf of the user. Intent: ${intent}. Tone: ${tone}. Thread: ${thread}. Return JSON with response and reasoning.`;
  try {
    const data = await cerebrasChat([
      { role: 'system', content: 'You are a helpful assistant.' },
      { role: 'user', content: prompt }
    ], 0.7, 800);
    res.json(data);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Process all emails: categorize (create new if needed) and summarize
aiRouter.post('/process-all', async (_req, res) => {
  try {
    const user = await prisma.user.findFirst();
    if (!user) return res.status(400).json({ error: 'No user' });
    const emails = await prisma.email.findMany({ where: { userId: user.id }, orderBy: { timestamp: 'desc' }, take: 500 });
    const categories = await prisma.category.findMany({ where: { userId: user.id } });

    const findCatByHeuristic = (subject: string) => {
      const s = subject.toLowerCase();
      const map: Array<[string, RegExp]> = [
        ['Financial & Invoices', /(invoice|payment|overdue|bill)/],
        ['Reports & Analytics', /(report|kpi|analytics|summary)/],
        ['Urgent Client Issues', /(urgent|issue|escalation|outage|downtime)/],
        ['Team Coordination', /.*/],
      ];
      for (const [name, rx] of map) {
        if (rx.test(s)) {
          const c = categories.find(c => c.name === name);
          if (c) return c.id;
        }
      }
      return null;
    };

    for (const e of emails) {
      // Categorize if missing
      if (!e.categoryId) {
        const existingId = findCatByHeuristic(e.subject);
        let categoryId = existingId;
        if (!categoryId) {
          const created = await prisma.category.create({ data: { userId: user.id, name: 'Misc', urgency: 'low', icon: '🗂️' } });
          categoryId = created.id;
        }
        await prisma.email.update({ where: { id: e.id }, data: { categoryId } });
      }
      // Summarize if not summarized
      const hasSummary = await prisma.emailSummary.findUnique({ where: { emailId: e.id } });
      if (!hasSummary) {
        let summaryLine = e.subject.slice(0, 80);
        let keyPoints: string[] = [];
        let actionRequired = false;
        let urgency = 'none';
        let deadline: string | null = null;
        let sentiment = 'neutral';
        try {
          const bodyPreview = e.preview || e.subject;
          const data = await cerebrasChat([
            { role: 'system', content: 'You are a helpful assistant.' },
            { role: 'user', content: `Summarize this email concisely for quick scanning. From: ${e.senderName} <${e.senderEmail}>\nSubject: ${e.subject}\nBody: ${bodyPreview}\nReturn JSON with summary_line, key_points (array), action_required (bool), urgency (high/medium/low/none), deadline (optional), sentiment.` }
          ], 0.5, 300);
          const text = JSON.stringify(data);
          // naive parsing: attempt to extract fields if model returned json
          const match = text.match(/\{[\s\S]*\}/);
          if (match) {
            const obj = JSON.parse(match[0]);
            summaryLine = obj.summary_line || summaryLine;
            keyPoints = obj.key_points || keyPoints;
            actionRequired = !!obj.action_required;
            urgency = obj.urgency || urgency;
            deadline = obj.deadline || null;
            sentiment = obj.sentiment || sentiment;
          }
        } catch {}
        await prisma.emailSummary.create({
          data: {
            emailId: e.id,
            summaryLine,
            keyPoints: keyPoints,
            actionRequired,
            urgency,
            deadline: deadline || undefined,
            sentiment,
          }
        });
      }
    }

    res.json({ ok: true, processed: emails.length });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});


