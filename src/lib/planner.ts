// Journey planner engine. Pure TypeScript, no framework or Astro imports, so it
// runs in the browser island, in the chat fallback and in tests.
//
// All data is the illustrative prototype network. Distances, speeds and the
// emissions comparison are placeholders for a real data feed.

import { neighbours, type Network, type NetEdge, type NetNode, type RouteType } from './network';

export type TravelStyle = 'active' | 'mixed' | 'comfort';

export type PlannerInput = {
  start: string;
  nights: number; // 2-7
  style: TravelStyle;
  /** Activity categories: fishing, kayaking, cycling, hiking, golf, walkingTour, stayPut */
  interests: string[];
  /** Optional finishing pod */
  end?: string;
  /** Comfort legs: drive yourself instead of chauffeured */
  selfDrive?: boolean;
};

export type LegMethod = 'electric-boat' | 'cycle' | 'ev-chauffeured' | 'ev-self-drive';

export type Leg = {
  from: string;
  to: string;
  day: number;
  distanceKm: number;
  routeType?: RouteType;
  method: LegMethod;
  hours: number;
  note: string;
};

export type Stop = {
  podId: string;
  nights: number;
  arriveDay: number;
  departDay: number;
  activities: { id: string; name: string }[];
};

export type DayPlan = { day: number; title: string; lines: string[] };

export type Itinerary = {
  input: PlannerInput;
  stops: Stop[];
  legs: Leg[];
  days: DayPlan[];
  route: string[];
  totals: {
    distanceKm: number;
    activeKm: number; // boat or bike
    evKm: number;
    pods: number;
    waterways: string[];
    petrolCarKgAvoided: number;
  };
};

export const MIN_NIGHTS = 2;
export const MAX_NIGHTS = 7;

export const INTEREST_OPTIONS: { id: string; label: string }[] = [
  { id: 'fishing', label: 'Fishing' },
  { id: 'kayaking', label: 'Kayaking' },
  { id: 'cycling', label: 'Cycling' },
  { id: 'hiking', label: 'Hiking' },
  { id: 'golf', label: 'Golf' },
  { id: 'walkingTour', label: 'Guided walks' },
  { id: 'stayPut', label: 'Just relaxing' },
];

const SPEED_KMH = { 'electric-boat': 8, cycle: 15, 'ev-chauffeured': 55, 'ev-self-drive': 55 } as const;
const PETROL_KG_PER_KM = 0.17; // illustrative average petrol car, tailpipe CO2

export function clampNights(n: number): number {
  if (!Number.isFinite(n)) return 3;
  return Math.max(MIN_NIGHTS, Math.min(MAX_NIGHTS, Math.round(n)));
}

function activityCategory(net: Network, activityId: string): string | undefined {
  return net.activities.find((a) => a.id === activityId)?.category;
}

function podInterestScore(net: Network, node: NetNode, interests: string[]): number {
  if (interests.length === 0) return 0;
  let s = 0;
  for (const aid of node.activities) {
    const cat = activityCategory(net, aid);
    if (cat && interests.includes(cat)) s += 1;
  }
  return Math.min(s, 3);
}

function legScore(edge: NetEdge, style: TravelStyle, interests: string[]): number {
  let s = 0;
  const rt = edge.routeType;
  if (style === 'active') s += rt === 'both' ? 2 : rt ? 1.5 : -3;
  else if (style === 'mixed') s += rt ? 1 : 0;
  if (rt === 'greenway' || rt === 'both') {
    if (interests.includes('cycling') || interests.includes('hiking')) s += 1;
  }
  if (rt === 'blueway' || rt === 'both') {
    if (interests.includes('kayaking') || interests.includes('fishing')) s += 1;
  }
  if (edge.distanceKm > 80) s -= 2;
  else if (edge.distanceKm > 60) s -= 0.5;
  return s;
}

type Candidate = { path: string[]; score: number };

function enumeratePaths(net: Network, input: PlannerInput, maxLegs: number): Candidate[] {
  const nodeById = new Map(net.nodes.map((n) => [n.id, n]));
  const out: Candidate[] = [];

  const dfs = (path: string[], legScoreSum: number, distance: number) => {
    const last = path[path.length - 1];
    const legsUsed = path.length - 1;
    if (!input.end || last === input.end) {
      let score = legScoreSum;
      for (const id of path) score += podInterestScore(net, nodeById.get(id)!, input.interests);
      // Variety bonus for balanced/active trips; comfort trips favour fewer moves.
      score += input.style === 'comfort' ? -0.5 * legsUsed : 0.75 * legsUsed;
      // Don't ask the traveller to cover far more than a sensible distance per day.
      const perDayCap = input.style === 'active' ? 45 : 65;
      const budget = input.nights * perDayCap;
      if (distance > budget) score -= (distance - budget) / 20;
      // Fill the trip: avoid dozens of nights at one pod when several legs are possible.
      score -= Math.max(0, input.nights / path.length - 3) * 0.75;
      out.push({ path: [...path], score });
    }
    if (legsUsed >= maxLegs) return;
    for (const { id, edge } of neighbours(net, last)) {
      if (path.includes(id)) continue;
      path.push(id);
      dfs(path, legScoreSum + legScore(edge, input.style, input.interests), distance + edge.distanceKm);
      path.pop();
    }
  };

  dfs([input.start], 0, 0);
  return out;
}

function chooseMethod(edge: NetEdge, input: PlannerInput): LegMethod {
  const evMethod: LegMethod = input.selfDrive ? 'ev-self-drive' : 'ev-chauffeured';
  if (input.style === 'comfort' || !edge.routeType) return evMethod;
  if (input.style === 'mixed' && edge.distanceKm > 60) return evMethod;
  if (edge.routeType === 'blueway') return 'electric-boat';
  if (edge.routeType === 'greenway') return 'cycle';
  // both: follow the traveller's interests
  const landy = input.interests.includes('cycling') || input.interests.includes('hiking');
  const watery = input.interests.includes('kayaking') || input.interests.includes('fishing');
  if (landy && !watery) return 'cycle';
  return 'electric-boat';
}

const METHOD_LABEL: Record<LegMethod, string> = {
  'electric-boat': 'Electric boat along the blueway',
  cycle: 'Cycle the greenway (bags go ahead by electric van)',
  'ev-chauffeured': 'Chauffeured electric vehicle',
  'ev-self-drive': 'Self-drive electric hire car',
};
export function methodLabel(m: LegMethod): string {
  return METHOD_LABEL[m];
}

function allocateNights(nights: number, k: number, weights: number[]): number[] {
  const base = Math.floor(nights / k);
  const alloc = Array(k).fill(base);
  let extra = nights - base * k;
  const order = weights.map((w, i) => ({ w, i })).sort((a, b) => b.w - a.w || a.i - b.i);
  for (let j = 0; extra > 0; j = (j + 1) % k) {
    alloc[order[j].i] += 1;
    extra -= 1;
  }
  // Every stop needs at least one night.
  return alloc.map((n) => Math.max(1, n));
}

function pickActivities(
  net: Network,
  node: NetNode,
  interests: string[],
  count: number
): { id: string; name: string }[] {
  const acts = node.activities
    .map((id) => net.activities.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
  const matching = acts.filter((a) => interests.includes(a.category));
  const rest = acts.filter((a) => !interests.includes(a.category) && a.category !== 'stayPut');
  const stay = acts.filter((a) => a.category === 'stayPut');
  const wantsRest = interests.includes('stayPut');
  const ordered = wantsRest ? [...stay, ...matching, ...rest] : [...matching, ...rest, ...stay];
  const picked: { id: string; name: string }[] = [];
  const usedCats = new Set<string>();
  for (const a of ordered) {
    if (picked.length >= count) break;
    if (usedCats.has(a.category) && a.category !== 'stayPut') continue;
    usedCats.add(a.category);
    picked.push({ id: a.id, name: a.name });
  }
  return picked;
}

export function planJourney(net: Network, rawInput: PlannerInput): Itinerary | { error: string } {
  const input: PlannerInput = { ...rawInput, nights: clampNights(rawInput.nights) };
  const nodeById = new Map(net.nodes.map((n) => [n.id, n]));
  if (!nodeById.has(input.start)) return { error: `Unknown start pod: ${input.start}` };
  if (input.end && !nodeById.has(input.end)) return { error: `Unknown finishing pod: ${input.end}` };

  const maxLegs = Math.min(input.nights - 1, 5);
  let candidates = enumeratePaths(net, input, maxLegs);
  if (candidates.length === 0) {
    return { error: 'No route found between those pods within that many nights. Try more nights or a different finish.' };
  }
  candidates.sort((a, b) => b.score - a.score || a.path.length - b.path.length || a.path.join().localeCompare(b.path.join()));
  const best = candidates[0].path;

  const weights = best.map((id) => podInterestScore(net, nodeById.get(id)!, input.interests));
  const alloc = allocateNights(input.nights, best.length, weights);

  const stops: Stop[] = [];
  const legs: Leg[] = [];
  let day = 1;
  for (let i = 0; i < best.length; i++) {
    const node = nodeById.get(best[i])!;
    const arriveDay = day;
    const departDay = day + alloc[i];
    stops.push({
      podId: node.id,
      nights: alloc[i],
      arriveDay,
      departDay,
      activities: pickActivities(net, node, input.interests, Math.max(1, alloc[i])),
    });
    if (i < best.length - 1) {
      const edge = net.edges.find(
        (e) => (e.a === best[i] && e.b === best[i + 1]) || (e.a === best[i + 1] && e.b === best[i])
      )!;
      const method = chooseMethod(edge, input);
      const hours = Math.round((edge.distanceKm / SPEED_KMH[method]) * 10) / 10;
      legs.push({
        from: best[i],
        to: best[i + 1],
        day: departDay,
        distanceKm: edge.distanceKm,
        routeType: edge.routeType,
        method,
        hours,
        note: METHOD_LABEL[method],
      });
    }
    day = departDay;
  }

  const days: DayPlan[] = [];
  for (let d = 1; d <= input.nights + 1; d++) {
    const lines: string[] = [];
    const stop = stops.find((s) => d >= s.arriveDay && d < s.departDay) ?? stops[stops.length - 1];
    const node = nodeById.get(stop.podId)!;
    const leg = legs.find((l) => l.day === d);
    if (d === 1) lines.push(`Arrive at ${node.name} (${node.town}) and settle into your houseboat.`);
    if (leg) {
      const to = nodeById.get(leg.to)!;
      lines.push(`Travel to ${to.name}: ${leg.note}, ${leg.distanceKm} km, about ${leg.hours} h.`);
    }
    const here = leg ? nodeById.get(leg.to)! : node;
    const stopHere = leg ? stops.find((s) => s.podId === leg.to)! : stop;
    if (d <= input.nights) {
      const idx = Math.max(0, d - stopHere.arriveDay);
      const act = stopHere.activities[idx % Math.max(1, stopHere.activities.length)];
      if (act) lines.push(`${here.name}: ${act.name}.`);
      lines.push(`Night at ${here.name}.`);
    } else {
      lines.push(`Check out of ${node.name}. Return home; flights are the only leg outside the zero-emission claim.`);
    }
    days.push({
      day: d,
      title: d === input.nights + 1 ? 'Depart' : leg ? `Move to ${nodeById.get(leg.to)!.name}` : `At ${node.name}`,
      lines,
    });
  }

  const distanceKm = legs.reduce((s, l) => s + l.distanceKm, 0);
  const activeKm = legs.filter((l) => l.method === 'electric-boat' || l.method === 'cycle').reduce((s, l) => s + l.distanceKm, 0);
  const waterways = Array.from(new Set(best.map((id) => nodeById.get(id)!.waterwayLabel)));

  return {
    input,
    stops,
    legs,
    days,
    route: best,
    totals: {
      distanceKm,
      activeKm,
      evKm: distanceKm - activeKm,
      pods: best.length,
      waterways,
      petrolCarKgAvoided: Math.round(distanceKm * PETROL_KG_PER_KM * 10) / 10,
    },
  };
}

export function isError(r: Itinerary | { error: string }): r is { error: string } {
  return 'error' in r;
}

// ---- URL state ----

export function inputToQuery(input: PlannerInput): string {
  const p = new URLSearchParams();
  p.set('start', input.start);
  p.set('nights', String(input.nights));
  p.set('style', input.style);
  if (input.interests.length) p.set('interests', input.interests.join(','));
  if (input.end) p.set('end', input.end);
  if (input.selfDrive) p.set('selfDrive', '1');
  return p.toString();
}

export function inputFromQuery(search: string, net: Network, fallbackStart: string): PlannerInput {
  const p = new URLSearchParams(search);
  const ids = new Set(net.nodes.map((n) => n.id));
  const start = ids.has(p.get('start') ?? '') ? (p.get('start') as string) : fallbackStart;
  const endRaw = p.get('end') ?? '';
  const style = (['active', 'mixed', 'comfort'] as const).find((s) => s === p.get('style')) ?? 'mixed';
  const validInterests = new Set(INTEREST_OPTIONS.map((i) => i.id));
  return {
    start,
    nights: clampNights(Number(p.get('nights') ?? 4)),
    style,
    interests: (p.get('interests') ?? '').split(',').filter((i) => validInterests.has(i)),
    end: ids.has(endRaw) && endRaw !== start ? endRaw : undefined,
    selfDrive: p.get('selfDrive') === '1',
  };
}
