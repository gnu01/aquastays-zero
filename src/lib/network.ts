// Plain-data view of the pod network. Built once from the content collections
// and shared by the map, the planner, the pod pages and the chat snapshot.
// Plain JSON-serialisable types only, so it can be passed into client islands.

export type RouteType = 'blueway' | 'greenway' | 'both';
export type TransferId = 'chauffeured' | 'self-drive' | 'activity-backdrop';
export type LabelSide = 'above' | 'below' | 'left' | 'right';

export type ProviderKind = 'guide' | 'hire' | 'club' | 'course' | 'tour' | 'operator' | 'producer';

export type Provider = {
  activity: string; // activity id
  name: string;
  kind: ProviderKind;
  blurb: string;
};

export type NetNode = {
  id: string;
  name: string;
  waterway: string;
  waterwayLabel: string;
  phase: 'pilot' | 'expand' | 'national';
  status: string;
  region: string;
  town: string;
  summary: string;
  houseboatCountTarget: number;
  highlights: string[];
  activities: string[]; // activity ids
  providers: Provider[]; // example providers (illustrative)
  x: number;
  y: number;
  label: LabelSide;
};

export type NetEdge = {
  a: string;
  b: string;
  distanceKm: number;
  routeType?: RouteType; // undefined = road transfer only
  transferModes: TransferId[];
};

export type ActivityInfo = {
  id: string;
  name: string;
  category: string;
  mode: string;
  summary: string;
};

export type Network = {
  nodes: NetNode[];
  edges: NetEdge[];
  activities: ActivityInfo[];
};

/** Display name for a location in the planner: drops the trailing word "Pod". */
export const shortName = (name: string): string => name.replace(/\s+Pod$/i, '');

export const WATERWAY_LABELS: Record<string, string> = {
  shannon: 'Shannon',
  grandCanal: 'Grand Canal',
  royalCanal: 'Royal Canal',
  barrow: 'Barrow',
  erne: 'Erne',
};

type PodEntry = {
  id: string;
  data: {
    name: string;
    waterway: string;
    phase: 'pilot' | 'expand' | 'national';
    status: string;
    region: string;
    town: string;
    summary: string;
    houseboatCountTarget: number;
    highlights: string[];
    providers?: { activity: { id: string }; name: string; kind: ProviderKind; blurb: string }[];
    activities: { id: string }[];
    mapPosition: { x: number; y: number; label: LabelSide };
    connections: {
      pod: { id: string };
      distanceKm: number;
      routeType?: RouteType;
      transferModes: { id: string }[];
    }[];
  };
};

type ActivityEntry = {
  id: string;
  data: { name: string; category: string; mode: string; summary: string };
};

export function buildNetwork(pods: PodEntry[], activities: ActivityEntry[]): Network {
  const nodes: NetNode[] = pods.map((p) => ({
    id: p.id,
    name: p.data.name,
    waterway: p.data.waterway,
    waterwayLabel: WATERWAY_LABELS[p.data.waterway] ?? p.data.waterway,
    phase: p.data.phase,
    status: p.data.status,
    region: p.data.region,
    town: p.data.town,
    summary: p.data.summary,
    houseboatCountTarget: p.data.houseboatCountTarget,
    highlights: p.data.highlights,
    activities: p.data.activities.map((a) => a.id),
    providers: (p.data.providers ?? []).map((pr) => ({ activity: pr.activity.id, name: pr.name, kind: pr.kind, blurb: pr.blurb })),
    x: p.data.mapPosition.x,
    y: p.data.mapPosition.y,
    label: p.data.mapPosition.label,
  }));

  // Stable, meaningful order: pilot pod first, then by waterway, then name.
  const wOrder = Object.keys(WATERWAY_LABELS);
  nodes.sort(
    (a, b) =>
      Number(b.phase === 'pilot') - Number(a.phase === 'pilot') ||
      wOrder.indexOf(a.waterway) - wOrder.indexOf(b.waterway) ||
      a.name.localeCompare(b.name)
  );

  // Each edge is authored once on one side; collapse duplicates by unordered pair.
  const seen = new Set<string>();
  const edges: NetEdge[] = [];
  for (const p of pods) {
    for (const c of p.data.connections) {
      const key = [p.id, c.pod.id].sort().join('__');
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({
        a: p.id,
        b: c.pod.id,
        distanceKm: c.distanceKm,
        routeType: c.routeType,
        transferModes: c.transferModes.map((m) => m.id as TransferId),
      });
    }
  }

  return {
    nodes,
    edges,
    activities: activities.map((a) => ({
      id: a.id,
      name: a.data.name,
      category: a.data.category,
      mode: a.data.mode,
      summary: a.data.summary,
    })),
  };
}

export function edgeBetween(net: Network, a: string, b: string): NetEdge | undefined {
  return net.edges.find((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a));
}

export function neighbours(net: Network, id: string): { id: string; edge: NetEdge }[] {
  const out: { id: string; edge: NetEdge }[] = [];
  for (const e of net.edges) {
    if (e.a === id) out.push({ id: e.b, edge: e });
    else if (e.b === id) out.push({ id: e.a, edge: e });
  }
  return out;
}
