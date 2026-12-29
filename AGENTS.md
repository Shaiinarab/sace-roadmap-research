---
type: AgentInstructions
title: SACE Research — repository instructions
status: active
verified: 2026-12-25
---

# Agent instructions — SACE Research

## Project identity

This is an independent SACE academic-research learning resource. It is not an official page or representative of Zand Institute or another institution. Institutional venue, staffing, equipment and approval remain unconfirmed unless an explicit source says otherwise.

## Canonical files

- index.html and stages.html: static Persian RTL pages and diagnostic configuration.
- src/main.ts: small browser enhancement compiled to assets/main.js.
- assets/sace-diag.js: shared self-check engine.
- assets/site.css and assets/sace-pathway.css: visual system.
- assets/fonts.css and assets/fonts/*.woff2: canonical local font assets for the SACE roadmap family; coordinate changes before propagating.
- scripts/vendor-assets.mjs: copies the local font package into assets.
- wants/README.md and wants/wants.json: research-task protocol.

## Stack and deployment

- Node.js 24
- TypeScript 7.1.2
- @fontsource-variable/vazirmatn 5.3.x
- GitHub Pages static deployment
- No htmx dependency: this site has no server-rendered fragment endpoint or hx-* interaction. Do not add htmx unless a real endpoint and progressive-enhancement use case are introduced.

## Build and verification

```bash
npm ci
npm run check
npm run build
python3 -m http.server 8080
```

The build type-checks TypeScript, vendors local font assets and compiles the browser script. GitHub Pages must run the same build before copying the static site.

## UX, accessibility and privacy

- Preserve Persian RTL; isolate English identifiers, code, URLs and numbers.
- Use semantic HTML, keyboard access, visible focus and screen-reader status announcements.
- The diagnostic has two questions per stage. Describe it as a starting-point suggestion, not a standardized proficiency test or proof of mastery.
- Escape dynamic content before inserting HTML; external links must be HTTPS and use rel="noopener noreferrer".
- Keep all runtime assets local; do not add remote font or script CDNs.
- Do not invent institutional approval, equipment, participant counts, grants, research results or publication acceptance.

## Research task contract

Before filling a wants item, read this file, README.md, AI-LEARNING.md and wants/README.md. Claim one open item, write only to its declared target_path, cite primary sources with URLs and access dates, and mark unverified access/cost as OPEN. Research-only tasks must not change product code.
