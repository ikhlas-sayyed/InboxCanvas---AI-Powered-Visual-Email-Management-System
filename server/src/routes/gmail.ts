import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { getGmailClientForUser } from '../services/gmail';

export const gmailRouter = Router();
const prisma = new PrismaClient();

// NOTE: In production secure auth middleware is required. For demo, assume first user.
async function getDemoUserId() {
  const u = await prisma.user.findFirst();
  if (!u) throw new Error('No user. Authenticate first.');
  return u.id;
}

gmailRouter.get('/sync-initial', async (_req, res) => {
  try {
    const userId = await getDemoUserId();
    const gmail = await getGmailClientForUser(userId);
    // Fetch last 30 days, batch of 50
    const q = `newer_than:30d`;
    const list = await gmail.users.messages.list({ userId: 'me', q, maxResults: 500 });
    const ids = (list.data.messages || []).map(m => m.id!).slice(0, 500);
    const batches: string[][] = [];
    for (let i = 0; i < ids.length; i += 50) batches.push(ids.slice(i, i + 50));
    let processed = 0;
    for (const batch of batches) {
      const details = await Promise.all(
        batch.map(async (id) => {
          const msg = await gmail.users.messages.get({ userId: 'me', id });
          return msg.data;
        })
      );
      for (const msg of details) {
        const headers = (msg.payload?.headers || []);
        const getH = (k: string) => headers.find(h => h.name?.toLowerCase() === k.toLowerCase())?.value || '';
        const from = getH('From');
        const subject = getH('Subject') || '(no subject)';
        const dateStr = getH('Date') || new Date().toUTCString();
        const senderEmail = from.match(/<([^>]+)>/)?.[1] || from;
        const senderName = from.replace(/<[^>]+>/g, '').replace(/"/g, '').trim() || senderEmail;
        const categories = await prisma.category.findMany({ where: { userId } });
        const findCat = (name: string) => categories.find(c => c.name === name);
        const sLower = subject.toLowerCase();
        let catId: string | null = null;
        if (sLower.match(/invoice|payment|overdue|bill/)) catId = findCat('Financial & Invoices')?.id || null;
        else if (sLower.match(/report|kpi|analytics|summary/)) catId = findCat('Reports & Analytics')?.id || null;
        else if (sLower.match(/urgent|issue|escalation|outage|downtime/)) catId = findCat('Urgent Client Issues')?.id || null;
        else catId = findCat('Team Coordination')?.id || null;
        await prisma.email.upsert({
          where: { gmailId: msg.id! },
          create: {
            userId,
            gmailId: msg.id!,
            threadId: msg.threadId || null,
            senderName,
            senderEmail,
            subject,
            preview: msg.snippet || null,
            body: null,
            timestamp: new Date(dateStr),
            unread: (msg.labelIds || []).includes('UNREAD'),
            priority: 'none',
            categoryId: catId,
          },
          update: {
            preview: msg.snippet || null,
            unread: (msg.labelIds || []).includes('UNREAD'),
            categoryId: catId ?? undefined,
          }
        });
      }
      processed += batch.length;
      console.log(`Processed ${processed}/${ids.length}`);
    }
    res.json({ ok: true, total: ids.length });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

gmailRouter.get('/poll', async (_req, res) => {
  try {
    const userId = await getDemoUserId();
    const latest = await prisma.email.findFirst({ where: { userId }, orderBy: { timestamp: 'desc' } });
    const since = latest ? `after:${Math.floor(latest.timestamp.getTime()/1000)}` : 'newer_than:2d';
    const gmail = await getGmailClientForUser(userId);
    const list = await gmail.users.messages.list({ userId: 'me', q: since, maxResults: 50 });
    const ids = (list.data.messages || []).map(m => m.id!);
    res.json({ ok: true, newCount: ids.length });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Mark email as read in Gmail and DB
gmailRouter.post('/mark-read', async (req, res) => {
  try {
    const userId = await getDemoUserId();
    const { gmailId } = req.body as { gmailId: string };
    const gmail = await getGmailClientForUser(userId);
    await gmail.users.messages.modify({ userId: 'me', id: gmailId, requestBody: { removeLabelIds: ['UNREAD'] } });
    await prisma.email.update({ where: { gmailId }, data: { unread: false } });
    res.json({ ok: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});


