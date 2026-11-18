import { getCollection } from 'astro:content';
import { buildNetwork, type Network } from './network';

// Server-side only (build time): reads the content collections.
export async function loadNetwork(): Promise<Network> {
  const [pods, activities] = await Promise.all([getCollection('pods'), getCollection('activities')]);
  return buildNetwork(pods as any, activities as any);
}
