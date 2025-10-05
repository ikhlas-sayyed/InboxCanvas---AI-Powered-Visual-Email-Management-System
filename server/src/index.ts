import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { json } from 'express';

import { authRouter } from './routes/auth';
import { gmailRouter } from './routes/gmail';
import { aiRouter } from './routes/ai';
import { categoriesRouter } from './routes/categories';
import { emailsRouter } from './routes/emails';

const app = express();
app.use(cors({ origin: ['http://localhost:3000'], credentials: true }));
app.use(cookieParser());
app.use(json({ limit: '1mb' }));

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/auth', authRouter);
app.use('/gmail', gmailRouter);
app.use('/ai', aiRouter);
app.use('/categories', categoriesRouter);
app.use('/emails', emailsRouter);

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});


