# AquaStays Zero

Marketing and waitlist site for AquaStays — zero-emission waterway holidays for Ireland. Solar-powered floating pods and fully electric journeys across Ireland's inland waterways, once you land.

## Stack

- [Astro](https://astro.build) (static output) + [Tailwind CSS v4](https://tailwindcss.com)
- Content collections (`src/content.config.ts`) for waterway hubs, activities, transfer modes, pods, and roadmap phases — structured so a future booking flow can reuse the same data
- [Netlify](https://netlify.com) for hosting and form handling (waitlist + contact forms use Netlify Forms — no backend required)

## Project structure

```text
src/
  assets/          brand logos, icons, illustrations
  components/
    common/        Header, Footer, CTAButton, Icon, SEO
    sections/      Hero, ActivityGrid, HubCard, TransferModeCard, WaitlistForm, RoadmapTimeline, PartnerBlock
  content/          markdown entries for hubs, activities, transfer-modes, roadmap, pods
  content.config.ts Zod schemas for all content collections
  layouts/          BaseLayout
  pages/            one file/folder per route
  styles/           Tailwind entry + brand theme tokens
```

## Commands

| Command           | Action                                      |
| :----------------- | :------------------------------------------- |
| `npm install`       | Install dependencies                          |
| `npm run dev`       | Start local dev server at `localhost:4321`    |
| `npm run build`     | Build static site to `./dist/`                |
| `npm run preview`   | Preview the production build locally          |

## Content

Edit or add markdown files under `src/content/` to update hubs, activities, transfer modes, or roadmap phases — each collection is typed and validated at build time via `src/content.config.ts`.

## Sample offering (demo mode)

The site is a prototype for Tourism Ireland and Waterways Ireland: a dummy pod network, a journey planner (`/plan`) and an AI itinerary assistant.

- **Network data**: `src/content/pods/*.md` (12 illustrative pods). Links between pods are authored once, in the `connections` of either pod.
- **Planner**: `src/lib/planner.ts` (pure TypeScript). Island UI in `src/components/islands/`.
- **Chat assistant**: floating panel (`ChatPanel.tsx`) calls `POST /api/chat` (Azure Functions in `api/`), which uses Claude plus the real planner engine. If the API is unavailable it falls back to a scripted mode (`src/lib/mockPlanner.ts`), labelled "Demo mode".
- **Generated files**: `npm run snapshot` writes `api/src/networkSnapshot.json`, `api/src/planner.bundle.js` and `src/data/networkSnapshot.json` from the content and planner source. It runs automatically before `npm run build`.
- **Tests**: `npm run test:planner`, `npm run test:chat`.

### Enabling the real AI assistant

In the Azure Portal open the Static Web App, then Settings, Environment variables, and add:

| Name | Value |
| --- | --- |
| `ANTHROPIC_API_KEY` | your Anthropic API key (required) |
| `ANTHROPIC_MODEL` | optional, defaults to `claude-sonnet-5-5` |
| `DEMO_CHAT_ENABLED` | optional kill switch: set to `false` to disable the endpoint |

Never put the key in the repo. Set a monthly spend limit in the Anthropic console. Without the key the assistant runs in scripted demo mode.

### Images

Every image is an entry in `src/data/imagery.ts`. To swap one, add the file to `src/assets/images/slots/` using the filename in the manifest and set `status: 'final'`. Missing files fall back to the old image or a branded placeholder, so the build never breaks.
