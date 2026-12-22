# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Beginner developers learning how apps are built. They sit at a laptop or desktop, often with a code editor or an AI chat open beside this site, and want to know the exact name of each part of an app (the thumb of a slider, a path parameter, a foreign key) so they can understand tutorials and give precise instructions to developers and AI coding agents.

## Product Purpose

Name That Part teaches the vocabulary of building an app, from the button on the screen to the database behind it. Success is a learner who can point at any piece of an app and say what it is called, what it does, and how to ask for a change to it precisely.

## Positioning

The learner does not read a glossary: they use a real, working app (a shop admin called "Shopco" for the frontend; live request, diagram and query panels for API, backend, database and hosting) and hover any piece to see its name. Every name comes with a plain-English definition, a ready-to-copy "Tell your agent" instruction, and a vague-versus-precise example.

## Operating Context

- Five layers, one screen each: Frontend, API, Backend, Database, Hosting & Tools, at `/learn/<layer>`.
- Hover (mouse), Tab (keyboard) or tap (phone) names a part; a details panel explains it; P pins it.
- Find a word (`/`): search by name or plain description, then see it pointed at on its live screen.
- Find it: a game on the live screen with the names hidden. Each layer's line fills as names are found.
- A quiz built from the same terms.
- Content is in clear, simple English. The site owner communicates in Tagalog/Taglish; the product copy stays English.
- No accounts; quiz scores and found names live in localStorage.

## Capabilities and Constraints

- React (Vite) + Tailwind CSS v4 + Framer Motion; Express read-only API; PostgreSQL via Prisma (Supabase online, Vercel hosting).
- Terms come from the database (`server/seed-data/`); every hoverable element is tagged `data-board` / `data-part`, and that contract must keep working.
- The Shopco app must stay fully functional (filters, search, pagination, modal, toast, skeleton, phone/desktop switch).
- Must remain keyboard accessible and respect reduced motion.

## Brand Commitments

- Product name: "Name That Part" (keep).
- No other visual element is binding; the previous dark "blueprint" look may be replaced.

## Evidence on Hand

- 39 boards, 202 terms with definitions, agent instructions and vague/precise examples in `server/seed-data/*.js`.
- No testimonials, user counts, logos or press exist; do not invent any.

## Product Principles

1. Learn by using: the real thing comes first, the explanation second.
2. Every name earns its place with an instruction someone could actually paste.
3. Plain words over jargon; define before you rely on a term.
4. Never break the app to explain it: interaction must keep working while it teaches.

## Accessibility & Inclusion

Keyboard reachable naming (Tab to a control names it), visible focus, reduced-motion support, readable contrast for long study sessions.
