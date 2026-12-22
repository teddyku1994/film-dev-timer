---
version: 1
slug: "src-ui-app-tsx"
primary_target: "src/ui/App.tsx"
related_targets: ["src/styles.css"]
---

Scope: the whole app (film list, film profile, sheets, run, finished). Mode: Operate. Audience and job: see PRODUCT.md.
Confirmed answers: chemistry on each step plus a film note; iPhone and Android equally; normal room light; redesign everything around the fluid animation, whose motion stays.
User pins, in order: "the theme of it should be darkroom related"; "I want a more modern ui with less cards (cleaner feeling). it should be less colorful as well."; "this design looks good but the red is a little bit like blood", after which the user chose safelight orange from three colours shown on the real screens. On 2026-12-22 the user replaced the orange with silver ("i think silver looks good"), from six themes. The dark ground follows the pinned theme, not the room light.

## Direction contract

THESIS: Black room, one silver liquid. The fluid countdown is the only large light area in the app. It refuses the web form and the card grid: plain rows are read first, and each part opens in its own bottom sheet.
OWN-WORLD: Near-black ground, off-white text, silver grey for the liquid and white for the main action. No cards, thin dividers, label-and-value lines. Figtree, with condensed figures for the countdown.
STORY: Pick a film, see what to mix, press Start, then work by eye or ear.
FIRST VIEWPORT: Film profile at 390x844: back and Edit details on top, film name, total, note, steps as plain rows with chemistry and large times, then a white Start fixed at the thumb.
FORM: The user's pins quoted above, on the structure of the assigned darkroom card from the second hand. seed:f545d0f85fce92d9
FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
