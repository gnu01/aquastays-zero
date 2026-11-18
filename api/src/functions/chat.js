import { app } from '@azure/functions';
import { handleChat } from '../chatCore.js';

// POST /api/chat  { messages: [{role, content}], previousPlan? }  ->  { reply, plan? }
app.http('chat', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'chat',
  handler: async (request) => {
    const raw = await request.text();
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return { status: 400, jsonBody: { error: 'Invalid JSON' } };
    }
    const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim().split(':')[0];
    const { status, json } = await handleChat({ body, rawSize: raw.length, ip, env: process.env });
    return { status, jsonBody: json, headers: { 'Cache-Control': 'no-store' } };
  },
});
