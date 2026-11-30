# Design language — Set

This document locks the shared visual language for every work in this repository. Work 01, *Type & Stage*, establishes it. Later works reuse these decisions; they do not invent a second system.

The name is **Set**: a typographic set, and a theatrical set. Type is placed in a room, not pasted on a template.

## What this is not

Not a dashboard. Not shadcn, not an admin chrome, not a card grid with neon gradients. Not a clone of HAOQI.DESIGN or any other awarded site. Those sites are a quality bar, not a look to copy.

## Type

Self-hosted, OFL-1.1, legal for commercial use:

- **Display:** Fraunces Variable (Undercase Type). Optical size on. Soft axis around 40–60 for headlines, 0 for small labels if needed. Wonk off unless a single word wants a slight irregularity.
- **Text / UI:** Geist Variable (Vercel). Weight 400 for body, 500 for labels, 600 sparingly.

Do not introduce a third family without updating this document. Do not use system UI fonts for headlines. Do not load fonts from a hosted CDN; keep them in the app.

### Scale (1.25)

| Token | Size | Use |
| --- | --- | --- |
| `--t-xs` | 11px / 0.6875rem | meta, indexes, captions |
| `--t-sm` | 14px / 0.875rem | UI, running notes |
| `--t-md` | 18px / 1.125rem | body, if a page needs it |
| `--t-lg` | 28px / 1.75rem | section titles |
| `--t-xl` | 56px / 3.5rem | work titles |
| `--t-2xl` | clamp(4.5rem, 12vw, 9rem) | stage display |

Line-height is tight on display (0.9–1.05) and 1.45–1.55 on text. Tracking is slightly open on small caps and labels (`0.08em` to `0.14em`), slightly tight on large Fraunces (`-0.02em` to `0.01em`).

## Color

Warm ink, warm paper, one metal. No cyan neon, no pure `#000` / `#fff` as large fields.

| Token | Hex | Use |
| --- | --- | --- |
| `--ink` | `#161310` | stage, page ground |
| `--ink-2` | `#221e1a` | raised surfaces |
| `--paper` | `#efe6d8` | type, hairlines, plates |
| `--paper-dim` | `#b9b0a2` | secondary type |
| `--copper` | `#b5683a` | the only accent; cues, focus, edges |
| `--copper-soft` | `#d9a078` | light falloff, hover |

On the typographic index, ink sits on paper (a printed sheet). On the stage works, paper sits on ink (type under lights). Both belong to the same palette; only the ground flips.

## Grid

An 8-pixel baseline. Page margins are `clamp(24px, 5vw, 72px)`. A 12-column typographic grid is available, but most pages should feel like a poster or a book, not a layout system demo. Hairlines are 1px at `color-mix(in srgb, var(--paper) 18%, transparent)`.

## Motion — cadence

Timing is a cadence, not a bounce. No springy UI, no elastic overshoot.

| Token | Duration | Use |
| --- | --- | --- |
| `--cue` | 480ms | hover, focus, light |
| `--beat` | 960ms | camera settles, page enter |
| `--phrase` | 1920ms | slow stage moves, ambient |

Easing: `cubic-bezier(0.16, 1, 0.3, 1)` (decelerate, long settle). Opacity may use a slightly straighter curve. Respect `prefers-reduced-motion`: cut camera travel and looping moves, keep a still composition, keep contrast and type intact.

## Shared stage rule (DOM + WebGL)

DOM owns typography, structure, and accessibility: real text, selectable where it is meant to be read, keyboard reachable. WebGL owns material, light, and anything CSS cannot honestly do. They share one frame of pointer (and scroll, when a work scrolls): one input snapshot, one camera, one coordinate idea. WebGL may follow DOM rectangles; it must not drift a frame behind.

## Index

The index is typographic and quiet. It must not compete with a cinematic intro elsewhere. No hero reel, no full-viewport WebGL on the index, no marketing language.

## Later works

Coffee ritual, short narrative, raster lab, and the generated ride all use this type, this palette, this cadence, and this DOM/WebGL split. They may vary materials and subjects. They may not change the type families, the copper accent, or the motion curve without revising this file.
