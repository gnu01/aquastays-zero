import type { APIRoute } from 'astro';
import { loadNetwork } from '../lib/loadNetwork';

// Static JSON of the prototype network, fetched lazily by the chat panel.
export const GET: APIRoute = async () => {
  const network = await loadNetwork();
  return new Response(JSON.stringify(network), {
    headers: { 'Content-Type': 'application/json' },
  });
};
