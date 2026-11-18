// Scripted fallback for the itinerary assistant. Used whenever the real
// Claude-backed API (/api/chat) is unavailable, so the demo never dies in the room.
// Deterministic keyword parsing over the same planner engine and network data.

import { shortName, type Network } from './network';
import { clampNights, isError, planJourney, type PlannerInput, type TravelStyle } from './planner';

export type ChatMessage = { role: 'user' | 'assistant'; content: string };
export type ChatReply = { reply: string; plan?: PlannerInput; mode: 'ai' | 'demo' };

const INTEREST_PATTERNS: [RegExp, string][] = [
  [/\bfish/i, 'fishing'],
  [/\b(kayak|paddl|canoe)/i, 'kayaking'],
  [/\b(cycl|bike|biking|bicycle)/i, 'cycling'],
  [/\b(hik|ramble)/i, 'hiking'],
  [/\bgolf/i, 'golf'],
  [/\b(guided walk|walking tour|heritage|history|local guide)/i, 'walkingTour'],
  [/\b(relax|chill|quiet|unwind|peace|do nothing|slow)/i, 'stayPut'],
];

// Place words that map to a pod id, longest/most specific first.
const PLACE_PATTERNS: [RegExp, string][] = [
  [/\blough ree\b|\bathlone\b/i, 'shannon-ree'],
  [/\blough derg\b|\bkillaloe\b/i, 'shannon-derg'],
  [/\bupper shannon\b|\bcarrick\b|\bleitrim\b/i, 'shannon-upper'],
  [/\bdublin\b|\bairport\b/i, 'grand-dublin'],
  [/\bkildare\b|\bsallins\b/i, 'grand-kildare'],
  [/\boffaly\b|\bshannon harbour\b/i, 'grand-offaly'],
  [/\bmaynooth\b/i, 'royal-maynooth'],
  [/\blongford\b|\bclondra\b/i, 'royal-longford'],
  [/\bathy\b/i, 'barrow-athy'],
  [/\blower barrow\b|\bgraiguenamanagh\b/i, 'barrow-lower'],
  [/\bupper (lough )?erne\b/i, 'erne-upper'],
  [/\blower (lough )?erne\b/i, 'erne-lower'],
  [/\bgrand canal\b/i, 'grand-kildare'],
  [/\broyal canal\b/i, 'royal-maynooth'],
  [/\bbarrow\b/i, 'barrow-athy'],
  [/\berne\b|\bfermanagh\b/i, 'erne-upper'],
  [/\bshannon\b/i, 'shannon-ree'],
];

const WORD_NUMBERS: Record<string, number> = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 };

function parseNights(text: string): number | undefined {
  const digit = text.match(/(\d+)\s*(?:-|\s)?\s*(?:night|day)s?/i);
  if (digit) return clampNights(Number(digit[1]));
  const word = text.match(/\b(two|three|four|five|six|seven)\s*(?:night|day)s?/i);
  if (word) return WORD_NUMBERS[word[1].toLowerCase()];
  if (/\blong weekend\b/i.test(text)) return 3;
  if (/\bweekend\b/i.test(text)) return 2;
  if (/\b(a |one )?week\b/i.test(text)) return 7;
  return undefined;
}

function findPlaces(text: string): string[] {
  const hits: { idx: number; id: string }[] = [];
  const claimed: [number, number][] = [];
  for (const [re, id] of PLACE_PATTERNS) {
    const m = re.exec(text);
    if (!m) continue;
    const span: [number, number] = [m.index, m.index + m[0].length];
    if (claimed.some(([a, b]) => span[0] < b && span[1] > a)) continue;
    claimed.push(span);
    hits.push({ idx: m.index, id });
  }
  return hits.sort((a, b) => a.idx - b.idx).map((h) => h.id);
}

function parseStyle(text: string): TravelStyle | undefined {
  if (/\b(chauffeur|comfort|easy|no effort|luxur|driver|lazy)/i.test(text)) return 'comfort';
  if (/\b(active|adventur|cycle everywhere|paddle everywhere|under my own steam)/i.test(text)) return 'active';
  if (/\b(cycl|bike|kayak|paddl)/i.test(text)) return 'active';
  return undefined;
}

export function parseRequest(text: string, net: Network, previous?: PlannerInput): PlannerInput | undefined {
  const interests = INTEREST_PATTERNS.filter(([re]) => re.test(text)).map(([, id]) => id);
  const places = findPlaces(text);
  const nights = parseNights(text);
  const style = parseStyle(text);
  const hasSignal = interests.length > 0 || places.length > 0 || nights !== undefined || style !== undefined;
  if (!hasSignal) return undefined;

  const pilot = net.nodes.find((n) => n.phase === 'pilot') ?? net.nodes[0];
  const base: PlannerInput = previous ?? { start: pilot.id, nights: 4, style: 'mixed', interests: [] };
  const wantsEnd = /\b(to|finish\w*|end\w*|until|towards?)\b/i.test(text) && places.length > 1;
  const start = places[0] ?? base.start;
  const end = wantsEnd ? places[1] : places.length > 1 ? undefined : base.end;
  return {
    start,
    end: end && end !== start ? end : undefined,
    nights: nights ?? base.nights,
    style: style ?? base.style,
    interests: interests.length ? interests : base.interests,
    selfDrive: /\bself[- ]?drive|drive myself/i.test(text) ? true : base.selfDrive,
  };
}

function describe(plan: PlannerInput, net: Network): string {
  const r = planJourney(net, plan);
  if (isError(r)) return r.error;
  const name = (id: string) => shortName(net.nodes.find((n) => n.id === id)?.name ?? id);
  const SHORT = { 'electric-boat': 'electric boat', cycle: 'bike', 'ev-chauffeured': 'chauffeured EV', 'ev-self-drive': 'self-drive EV' } as const;
  const legBits = r.legs.map((l) => `${name(l.from)} to ${name(l.to)} (${l.distanceKm} km by ${SHORT[l.method]})`);
  return (
    `Here is a ${r.input.nights}-night idea starting at ${name(r.route[0])}: ` +
    r.route.map(name).join(', then ') +
    '. ' +
    (legBits.length ? `Transfers: ${legBits.join('; ')}. ` : 'You stay put and enjoy the pod. ') +
    `That is ${r.totals.distanceKm} km pod to pod, with no tailpipe emissions on the ground. I have loaded it into the planner on this page so you can adjust it.`
  );
}

const CANNED: [RegExp, string][] = [
  [
    /what is (a )?pod|what.s a pod|\bpods?\b.*mean/i,
    'A pod is a moored cluster of AquaStays houseboats that share a central solar farm, charging and water treatment. Pods are linked to each other by blueways (water) and greenways (land).',
  ],
  [
    /zero[- ]emission|emission|carbon|co2|sustainab/i,
    'Every mile you travel on Irish soil and water is electric or human-powered: electric boats, bikes, chauffeured or self-drive electric cars, and houseboats running on a shared solar farm. Flights to and from Ireland are the one leg outside the claim.',
  ],
  [
    /price|cost|how much|book/i,
    'This is a prototype, so there is no live pricing or booking yet. The planner shows how a real itinerary would be assembled across the network.',
  ],
  [
    /blueway|greenway/i,
    'Blueways are paddle and boat routes on canals, rivers and lakes. Greenways are walking and cycling trails, often on towpaths. Between pods you can use either, and they double as the activity itself.',
  ],
];

const HELP =
  'I can build an itinerary across the sample pod network. Try something like "4 nights from Dublin, cycling and golf" or "a relaxed weekend on Lough Ree with some fishing".';

export function mockReply(net: Network, messages: ChatMessage[], previous?: PlannerInput): ChatReply {
  const last = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
  const plan = parseRequest(last, net, previous);
  if (plan) return { reply: describe(plan, net), plan, mode: 'demo' };
  for (const [re, answer] of CANNED) if (re.test(last)) return { reply: answer, mode: 'demo' };
  return { reply: HELP, mode: 'demo' };
}
