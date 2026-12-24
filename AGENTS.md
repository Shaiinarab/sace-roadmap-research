---
type: AgentInstructions
okf_version: "0.3"
title: Zand Researcher | مسیر پژوهش آکادمیک — agent instructions
description: Per-repo agent harness for sace-roadmap-research (Uni roadmap folder zand-researcher). Pointer-style; the Uni spine at ../../AGENTS.md and the sace-roadmap skill hold the standards.
tags: [sace, uni, instructions, okf, zand-researcher]
status: active
verified: 2026-12-11
---

# Zand Researcher | مسیر پژوهش آکادمیک — agent instructions

Repo `sace-roadmap-research` (folder `association/roadmaps/zand-researcher/`, independent git clone — the Uni
workspace is not one repo, so there is no workspace-level undo here).

## Read first (pointers, do not rediscover)

- `../../AGENTS.md` — Uni spine: pathway standard, fonts standard, file/git safety.
- `../../README.md` — taxonomy authority (naming `sace-<kind>-<subject>`).
- `../../docs/2026-12-11-sace-status.md` — live state + checks actually run.
- `../../wants/wants.md` — things the owner must supply; never invent them.
- `../../.agents/skills/sace-roadmap/SKILL.md` — the sace-roadmap skill.

## Local quirks (verified 2026-12-11)

- SPECIAL — static pathway site PLUS npm tooling (src/, scripts/, package.json, tsconfig.json).
- ⚠ FONT SOURCE: this repo holds the CANONICAL assets/fonts.css + assets/fonts/*.woff2 copies every other roadmap copies from. Do not edit font subsets/weights here casually — a change here propagates everywhere. Generated header in fonts.css must keep its OFL/copy note in copies.
## Safety (full rules in ../../AGENTS.md)

- Never hard-delete; never bulk `sed -i`; `write_file` replaces whole files —
  append via str_replace/python and `wc -l` after.
- Never print tokens/`.env` values. Push only on explicit ask, small commits, no force-push.
- `media/technofan/` (Uni root) belongs to another agent: top-level `ls` only.

## Verify (only what you touched)

- Run the repo-local check above; report honestly what ran and what did not —
  never claim a check that did not run.
- Frontmatter: every concept `.md` needs parseable YAML + non-empty `type`.
