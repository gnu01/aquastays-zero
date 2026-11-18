import { shortName, type Network, type NetNode, type RouteType } from '../../lib/network';

const ROUTE_COLOR: Record<RouteType, string> = {
  blueway: 'var(--color-teal)',
  greenway: 'var(--color-green)',
  both: 'var(--color-gold)',
};

type Props = {
  network: Network;
  /** Ordered pod ids of a planned route to highlight */
  route?: string[];
  /** Pod id shown as selected */
  selected?: string;
  onSelect?: (id: string) => void;
  /** Wrap nodes in links to /pods/<id> (for static pages) */
  linkNodes?: boolean;
  /** Drop the trailing "Pod" from labels (used in the journey planner) */
  shortLabels?: boolean;
};

function labelPos(n: NetNode) {
  switch (n.label) {
    case 'below':
      return { x: n.x, y: n.y + 34, anchor: 'middle' as const };
    case 'left':
      return { x: n.x - 22, y: n.y + 5, anchor: 'end' as const };
    case 'right':
      return { x: n.x + 22, y: n.y + 5, anchor: 'start' as const };
    default:
      return { x: n.x, y: n.y - 24, anchor: 'middle' as const };
  }
}

function Legend({ color, label, faded }: { color: string; label: string; faded?: boolean }) {
  return (
    <span class="flex items-center gap-2">
      <span class="inline-block h-1 w-6 rounded-full" style={`background:${color};${faded ? 'opacity:.5' : ''}`} />
      {label}
    </span>
  );
}

export default function NetworkMap({ network, route, selected, onSelect, linkNodes, shortLabels }: Props) {
  const byId = new Map(network.nodes.map((n) => [n.id, n]));
  const routeEdges = new Set<string>();
  if (route && route.length > 1) {
    for (let i = 0; i < route.length - 1; i++) routeEdges.add([route[i], route[i + 1]].sort().join('__'));
  }
  const routeNodes = new Set(route ?? []);
  const hasRoute = routeNodes.size > 0;

  return (
    <div>
      <div class="-mx-2 overflow-x-auto px-2">
      <svg
        viewBox="0 0 800 560"
        class="w-full min-w-[640px]"
        role="img"
        aria-label="Network diagram of AquaStays pods connected by blueway and greenway routes"
      >
        {network.edges.map((e) => {
          const a = byId.get(e.a);
          const b = byId.get(e.b);
          if (!a || !b) return null;
          const key = [e.a, e.b].sort().join('__');
          const onRoute = routeEdges.has(key);
          const color = e.routeType ? ROUTE_COLOR[e.routeType] : 'var(--color-muted)';
          return (
            <line
              key={key}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={color}
              stroke-width={onRoute ? 9 : e.routeType ? 5 : 3}
              stroke-linecap="round"
              stroke-dasharray={e.routeType ? undefined : '2 10'}
              opacity={hasRoute && !onRoute ? 0.2 : e.routeType ? 1 : 0.5}
            />
          );
        })}

        {network.nodes.map((n) => {
          const lp = labelPos(n);
          const pilot = n.phase === 'pilot';
          const active = routeNodes.has(n.id) || selected === n.id;
          const dim = hasRoute && !routeNodes.has(n.id);
          const body = (
            <g
              opacity={dim ? 0.35 : 1}
              style={onSelect ? 'cursor:pointer' : undefined}
              onClick={onSelect ? () => onSelect(n.id) : undefined}
            >
              <circle
                cx={n.x}
                cy={n.y}
                r={active ? 15 : pilot ? 14 : 11}
                fill={active ? 'var(--color-navy)' : 'white'}
                stroke={pilot ? 'var(--color-gold)' : 'var(--color-navy)'}
                stroke-width={4}
              />
              <text
                x={lp.x}
                y={lp.y}
                text-anchor={lp.anchor}
                font-size="14"
                font-weight="600"
                fill="var(--color-navy)"
                style="font-family:Inter,system-ui,sans-serif"
              >
                {shortLabels ? shortName(n.name) : n.name}
              </text>
            </g>
          );
          return linkNodes ? (
            <a key={n.id} href={`/pods/${n.id}`}>
              {body}
            </a>
          ) : (
            <g key={n.id}>{body}</g>
          );
        })}
      </svg>
      </div>

      <div class="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-muted">
        <Legend color="var(--color-teal)" label="Blueway (water)" />
        <Legend color="var(--color-green)" label="Greenway (land)" />
        <Legend color="var(--color-gold)" label="Blueway + greenway" />
        <Legend color="var(--color-muted)" label="Road transfer only" faded />
        <span class="flex items-center gap-2">
          <span class="inline-block h-3 w-3 rounded-full border-[3px] border-gold bg-white" /> Pilot pod
        </span>
      </div>
      <p class="mt-3 text-center text-xs text-muted">
        Illustrative network diagram: indicative pods and links, not to scale.
      </p>
    </div>
  );
}
