import { useEffect, useMemo, useState } from 'preact/hooks';
import NetworkMap from './NetworkMap';
import { shortName, type Network } from '../../lib/network';
import {
  INTEREST_OPTIONS,
  MAX_NIGHTS,
  MIN_NIGHTS,
  clampNights,
  inputFromQuery,
  inputToQuery,
  isError,
  methodLabel,
  planJourney,
  type PlannerInput,
  type TravelStyle,
} from '../../lib/planner';

type Props = {
  network: Network;
  initial: PlannerInput;
};

const STYLE_OPTIONS: { id: TravelStyle; label: string; blurb: string }[] = [
  { id: 'active', label: 'Active', blurb: 'Cycle the greenways and cruise the blueways between pods' },
  { id: 'mixed', label: 'Mixed', blurb: 'Active where it suits, electric vehicle for longer hops' },
  { id: 'comfort', label: 'Comfort', blurb: 'Electric vehicle between pods, activities at each stop' },
];

const ROUTE_LABEL = { blueway: 'Blueway', greenway: 'Greenway', both: 'Blueway + greenway' } as const;

export default function Planner({ network, initial }: Props) {
  const [input, setInput] = useState<PlannerInput>(initial);
  const [copied, setCopied] = useState(false);

  // Read URL state on load, and listen for plans handed over by the chat assistant.
  useEffect(() => {
    if (window.location.search) {
      setInput(inputFromQuery(window.location.search, network, initial.start));
    }
    const onPlan = (e: Event) => {
      const detail = (e as CustomEvent<PlannerInput>).detail;
      if (detail) setInput({ ...detail, nights: clampNights(detail.nights) });
      document.getElementById('planner-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    window.addEventListener('aquastays:plan', onPlan);
    return () => window.removeEventListener('aquastays:plan', onPlan);
  }, []);

  // Keep the URL shareable.
  useEffect(() => {
    const q = inputToQuery(input);
    window.history.replaceState(null, '', `${window.location.pathname}?${q}`);
  }, [input]);

  const result = useMemo(() => planJourney(network, input), [network, input]);
  const nodeName = (id: string) => shortName(network.nodes.find((n) => n.id === id)?.name ?? id);

  // Changing start, finish or total nights invalidates any custom stay lengths.
  const update = (patch: Partial<PlannerInput>) =>
    setInput((prev) => {
      const resets = 'start' in patch || 'end' in patch || 'nights' in patch;
      const next = { ...prev, ...patch };
      if (resets) {
        delete next.route;
        delete next.stopNights;
      }
      return next;
    });

  // Custom nights at one pod: pins the current route and adjusts that stop only.
  const changeStopNights = (index: number, delta: number) => {
    if (isError(result)) return;
    const current = result.stops.map((s) => s.nights);
    const next = [...current];
    next[index] += delta;
    const total = next.reduce((a, b) => a + b, 0);
    if (next[index] < 1 || total < MIN_NIGHTS || total > MAX_NIGHTS) return;
    setInput((prev) => ({ ...prev, route: result.route, stopNights: next, nights: total }));
  };
  const resetStops = () =>
    setInput((prev) => {
      const next = { ...prev };
      delete next.route;
      delete next.stopNights;
      return next;
    });
  const toggleInterest = (id: string) =>
    update({
      interests: input.interests.includes(id) ? input.interests.filter((i) => i !== id) : [...input.interests, id],
    });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: ignore */
    }
  };

  return (
    <div id="planner-root" class="grid gap-8 lg:grid-cols-[360px_1fr]">
      <form class="space-y-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label for="start" class="block text-sm font-semibold text-navy">
            Start at
          </label>
          <select
            id="start"
            class="mt-2 w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm"
            value={input.start}
            onChange={(e) => update({ start: (e.target as HTMLSelectElement).value, end: undefined })}
          >
            {network.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {shortName(n.name)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label for="end" class="block text-sm font-semibold text-navy">
            Finish at
          </label>
          <select
            id="end"
            class="mt-2 w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm"
            value={input.end ?? ''}
            onChange={(e) => update({ end: (e.target as HTMLSelectElement).value || undefined })}
          >
            <option value="">Anywhere, planner chooses</option>
            {network.nodes
              .filter((n) => n.id !== input.start)
              .map((n) => (
                <option key={n.id} value={n.id}>
                  {shortName(n.name)}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label for="nights" class="block text-sm font-semibold text-navy">
            Nights: {input.nights}
          </label>
          <input
            id="nights"
            type="range"
            min={MIN_NIGHTS}
            max={MAX_NIGHTS}
            value={input.nights}
            class="mt-2 w-full accent-teal"
            onInput={(e) => update({ nights: Number((e.target as HTMLInputElement).value) })}
          />
        </div>

        <fieldset>
          <legend class="text-sm font-semibold text-navy">Travel style</legend>
          <div class="mt-2 space-y-2">
            {STYLE_OPTIONS.map((s) => (
              <label
                key={s.id}
                class={`flex cursor-pointer gap-3 rounded-lg border p-3 text-sm ${
                  input.style === s.id ? 'border-teal bg-teal/5' : 'border-black/10'
                }`}
              >
                <input
                  type="radio"
                  name="style"
                  class="mt-1 accent-teal"
                  checked={input.style === s.id}
                  onChange={() => update({ style: s.id })}
                />
                <span>
                  <span class="font-medium text-ink">{s.label}</span>
                  <span class="block text-xs text-muted">{s.blurb}</span>
                </span>
              </label>
            ))}
          </div>
          {input.style !== 'active' && (
            <label class="mt-3 flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                class="accent-teal"
                checked={Boolean(input.selfDrive)}
                onChange={(e) => update({ selfDrive: (e.target as HTMLInputElement).checked })}
              />
              Self-drive electric car instead of chauffeur
            </label>
          )}
        </fieldset>

        <fieldset>
          <legend class="text-sm font-semibold text-navy">Interests</legend>
          <div class="mt-2 flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((i) => {
              const on = input.interests.includes(i.id);
              return (
                <button
                  key={i.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleInterest(i.id)}
                  class={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                    on ? 'border-teal bg-teal text-white' : 'border-black/10 bg-white text-ink hover:border-teal'
                  }`}
                >
                  {i.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      </form>

      <div id="planner-results" class="space-y-8">
        {isError(result) ? (
          <div class="rounded-2xl bg-white p-6 text-sm text-ink ring-1 ring-black/5" role="alert">
            {result.error}
          </div>
        ) : (
          <>
            <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Pods visited" value={String(result.totals.pods)} />
              <Stat label="Waterways" value={result.totals.waterways.join(', ')} small />
              <Stat label="Pod-to-pod distance" value={`${result.totals.distanceKm} km`} />
              <Stat label="Tailpipe CO₂ avoided*" value={`${result.totals.petrolCarKgAvoided} kg`} />
            </div>

            <div class="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <NetworkMap network={network} route={result.route} shortLabels />
            </div>

            <div class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <h3 class="font-serif text-lg font-semibold text-navy">Nights at each location (pod)</h3>
                {input.route && (
                  <button type="button" onClick={resetStops} class="text-xs font-medium text-teal underline">
                    Reset to suggested
                  </button>
                )}
              </div>
              <p class="mt-1 text-xs text-muted">
                Total {result.input.nights} nights ({MIN_NIGHTS} to {MAX_NIGHTS}). Add a night to one location and the
                total grows; take one from another to keep it the same.
              </p>
              <ul class="mt-3 divide-y divide-black/5">
                {result.stops.map((s, i) => {
                  const total = result.input.nights;
                  return (
                    <li key={s.podId} class="flex items-center justify-between gap-3 py-2 text-sm">
                      <span class="font-medium text-ink">{nodeName(s.podId)}</span>
                      <span class="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Remove a night at ${nodeName(s.podId)}`}
                          disabled={s.nights <= 1 || total <= MIN_NIGHTS}
                          onClick={() => changeStopNights(i, -1)}
                          class="h-8 w-8 rounded-full border border-black/10 text-lg leading-none text-ink hover:border-teal disabled:opacity-30"
                        >
                          −
                        </button>
                        <span class="w-16 text-center text-ink">
                          {s.nights} {s.nights === 1 ? 'night' : 'nights'}
                        </span>
                        <button
                          type="button"
                          aria-label={`Add a night at ${nodeName(s.podId)}`}
                          disabled={total >= MAX_NIGHTS}
                          onClick={() => changeStopNights(i, 1)}
                          class="h-8 w-8 rounded-full border border-black/10 text-lg leading-none text-ink hover:border-teal disabled:opacity-30"
                        >
                          +
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div class="space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <h2 class="font-serif text-2xl font-semibold text-navy">Your itinerary</h2>
                <button
                  type="button"
                  onClick={copyLink}
                  class="rounded-full border border-teal px-4 py-1.5 text-xs font-medium text-teal hover:bg-teal/5"
                >
                  {copied ? 'Link copied' : 'Copy share link'}
                </button>
              </div>
              {result.days.map((d) => (
                <div key={d.day} class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                  <p class="text-xs font-semibold uppercase tracking-wide text-teal">Day {d.day}</p>
                  <h3 class="font-serif text-lg font-semibold text-navy">{d.title}</h3>
                  <ul class="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
                    {d.lines.map((l, i) => (
                      <li key={i}>{l}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {result.legs.length > 0 && (
              <div class="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                <h3 class="font-serif text-lg font-semibold text-navy">Pod-to-pod transfers</h3>
                <ul class="mt-3 divide-y divide-black/5 text-sm">
                  {result.legs.map((l) => (
                    <li key={`${l.from}-${l.to}`} class="flex flex-wrap justify-between gap-2 py-2">
                      <span class="font-medium text-ink">
                        {nodeName(l.from)} to {nodeName(l.to)}
                      </span>
                      <span class="text-muted">
                        {l.distanceKm} km · {l.hours} h · {methodLabel(l.method)}
                        {l.routeType ? ` · ${ROUTE_LABEL[l.routeType]}` : ' · Road'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p class="text-xs text-muted">
              Prototype with illustrative data. *Compared with a petrol car over the same distance (about 0.17 kg CO₂
              per km, tailpipe only). Flights to and from Ireland are excluded.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div class="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
      <p class="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p class={`mt-1 font-serif font-semibold text-navy ${small ? 'text-sm' : 'text-2xl'}`}>{value}</p>
    </div>
  );
}
