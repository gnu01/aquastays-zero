// Smoke test for the journey planner. Run: npx tsx scripts/test-planner.ts
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { planJourney, isError, inputToQuery, inputFromQuery, type PlannerInput } from '../src/lib/planner';
import type { Network } from '../src/lib/network';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const net: Network = JSON.parse(readFileSync(join(root, 'src', 'data', 'networkSnapshot.json'), 'utf8'));

let failures = 0;
function check(name: string, cond: boolean, detail = '') {
  if (!cond) failures++;
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`);
}

const cases: PlannerInput[] = [];
for (const style of ['active', 'mixed', 'comfort'] as const)
  for (const nights of [2, 4, 7])
    cases.push({ start: 'shannon-ree', nights, style, interests: ['cycling', 'kayaking'] });
cases.push({ start: 'grand-dublin', nights: 5, style: 'active', interests: ['cycling'], end: 'royal-longford' });
cases.push({ start: 'shannon-derg', nights: 3, style: 'mixed', interests: [] });
cases.push({ start: 'erne-lower', nights: 6, style: 'mixed', interests: ['fishing'] });

for (const input of cases) {
  const r = planJourney(net, input);
  const label = `${input.start} ${input.nights}n ${input.style} [${input.interests.join(',')}]${input.end ? ' ->' + input.end : ''}`;
  if (isError(r)) {
    check(label, false, r.error);
    continue;
  }
  const nightsSum = r.stops.reduce((s, x) => s + x.nights, 0);
  check(label, nightsSum === input.nights && r.days.length === input.nights + 1 && r.route[0] === input.start, `route=${r.route.join(' > ')} km=${r.totals.distanceKm}`);
  if (input.end) check(`  ends at ${input.end}`, r.route[r.route.length - 1] === input.end);
  check(`  legs = stops-1`, r.legs.length === r.stops.length - 1);
}

// Unreachable-in-time case should produce a clean error, not a crash.
const hard = planJourney(net, { start: 'erne-lower', nights: 2, style: 'mixed', interests: [], end: 'barrow-lower' });
check('unreachable finish returns error', isError(hard));

// Unknown pod
check('unknown start returns error', isError(planJourney(net, { start: 'nope', nights: 3, style: 'mixed', interests: [] })));

// URL round trip
const input: PlannerInput = { start: 'grand-kildare', nights: 5, style: 'active', interests: ['hiking', 'golf'], end: 'barrow-lower', selfDrive: true };
const back = inputFromQuery(inputToQuery(input), net, 'shannon-ree');
check('URL round trip', JSON.stringify(back) === JSON.stringify(input), JSON.stringify(back));

// Custom nights per pod
{
  const base = planJourney(net, { start: 'shannon-ree', nights: 4, style: 'mixed', interests: ['cycling'] });
  if (isError(base)) throw new Error('base plan failed');
  const stopNights = base.stops.map((s) => s.nights);
  stopNights[0] += 1; // one extra night at the first pod
  const custom = planJourney(net, { ...base.input, route: base.route, stopNights, nights: 4 });
  check('custom: same route, extra night honoured', !isError(custom) && custom.route.join() === base.route.join() && custom.stops[0].nights === stopNights[0] && custom.input.nights === 5 && custom.days.length === 6, isError(custom) ? custom.error : '');
  const q = inputToQuery(isError(custom) ? base.input : custom.input);
  const back = inputFromQuery(q, net, 'shannon-ree');
  check('custom: URL round trip keeps route and stops', back.route?.join() === base.route.join() && back.stopNights?.join() === stopNights.join() && back.nights === 5, q);
  check('custom: total over 7 nights rejected', isError(planJourney(net, { ...base.input, route: base.route, stopNights: base.route.map(() => 3) })));
  check('custom: unlinked pods rejected', isError(planJourney(net, { start: 'shannon-ree', nights: 4, style: 'mixed', interests: [], route: ['shannon-ree', 'barrow-lower'], stopNights: [2, 2] })));
  check('custom: route must start at start pod', isError(planJourney(net, { start: 'shannon-ree', nights: 4, style: 'mixed', interests: [], route: ['grand-offaly', 'grand-kildare'], stopNights: [2, 2] })));
  check('custom: tampered query ignored safely', inputFromQuery('start=shannon-ree&route=nope,x&stops=1,1', net, 'shannon-ree').route === undefined);
}

// Providers show up in the itinerary
{
  const r = planJourney(net, { start: 'shannon-ree', nights: 3, style: 'active', interests: ['kayaking'] });
  const named = !isError(r) && r.stops.flatMap((s) => s.activities).some((a) => a.provider?.name);
  const text = !isError(r) && r.days.flatMap((d) => d.lines).some((l) => /With .+\./.test(l));
  check('providers: attached to activities and shown in day lines', named && text);
  const withProvider = net.nodes.every((n) => n.providers.length > 0 && n.providers.every((p) => n.activities.includes(p.activity)));
  check('providers: every pod has providers, each for an activity offered there', withProvider);
}

// Scripted chat fallback parsing
import { parseRequest, mockReply } from '../src/lib/mockPlanner';
const p1 = parseRequest('Five nights from Dublin, cycling and some golf, finishing at Longford', net);
check('mock: nights/start/end/interests', p1?.nights === 5 && p1?.start === 'grand-dublin' && p1?.end === 'royal-longford' && p1.interests.includes('golf') && p1.interests.includes('cycling'), JSON.stringify(p1));
const p2 = parseRequest('a relaxed weekend on Lough Ree with some fishing', net);
check('mock: weekend Lough Ree fishing', p2?.nights === 2 && p2?.start === 'shannon-ree' && p2.interests.includes('fishing') && p2.interests.includes('stayPut'), JSON.stringify(p2));
check('mock: gibberish gets help text, no plan', mockReply(net, [{ role: 'user', content: 'asdf qwer' }]).plan === undefined);
check('mock: faq answer', /moored cluster/.test(mockReply(net, [{ role: 'user', content: 'what is a pod?' }]).reply));

console.log(failures === 0 ? '\nAll checks passed' : `\n${failures} check(s) failed`);
process.exit(failures === 0 ? 0 : 1);
