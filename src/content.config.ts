import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

// A "pod" is a moored cluster of AquaStay houseboats sharing infrastructure
// (central solar farm, charging, water treatment) at one location on a waterway.
const pods = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pods' }),
  schema: z.object({
    name: z.string(),
    waterway: z.enum(['shannon', 'grandCanal', 'royalCanal', 'barrow', 'erne']),
    phase: z.enum(['pilot', 'expand', 'national']),
    status: z.enum(['planned', 'comingSoon', 'live']),
    region: z.string(),
    town: z.string(),
    summary: z.string(),
    // Prototype data: everything on the demo network is illustrative.
    dummy: z.boolean().default(true),
    // Stylised (non-geographic) position on the network diagram.
    mapPosition: z.object({
      x: z.number(),
      y: z.number(),
      label: z.enum(['above', 'below', 'left', 'right']).default('above'),
    }),
    highlights: z.array(z.string()).default([]),
    houseboatCountTarget: z.number().int().positive(),
    // Example (illustrative) activity providers at this pod. Not partners.
    providers: z
      .array(
        z.object({
          activity: reference('activities'),
          name: z.string(),
          kind: z.enum(['guide', 'hire', 'club', 'course', 'tour', 'operator', 'producer']),
          blurb: z.string(),
        })
      )
      .default([]),
    sharedServices: z.array(z.object({ icon: z.string(), label: z.string() })).default([]),
    activities: z.array(reference('activities')).default([]),
    connections: z
      .array(
        z.object({
          pod: reference('pods'),
          distanceKm: z.number().positive(),
          transferModes: z.array(reference('transferModes')),
          routeType: z.enum(['blueway', 'greenway', 'both']).optional(),
        })
      )
      .default([]),
  }),
});

const activities = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/activities' }),
  schema: z.object({
    name: z.string(),
    category: z.enum(['fishing', 'kayaking', 'cycling', 'hiking', 'golf', 'walkingTour', 'stayPut']),
    mode: z.enum(['selfGuided', 'guided', 'either']),
    summary: z.string(),
    // Basename of a looping background clip in public/videos (mp4 + jpg poster)
    video: z.string().optional(),
    durationOptions: z.array(z.string()).default([]),
    seasonality: z.string().optional(),
    equipmentProvided: z.array(z.string()).default([]),
    icon: z.string(),
    zeroEmissionNotes: z.string().optional(),
  }),
});

const transferModes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/transfer-modes' }),
  schema: z.object({
    name: z.enum(['chauffeured', 'selfDrive', 'activityBackdrop']),
    label: z.string(),
    summary: z.string(),
    icon: z.string(),
    requiresHiredVehicle: z.boolean(),
    linkedActivity: reference('activities').optional(),
    estimatedDurationNotes: z.string().optional(),
    zeroEmissionNotes: z.string().optional(),
  }),
});

// An individual floating accommodation unit within a pod.
const houseboats = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/houseboats' }),
  schema: z.object({
    name: z.string(),
    pod: reference('pods'),
    capacity: z.number().int().positive(),
    amenities: z.array(z.string()).default([]),
    bookingEnabled: z.boolean().default(false),
  }),
});

const roadmapPhases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/roadmap' }),
  schema: z.object({
    phase: z.enum(['pilot', 'expand', 'national']),
    label: z.string(),
    year: z.string(),
    waterways: z.array(z.string()).default([]),
    houseboatCountTarget: z.number().int().nonnegative().optional(),
    status: z.enum(['upcoming', 'inProgress', 'complete']),
    order: z.number().int(),
  }),
});

export const collections = { pods, activities, transferModes, houseboats, roadmapPhases };
