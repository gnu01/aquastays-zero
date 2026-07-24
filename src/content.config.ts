import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

const hubs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/hubs' }),
  schema: z.object({
    name: z.string(),
    waterway: z.enum(['shannon', 'grandCanal', 'royalCanal', 'barrow', 'erne']),
    phase: z.enum(['pilot', 'expand', 'national']),
    status: z.enum(['planned', 'comingSoon', 'live']),
    region: z.string(),
    summary: z.string(),
    heroImage: z.string().optional(),
    podCountTarget: z.number().int().positive(),
    activities: z.array(reference('activities')).default([]),
    connections: z
      .array(
        z.object({
          hub: reference('hubs'),
          distanceKm: z.number().positive(),
          transferModes: z.array(reference('transferModes')),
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

const pods = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pods' }),
  schema: z.object({
    name: z.string(),
    hub: reference('hubs'),
    capacity: z.number().int().positive(),
    solarCapacityKw: z.number().positive().optional(),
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
    podCountTarget: z.number().int().nonnegative().optional(),
    status: z.enum(['upcoming', 'inProgress', 'complete']),
    order: z.number().int(),
  }),
});

export const collections = { hubs, activities, transferModes, pods, roadmapPhases };
