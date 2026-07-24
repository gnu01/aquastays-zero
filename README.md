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
