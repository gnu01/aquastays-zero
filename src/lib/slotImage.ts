import type { ImageMetadata } from 'astro';
import { getSlot, type ImageSlot, type SlotId } from '../data/imagery';

const slotFiles = import.meta.glob<{ default: ImageMetadata }>('/src/assets/images/slots/*.{png,jpg,jpeg,webp}', {
  eager: true,
});
const legacyFiles = import.meta.glob<{ default: ImageMetadata }>('/src/assets/images/*.{png,jpg,jpeg,webp}', {
  eager: true,
});

export type ResolvedSlot = {
  slot: ImageSlot;
  /** Real or fallback image; undefined means render the branded placeholder */
  image?: ImageMetadata;
  /** True when a real slot file is present */
  hasFile: boolean;
};

export function resolveSlot(id: SlotId): ResolvedSlot {
  const slot = getSlot(id);
  const real = slotFiles[`/src/assets/images/slots/${slot.file}`]?.default;
  if (real) return { slot, image: real, hasFile: true };
  const legacy = slot.fallback ? legacyFiles[`/src/assets/images/${slot.fallback}`]?.default : undefined;
  return { slot, image: legacy, hasFile: false };
}
