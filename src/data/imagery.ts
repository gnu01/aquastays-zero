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
    alt: 'Waking up to a view of Lough Ree from the Aquastays houseboat bed',
    status: 'final',
    illustrative: false,
    credit: 'Aquastays, Lough Ree',
  },
  {
    id: 'houseboat-exterior',
    file: 'houseboat-exterior.jpg',
    alt: 'The Aquastays houseboat moored at Inner Lakes Marina on Lough Ree, with its open deck',
    status: 'final',
    illustrative: false,
    credit: 'Aquastays, Lough Ree',
  },
  {
    id: 'houseboat-interior',
    file: 'houseboat-interior.jpg',
    alt: 'Living area of the Aquastays houseboat looking out over Lough Ree',
    status: 'final',
    illustrative: false,
    credit: 'Aquastays, Lough Ree',
  },
  {
    id: 'houseboat-kitchen',
    file: 'houseboat-kitchen.jpg',
    alt: 'Kitchen and breakfast bar inside the Aquastays houseboat',
    status: 'final',
    illustrative: false,
    credit: 'Aquastays, Lough Ree',
  },
  {
    id: 'houseboat-deck',
    file: 'houseboat-deck.jpg',
    alt: 'Private deck of the Aquastays houseboat overlooking the reeds of Lough Ree',
    status: 'final',
    illustrative: false,
    credit: 'Aquastays, Lough Ree',
  },
  {
    id: 'houseboat-bedroom',
    file: 'houseboat-bedroom.jpg',
    alt: 'Bedroom of the Aquastays houseboat',
    status: 'final',
    illustrative: false,
    credit: 'Aquastays, Lough Ree',
  },
  {
    id: 'about-hero',
    file: 'about-hero.jpg',
    alt: 'Aquastays houseboat at dusk on Lough Ree',
    status: 'final',
    illustrative: false,
    credit: 'Aquastays, Lough Ree',
  },
  {
    id: 'pod-hero-shannon',
    file: 'pod-hero-shannon.jpg',
    alt: 'An Aquastays houseboat on Lough Ree on the Shannon',
    status: 'final',
    illustrative: true,
    credit: 'Aquastays, Lough Ree',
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
    alt: 'The Aquastays houseboat at sunset on Lough Ree',
    status: 'final',
    illustrative: false,
    credit: 'Aquastays, Lough Ree',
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
    alt: 'The Aquastays houseboat on Lough Ree',
    status: 'final',
    illustrative: false,
    credit: 'Aquastays, Lough Ree',
  },
] as const satisfies readonly ImageSlot[];

export type SlotId = (typeof IMAGE_SLOTS)[number]['id'];

export function getSlot(id: SlotId): ImageSlot {
  const slot = IMAGE_SLOTS.find((s) => s.id === id);
  if (!slot) throw new Error(`Unknown image slot: ${id}`);
  return slot;
}
