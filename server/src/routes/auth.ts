import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
export const authRouter = Router();

const client = new OAuth2Client({
  clientId: process.env.GMAIL_CLIENT_ID,
  clientSecret: process.env.GMAIL_CLIENT_SECRET,
  redirectUri: process.env.GMAIL_REDIRECT_URI,
});

function signToken(userId: string) {
  const secret = process.env.JWT_SECRET || 'dev_secret';
  return jwt.sign({ sub: userId }, secret, { expiresIn: '7d' });
}

authRouter.get('/google', (_req, res) => {
  const url = client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/gmail.readonly', 'https://www.googleapis.com/auth/gmail.compose', 'https://www.googleapis.com/auth/gmail.modify', 'email', 'profile'],
    prompt: 'consent',
  });
  res.redirect(url);
});

authRouter.get('/google/callback', async (req, res) => {
  const code = String(req.query.code || '');
  const { tokens } = await client.getToken(code);
  client.setCredentials(tokens);
  const idToken = tokens.id_token;
  let email: string | null = null;
  let name: string | null = null;
  if (idToken) {
    const decoded = JSON.parse(Buffer.from(idToken.split('.')[1], 'base64').toString());
    email = decoded.email;
    name = decoded.name;
  }
  if (!email) return res.status(400).send('Email not found in token');

  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({ data: { email, name: name || undefined } });
  }
  await prisma.token.create({
    data: {
      userId: user.id,
      provider: 'google',
      accessToken: tokens.access_token || '',
      refreshToken: tokens.refresh_token || null,
      expiryDate: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
    },
  });

  const jwtToken = signToken(user.id);
  res.cookie('auth', jwtToken, { httpOnly: true, sameSite: 'lax' });
  res.redirect('http://localhost:3000');
});

authRouter.get('/me', async (req, res) => {
  try {
    const token = req.cookies?.auth as string | undefined;
    if (!token) return res.status(401).json({ authenticated: false });
    const secret = process.env.JWT_SECRET || 'dev_secret';
    const decoded = jwt.verify(token, secret) as any;
    const user = await prisma.user.findUnique({ where: { id: decoded.sub } });
    if (!user) return res.status(401).json({ authenticated: false });
    res.json({ authenticated: true, user: { id: user.id, email: user.email, name: user.name } });
  } catch {
    res.status(401).json({ authenticated: false });
  }
});


