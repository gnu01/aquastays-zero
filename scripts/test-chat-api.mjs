// Tests the chat API core with a fake Anthropic. Run: node scripts/test-chat-api.mjs
import { handleChat, resetRateLimit } from '../api/src/chatCore.js';

let failures = 0;
const check = (name, cond, detail = '') => {
  if (!cond) failures++;
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`);
};

const env = { ANTHROPIC_API_KEY: 'test-key' };
const user = (content) => ({ messages: [{ role: 'user', content }] });
const calls = [];
const fakeFetch = (script) => async (url, init) => {
  calls.push({ url, body: JSON.parse(init.body), headers: init.headers });
  const next = script.shift();
  if (next instanceof Error) throw next;
  return { ok: next.ok ?? true, status: next.status ?? 200, json: async () => next.json };
};

// 1. Plain text answer, no tool call
resetRateLimit();
let r = await handleChat({
  body: user('what is a pod?'),
  rawSize: 50,
  ip: '1.1.1.1',
  env,
  fetchImpl: fakeFetch([{ json: { content: [{ type: 'text', text: 'A pod is a cluster.' }] } }]),
});
check('plain reply', r.status === 200 && r.json.reply === 'A pod is a cluster.' && !r.json.plan);
check('key sent only in header, correct model', calls[0].headers['x-api-key'] === 'test-key' && calls[0].body.model === 'claude-sonnet-5-5' && !JSON.stringify(calls[0].body).includes('test-key'));

// 2. Tool loop: model calls plan_itinerary (with junk values), engine runs, second call writes reply
calls.length = 0;
r = await handleChat({
  body: user('4 nights from Dublin cycling'),
  rawSize: 50,
  ip: '1.1.1.2',
  env,
  fetchImpl: fakeFetch([
    { json: { content: [{ type: 'tool_use', id: 't1', name: 'plan_itinerary', input: { start: 'grand-dublin', nights: 99, style: 'wild', interests: ['cycling', 'skydiving'] } }] } },
    { json: { content: [{ type: 'text', text: 'Here is your trip.' }] } },
  ]),
});
check('tool loop returns reply + sanitised plan', r.status === 200 && r.json.reply === 'Here is your trip.' && r.json.plan?.start === 'grand-dublin' && r.json.plan.nights === 7 && r.json.plan.style === 'mixed' && r.json.plan.interests.length === 1, JSON.stringify(r.json.plan));
const toolResult = calls[1].body.messages.at(-1).content[0];
check('tool_result contains real planner output', toolResult.type === 'tool_result' && toolResult.content.includes('Dublin Basin Pod'));

// 3. Planner error is reported to the model, no plan returned
calls.length = 0;
r = await handleChat({
  body: user('2 nights erne to barrow'),
  rawSize: 50,
  ip: '1.1.1.3',
  env,
  fetchImpl: fakeFetch([
    { json: { content: [{ type: 'tool_use', id: 't2', name: 'plan_itinerary', input: { start: 'erne-lower', end: 'barrow-lower', nights: 2 } }] } },
    { json: { content: [{ type: 'text', text: 'That is too far for two nights.' }] } },
  ]),
});
check('planner error -> no plan, is_error tool_result', r.status === 200 && !r.json.plan && calls[1].body.messages.at(-1).content[0].is_error === true);

// 3b. Leading assistant greeting is dropped (Anthropic requires a user-first conversation)
calls.length = 0;
resetRateLimit();
await handleChat({
  body: { messages: [{ role: 'assistant', content: 'Hello!' }, { role: 'user', content: 'hi' }] },
  rawSize: 80, ip: '9.9.9.9', env,
  fetchImpl: fakeFetch([{ json: { content: [{ type: 'text', text: 'ok' }] } }]),
});
check('greeting dropped from upstream request', calls[0].body.messages[0].role === 'user' && calls[0].body.messages.length === 1);

// 4. Validation
check('empty body rejected', (await handleChat({ body: {}, rawSize: 2, ip: 'x', env })).status === 400);
check('too long message rejected', (await handleChat({ body: user('a'.repeat(601)), rawSize: 700, ip: 'x', env })).status === 400);
check('oversized request rejected', (await handleChat({ body: user('hi'), rawSize: 99999, ip: 'x', env })).status === 400);
check('last message must be user', (await handleChat({ body: { messages: [{ role: 'assistant', content: 'hi' }] }, rawSize: 40, ip: 'x', env })).status === 400);

// 5. Config / kill switch
check('missing key -> 503', (await handleChat({ body: user('hi'), rawSize: 30, ip: 'x', env: {} })).status === 503);
check('kill switch -> 503', (await handleChat({ body: user('hi'), rawSize: 30, ip: 'x', env: { ...env, DEMO_CHAT_ENABLED: 'false' } })).status === 503);

// 6. Upstream failure -> 502 (client falls back to demo mode)
resetRateLimit();
check('upstream error -> 502', (await handleChat({ body: user('hi'), rawSize: 30, ip: 'y', env, fetchImpl: fakeFetch([{ ok: false, status: 500, json: {} }]) })).status === 502);
check('network failure -> 502', (await handleChat({ body: user('hi'), rawSize: 30, ip: 'y', env, fetchImpl: fakeFetch([new Error('boom')]) })).status === 502);

// 7. Rate limit
resetRateLimit();
let last;
for (let i = 0; i < 21; i++) {
  last = await handleChat({ body: user('hi'), rawSize: 30, ip: 'z', env, fetchImpl: fakeFetch([{ json: { content: [{ type: 'text', text: 'ok' }] } }]) });
}
check('21st request rate-limited (429)', last.status === 429);

console.log(failures === 0 ? '\nAll checks passed' : `\n${failures} check(s) failed`);
process.exit(failures === 0 ? 0 : 1);
