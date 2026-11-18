// Single source of truth for every image slot on the site.
//
// To swap in a new image: drop the file into src/assets/images/slots/ using the
// name in `file`, then set `status: 'final'`. No page edits needed.
// If the slot file is missing, `fallback` (an existing file in src/assets/images/)
// is used; if that is missing too, a branded placeholder renders instead.

export type ImageSlot = {
  id: string;
  /** Filename expected in src/assets/images/slots/ */
  file: string;
  /** Temporary stand-in in src/assets/images/ until the real file arrives */
  fallback?: string;
  alt: string;
  status: 'placeholder' | 'final';
  /** Concept/AI-generated/partner-build imagery: shows an "Illustrative" tag */
  illustrative: boolean;
  /** Short note shown on the placeholder panel */
  brief?: string;
  credit?: string;
};

export const IMAGE_SLOTS = [
  {
    id: 'home-hero',
    file: 'home-hero.jpg',
    fallback: 'aquastays-vacation-scene.png',
    alt: 'Solar-powered AquaStays houseboats along an Irish canal, with guests kayaking and cycling the towpath',
    status: 'placeholder',
    illustrative: true,
    brief: 'Wide Irish canal/towpath scene: houseboats, kayak, cyclists',
  },
  {
    id: 'home-vacation-style',
    file: 'home-vacation-style.jpg',
    fallback: 'pod-interior-view.jpg',
    alt: 'Inside an AquaStays houseboat, living area opening onto a waterside deck',
    status: 'placeholder',
    illustrative: true,
    brief: 'Interior opening onto an Irish waterside deck',
  },
  {
    id: 'houseboat-exterior',
    file: 'houseboat-exterior.jpg',
    fallback: 'pod-exterior-dock.jpg',
    alt: 'An AquaStays-style solar-powered houseboat moored at a dock',
    status: 'placeholder',
    illustrative: true,
    brief: 'Houseboat exterior on an Irish waterway',
  },
  {
    id: 'houseboat-interior',
    file: 'houseboat-interior.jpg',
    fallback: 'pod-interior-view.jpg',
    alt: 'Living area of an AquaStays houseboat',
    status: 'placeholder',
    illustrative: true,
  },
  {
    id: 'houseboat-kitchen',
    file: 'houseboat-kitchen.jpg',
    fallback: 'pod-kitchen.jpg',
    alt: 'Compact all-electric galley inside an AquaStays houseboat',
    status: 'placeholder',
    illustrative: true,
  },
  {
    id: 'houseboat-deck',
    file: 'houseboat-deck.jpg',
    fallback: 'pod-roof-deck-view.jpg',
    alt: 'View across the water from an AquaStays houseboat roof deck',
    status: 'placeholder',
    illustrative: true,
  },
  {
    id: 'about-hero',
    file: 'about-hero.jpg',
    fallback: 'pod-stairs-detail.jpg',
    alt: 'Detail of an AquaStays-style houseboat overlooking the water',
    status: 'placeholder',
    illustrative: true,
  },
  {
    id: 'pod-hero-shannon',
    file: 'pod-hero-shannon.jpg',
    alt: 'The Shannon pod: houseboats moored on the Shannon',
    status: 'placeholder',
    illustrative: true,
    brief: 'Broad Shannon river/lake scene',
  },
  {
    id: 'pod-hero-grand-canal',
    file: 'pod-hero-grand-canal.jpg',
    alt: 'The Grand Canal pods: houseboats on the Grand Canal',
    status: 'placeholder',
    illustrative: true,
    brief: 'Grand Canal lock/towpath scene',
  },
  {
    id: 'pod-hero-royal-canal',
    file: 'pod-hero-royal-canal.jpg',
    alt: 'The Royal Canal pods: houseboats on the Royal Canal greenway',
    status: 'placeholder',
    illustrative: true,
    brief: 'Royal Canal greenway scene',
  },
  {
    id: 'pod-hero-barrow',
    file: 'pod-hero-barrow.jpg',
    alt: 'The Barrow pods: houseboats on the Barrow Navigation',
    status: 'placeholder',
    illustrative: true,
    brief: 'Barrow river scene',
  },
  {
    id: 'pod-hero-erne',
    file: 'pod-hero-erne.jpg',
    alt: 'The Erne pods: houseboats on the Erne lakes',
    status: 'placeholder',
    illustrative: true,
    brief: 'Erne lake scene',
  },
  {
    id: 'planner-header',
    file: 'planner-header.jpg',
    fallback: 'aquastays-vacation-scene.png',
    alt: 'Guests cycling a greenway beside an Irish canal',
    status: 'placeholder',
    illustrative: true,
    brief: 'Journey planner header: towpath/greenway scene',
  },
  {
    id: 'network-backdrop',
    file: 'network-backdrop.jpg',
    alt: 'Soft aerial view of Ireland’s inland waterways',
    status: 'placeholder',
    illustrative: true,
    brief: 'Subtle backdrop for the network map',
  },
  {
    id: 'chat-avatar',
    file: 'chat-avatar.png',
    alt: 'AquaStays journey assistant',
    status: 'placeholder',
    illustrative: false,
  },
  {
    id: 'og-default',
    file: 'og-default.jpg',
    fallback: 'aquastays-vacation-scene.png',
    alt: 'AquaStays Zero: zero-emission holidays on Ireland’s blueways and greenways',
    status: 'placeholder',
    illustrative: true,
  },
] as const satisfies readonly ImageSlot[];

export type SlotId = (typeof IMAGE_SLOTS)[number]['id'];

export function getSlot(id: SlotId): ImageSlot {
  const slot = IMAGE_SLOTS.find((s) => s.id === id);
  if (!slot) throw new Error(`Unknown image slot: ${id}`);
  return slot;
}
