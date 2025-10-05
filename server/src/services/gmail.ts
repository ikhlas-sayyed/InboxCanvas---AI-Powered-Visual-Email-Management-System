import { google } from 'googleapis';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export function getOAuth2Client() {
  const { GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REDIRECT_URI } = process.env;
  const oAuth2Client = new google.auth.OAuth2(GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REDIRECT_URI);
  return oAuth2Client;
}

export async function getGmailClientForUser(userId: string) {
  const token = await prisma.token.findFirst({ where: { userId, provider: 'google' }, orderBy: { createdAt: 'desc' } });
  if (!token) throw new Error('No Google token for user');
  const oAuth2Client = getOAuth2Client();
  oAuth2Client.setCredentials({ access_token: token.accessToken, refresh_token: token.refreshToken || undefined });
  const gmail = google.gmail({ version: 'v1', auth: oAuth2Client });
  return gmail;
}


