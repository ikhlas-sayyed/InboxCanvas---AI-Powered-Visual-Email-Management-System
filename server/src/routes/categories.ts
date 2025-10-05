import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

export const categoriesRouter = Router();
const prisma = new PrismaClient();

categoriesRouter.get('/', async (_req, res) => {
  const cats = await prisma.category.findMany();
  const shaped = cats.map(c => ({
    id: c.id,
    name: c.name,
    description: c.description || undefined,
    urgency: c.urgency as any,
    icon: c.icon,
    position: { x: c.positionX, y: c.positionY },
    subCategories: [],
  }));
  res.json(shaped);
});

categoriesRouter.post('/:id/position', async (req, res) => {
  const { id } = req.params;
  const { x, y } = req.body as { x: number; y: number };
  try {
    const updated = await prisma.category.update({ where: { id }, data: { positionX: Math.round(x), positionY: Math.round(y) } });
    res.json(updated);
  } catch (e: any) {
    if (e.code === 'P2025') return res.status(404).json({ error: 'Category not found' });
    res.status(500).json({ error: 'Failed to update position' });
  }
});

// Seed demo categories for an authenticated (first) user if none exist
categoriesRouter.post('/seed-if-empty', async (_req, res) => {
  const user = await prisma.user.findFirst();
  if (!user) return res.status(400).json({ error: 'No user. Authenticate first.' });
  const count = await prisma.category.count({ where: { userId: user.id } });
  if (count > 0) return res.json({ ok: true, seeded: false });
  const defs = [
    { name: 'Urgent Client Issues', urgency: 'high', icon: '🔴' },
    { name: 'Team Coordination', urgency: 'medium', icon: '👥' },
    { name: 'Financial & Invoices', urgency: 'medium', icon: '💳' },
    { name: 'Reports & Analytics', urgency: 'low', icon: '📊' },
  ];
  for (let i = 0; i < defs.length; i++) {
    const d = defs[i];
    await prisma.category.create({
      data: {
        userId: user.id,
        name: d.name,
        urgency: d.urgency,
        icon: d.icon,
        positionX: 80 + (i % 4) * 320,
        positionY: 80 + Math.floor(i / 4) * 380,
      }
    });
  }
  res.json({ ok: true, seeded: true });
});


