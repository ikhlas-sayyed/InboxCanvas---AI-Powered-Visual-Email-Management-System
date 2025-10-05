import axios from 'axios';

const CEREBRAS_ENDPOINT = process.env.CEREBRAS_ENDPOINT || 'https://api.cerebras.ai/v1/chat/completions';
const MODEL = process.env.CEREBRAS_MODEL || 'llama3.1-70b';

export async function cerebrasChat(messages: Array<{ role: 'system'|'user'|'assistant'; content: string }>, temperature: number, max_tokens: number) {
  const apiKey = process.env.CEREBRAS_API_KEY;
  if (!apiKey) throw new Error('Missing CEREBRAS_API_KEY');
  const res = await axios.post(CEREBRAS_ENDPOINT, {
    model: MODEL,
    messages,
    temperature,
    max_tokens,
  }, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    }
  });
  return res.data;
}


