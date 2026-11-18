import { useEffect, useRef, useState } from 'preact/hooks';
import type { Network } from '../../lib/network';
import { inputToQuery, type PlannerInput } from '../../lib/planner';
import { mockReply, type ChatMessage, type ChatReply } from '../../lib/mockPlanner';

type Msg = ChatMessage & { mode?: 'ai' | 'demo'; plan?: PlannerInput };

const STORAGE_KEY = 'aquastays-chat-v1';
const MAX_INPUT = 500;
const SUGGESTIONS = [
  'Four nights from Dublin, cycling and some golf',
  'A relaxed weekend on Lough Ree with fishing',
  'Seven nights paddling and walking, ending at Longford',
];

const GREETING: Msg = {
  role: 'assistant',
  content:
    'Hello, I am the AquaStays journey assistant. Tell me how long you have, where you would like to start and what you enjoy, and I will build a zero-emission itinerary across the sample pod network.',
};

let networkCache: Network | undefined;
async function getNetwork(): Promise<Network> {
  if (networkCache) return networkCache;
  const res = await fetch('/network.json');
  networkCache = (await res.json()) as Network;
  return networkCache;
}

async function askApi(messages: ChatMessage[], previous?: PlannerInput): Promise<ChatReply | undefined> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: messages.slice(-8), previousPlan: previous }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return undefined;
    const data = await res.json();
    if (typeof data?.reply !== 'string') return undefined;
    return { reply: data.reply, plan: data.plan, mode: 'ai' };
  } catch {
    return undefined;
  }
}

function handOff(plan: PlannerInput) {
  if (document.getElementById('planner-root')) {
    window.dispatchEvent(new CustomEvent('aquastays:plan', { detail: plan }));
  }
}

export default function ChatPanel({ avatarSrc }: { avatarSrc?: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [lastPlan, setLastPlan] = useState<PlannerInput | undefined>();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { messages: Msg[]; lastPlan?: PlannerInput };
        if (parsed.messages?.length) setMessages(parsed.messages);
        if (parsed.lastPlan) setLastPlan(parsed.lastPlan);
      }
    } catch {
      /* storage unavailable */
    }
    const onOpen = () => setOpen(true);
    window.addEventListener('aquastays:open-chat', onOpen);
    return () => window.removeEventListener('aquastays:open-chat', onOpen);
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ messages: messages.slice(-30), lastPlan }));
    } catch {
      /* ignore */
    }
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages, open]);

  const send = async (text: string) => {
    const content = text.trim().slice(0, MAX_INPUT);
    if (!content || busy) return;
    const next: Msg[] = [...messages, { role: 'user', content }];
    setMessages(next);
    setDraft('');
    setBusy(true);

    const history: ChatMessage[] = next.map(({ role, content }) => ({ role, content }));
    let reply = await askApi(history, lastPlan);
    if (!reply) {
      try {
        reply = mockReply(await getNetwork(), history, lastPlan);
      } catch {
        reply = { reply: 'Sorry, something went wrong. Please try again.', mode: 'demo' };
      }
    }
    if (reply.plan) {
      setLastPlan(reply.plan);
      handOff(reply.plan);
    }
    setMessages([...next, { role: 'assistant', content: reply.reply, mode: reply.mode, plan: reply.plan }]);
    setBusy(false);
  };

  const onPlanner = typeof document !== 'undefined' && Boolean(document.getElementById('planner-root'));

  return (
    <div class="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <div
          class="flex h-[32rem] max-h-[75vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-black/10"
          role="dialog"
          aria-label="AquaStays journey assistant"
        >
          <div class="flex items-center justify-between bg-navy px-4 py-3 text-white">
            <div class="flex items-center gap-3">
              {avatarSrc ? (
                <img src={avatarSrc} alt="" class="h-8 w-8 rounded-full object-cover" />
              ) : (
                <span class="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-xs font-bold text-navy-dark">
                  AI
                </span>
              )}
              <div>
                <p class="text-sm font-semibold">Journey assistant</p>
                <p class="text-[11px] text-white/70">Prototype, illustrative data</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" class="text-xl leading-none">
              ×
            </button>
          </div>

          <div class="flex-1 space-y-3 overflow-y-auto bg-light-bg p-4 text-sm">
            {messages.map((m, i) => (
              <div key={i} class={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                <div
                  class={`max-w-[85%] rounded-2xl px-3 py-2 ${
                    m.role === 'user' ? 'bg-teal text-white' : 'bg-white text-ink ring-1 ring-black/5'
                  }`}
                >
                  <p class="whitespace-pre-wrap">{m.content}</p>
                  {m.plan && !onPlanner && (
                    <a
                      href={`/plan?${inputToQuery(m.plan)}`}
                      class="mt-2 inline-block rounded-full bg-gold px-3 py-1 text-xs font-semibold text-navy-dark"
                    >
                      Open in the planner
                    </a>
                  )}
                  {m.mode === 'demo' && m.role === 'assistant' && i > 0 && (
                    <p class="mt-1 text-[10px] uppercase tracking-wide text-muted">Demo mode</p>
                  )}
                </div>
              </div>
            ))}
            {busy && <p class="text-xs text-muted">Planning…</p>}
            {messages.length <= 1 && (
              <div class="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    class="rounded-full border border-teal px-3 py-1 text-left text-xs text-teal hover:bg-teal/5"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            class="flex gap-2 border-t border-black/5 bg-white p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft);
            }}
          >
            <input
              type="text"
              value={draft}
              maxLength={MAX_INPUT}
              placeholder="Describe your trip…"
              aria-label="Message"
              class="flex-1 rounded-full border border-black/10 px-4 py-2 text-sm focus:border-teal focus:outline-none"
              onInput={(e) => setDraft((e.target as HTMLInputElement).value)}
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              class="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-navy-dark disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        class="flex items-center gap-2 rounded-full bg-navy px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-navy-dark"
        aria-expanded={open}
      >
        <span class="inline-block h-2 w-2 rounded-full bg-gold" />
        {open ? 'Close assistant' : 'Ask the AI planner'}
      </button>
    </div>
  );
}
