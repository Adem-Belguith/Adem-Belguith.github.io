# Adem Belguith — Portfolio

A single-page portfolio, built as a fully static site.

**Stack:** Next.js 16 (static export) · TypeScript · Tailwind CSS 4 · Motion · Lucide.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # assistant checks (Node 22.18 or newer)
npm run build    # static site written to out/
```

`out/` is plain HTML, CSS and JS, so any static host can serve it (Vercel, Netlify, GitHub Pages, Nginx). For correct social previews, set the public URL at build time:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com npm run build
```

## Editing content

All text, numbers and links are in **`src/data/profile.ts`**. Everything there comes from the CV, the LinkedIn About text or the projects' own repositories. Change facts in that file, not in the components.

- **GitHub:** set `person.github`. It then appears in the contact section and the structured data.
- **Photo:** replace `public/images/adem-portrait.jpg`. A larger source image (at least 800 px wide) will look sharper.
- **Availability:** set `person.availability`. It shows on the cover and in the contact section, and the assistant uses it.
- **Project order:** `projects` in `profile.ts` and the layout in `ProjectsA.tsx`.
- **CV:** replace `public/documents/Adem_Belguith_CV.pdf`.

## Structure

```
src/
  app/            layout (fonts, SEO, JSON-LD), page, global styles, icon
  site/           drawing-sheet primitives (sheet head, title block, frame, grid),
                  axonometric hero drawing, platform section drawing, cursor readout
    sections/     Hero, About, Experience, Projects, Evidence matrix, Education + Contact
  components/     header/nav, mobile pipeline diagram
    projects/     per-project figures (documents→table, similarity graph, fusion diagram)
  animations/     scroll reveals and line reveals
  data/           profile.ts: the single source of truth
  utils/          seeded random, similarity-graph generator
public/
  images/  documents/
```

## First visit

Once per tab, on wide screens with motion allowed, Mini Adem opens the site (`src/site/Opening.tsx`) and asks whether to watch the highlights of the agents' run (`BuildTour.tsx`). Scrolling, Esc or no answer opens the page. `/?tour=1` plays the whole run. The gate is the inline script in `src/app/layout.tsx`.

## Assistant

"Mini Adem", a small jointed SVG cartoon drawn from the portrait (`MiniAdem.tsx`), answers questions about the work shown on the site (`src/assistant/`). Its facts are built from `profile.ts`, so changing that file changes its answers too. The short project answers in `answers.ts` are written by hand, and `npm test` fails if one of them uses a figure that is no longer in `profile.ts`.

On a wide screen the page scrolls to the row or figure an answer is about and marks it (`show.ts`). The questions suggested after each answer are in `followUps.ts`, and `npm test` fails if one is neither in `assistant-tests/questions.json` nor has a prepared answer.

It works in two steps. Prepared answers need nothing. Free questions go to a Cloudflare Worker with a free AI model, set up in [`worker/README.md`](worker/README.md).

## Design notes

- **Concept: "Digital Architect".** The portfolio is a set of numbered drawing sheets (A-000 to A-601): sheet heads, title blocks, crop marks and figure captions, on a faint 12-column drafting grid.
- **Type:** Hanken Grotesk set very large in uppercase for display, Newsreader italic for the voice, IBM Plex Mono for labels.
- **Colour:** warm graphite `#141311`, bone `#ece7dc`, and one amber accent, `#e3a548`. The tokens are remapped by the `.theme-architect` class on `<html>` (see `globals.css`).
- **Hero:** an axonometric SVG of the four layers of a production system (data, model, serve, use). The linework draws itself in and amber packets rise through the stack. No WebGL and no canvas, so it is light and works everywhere.
- **Experience:** the EY platform drawn as a section with marching connectors, then schedules of outcomes and scope, and design notes (`leadDecisions` in `profile.ts`) taken from the project documentation, with no client names, data or volumes.
- **Toolkit:** an evidence matrix that cross-references every tool against the roles and projects where it was used. Tools without evidence on the site are listed separately.
- **LegisSearch graph:** uses synthetic vectors and says so in its caption. It explains the idea and is not data from the real system.
- **Accessibility:** honours `prefers-reduced-motion`, has a skip link, labelled navigation and keyboard-reachable interactive figures, and keeps text contrast at or above WCAG AA.
