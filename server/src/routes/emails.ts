import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

export const emailsRouter = Router();
const prisma = new PrismaClient();

emailsRouter.get('/', async (_req, res) => {
  const user = await prisma.user.findFirst();
  if (!user) return res.json([]);
  const emails = await prisma.email.findMany({
    where: { userId: user.id },
    orderBy: { timestamp: 'desc' },
    take: 500,
    include: { summary: true }
  });
  res.json(emails);
});


