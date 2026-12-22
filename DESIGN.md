---
name: Film Timer
description: A black and white dark room with one silver liquid that shows how much of a step is left.
colors:
  ground: "#0b0b0b"
  raised: "#161616"
  control: "#282828"
  line: "#2f2f2f"
  edge: "#7e7e7e"
  text: "#f4f4f4"
  text-soft: "#adadad"
  liquid: "#5e5e5e"
  safelight: "#ffffff"
  on-safelight: "#0b0b0b"
  delete: "#b3202a"
typography:
  countdown:
    fontFamily: "'Sofia Sans Extra Condensed Variable', 'Arial Narrow', sans-serif"
    fontWeight: 800
    lineHeight: 0.7
    fontFeature: "tnum"
  run-title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "clamp(34px, calc(var(--width) * 0.115), 54px)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  instruction:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "clamp(34px, calc(var(--width) * 0.115), 56px)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  list-title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  row-time:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "27px"
    fontWeight: 800
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  sheet-title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "25px"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  row-title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "21px"
    fontWeight: 750
    lineHeight: 1.15
  action:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "21px"
    fontWeight: 750
    lineHeight: 1.15
  field:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: 1.35
  note:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.35
rounded:
  field: "12px"
  lifted: "16px"
  instruction: "20px"
  text-button: "24px"
  sheet: "28px"
  button: "32px"
  live: "34px"
  circle: "50%"
spacing:
  row-inset: "4px"
  dock-gap: "10px"
  gutter: "16px"
  sheet-inset: "20px"
components:
  button-main:
    backgroundColor: "{colors.safelight}"
    textColor: "{colors.on-safelight}"
    typography: "{typography.action}"
    rounded: "{rounded.button}"
    padding: "8px 18px"
    height: "64px"
  button:
    backgroundColor: "{colors.control}"
    textColor: "{colors.text}"
    rounded: "{rounded.button}"
    padding: "8px 18px"
    height: "56px"
  button-ink:
    backgroundColor: "{colors.text}"
    textColor: "{colors.ground}"
    rounded: "{rounded.button}"
    padding: "8px 18px"
    height: "56px"
  text-button:
    textColor: "{colors.text}"
    rounded: "{rounded.text-button}"
    padding: "0 12px"
    height: "48px"
  round-button:
    textColor: "{colors.text-soft}"
    rounded: "{rounded.circle}"
    size: "48px"
  control-main:
    backgroundColor: "{colors.text}"
    textColor: "{colors.ground}"
    rounded: "{rounded.circle}"
    size: "104px"
  step-row:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.text}"
    typography: "{typography.row-title}"
    padding: "14px 4px"
    height: "68px"
  step-row-active:
    backgroundColor: "{colors.raised}"
  step-lifted:
    backgroundColor: "{colors.control}"
    rounded: "{rounded.lifted}"
    padding: "14px"
  step-delete:
    backgroundColor: "{colors.delete}"
    textColor: "{colors.text}"
    width: "96px"
  sheet:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.sheet}"
    width: "560px"
  time-field:
    backgroundColor: "{colors.control}"
    textColor: "{colors.text}"
    rounded: "{rounded.field}"
    height: "48px"
    width: "72px"
  live:
    backgroundColor: "{colors.liquid}"
    textColor: "{colors.text}"
    rounded: "{rounded.live}"
    padding: "10px 22px"
    height: "68px"
  tank-liquid:
    backgroundColor: "{colors.liquid}"
    textColor: "{colors.text}"
  instruction-agitate:
    backgroundColor: "{colors.text}"
    textColor: "{colors.ground}"
    typography: "{typography.instruction}"
    rounded: "{rounded.instruction}"
    padding: "12px 20px"
---

# Design System: Film Timer

## Overview

**Creative North Star: "Black Room, One Silver Liquid"**

The app is a darkroom with its lamp on. The ground is near-black, the text is off-white, and the one large light area is the liquid on the run screen. How much liquid is left is how much of the step is left, so the liquid carries the time.

Everything else stays quiet. Films and steps are plain rows with thin lines between them, read in full before anything is edited. Editing opens in a sheet from the bottom, one part at a time.

Four choices are pinned by the user and are binding. Only the user changes them.

1. The theme is a darkroom.
2. The look is modern and clean, with few cards and little colour.
3. The palette is silver: grey liquid, white main action, no hue. The user chose it on 2026-12-22 over the earlier safelight orange. A red before that looked like blood.
4. The motion of the fluid countdown stays: the liquid drains during a step, sloshes while agitating, runs off the glass while pouring out, and refills from a falling stream while pouring in.

**Key Characteristics:**

- Near-black ground with off-white text
- No hue: a mid grey for the liquid, pure white for actions
- Rows and thin lines where other apps use cards
- A countdown as wide as the phone
- Bottom sheets for every edit and every question

## Colors

Neutral blacks, greys and off-whites, like a black and white print. The only hue is Delete Red. All values are custom properties on `:root` in `src/styles.css`, and each colour name here is the property name without its dashes.

### Primary

- **Safelight** (`--safelight`, #ffffff): Pure white, the lamp of this dark room. It fills the main action (Start, Back to films) and a switch that is on. It also marks the field being edited, the text cursor and selected text. Text on it is always On Safelight.
- **On Safelight** (`--on-safelight`, #0b0b0b): Text and the switch knob on Safelight.
- **Liquid** (`--liquid`, #5e5e5e): A mid grey, dark enough to carry off-white text. It is the middle tone of the tank and the pouring stream, and the fill of the bar that leads back to a running timer.

### Tertiary

- **Delete Red** (`--delete`, #b3202a): Only the strip behind a step that is being swiped away. It is hidden until the finger moves the row.

### Neutral

- **Ground** (`--ground`, #0b0b0b): The room. Every screen, and text on off-white fills.
- **Raised** (`--raised`, #161616): Sheets, and a row while it is pressed.
- **Control** (`--control`, #282828): Secondary buttons, time fields, the notice bar, and a row while it is dragged.
- **Line** (`--line`, #2f2f2f): The 1px lines between rows. Decoration only, as it is too faint to mark a control.
- **Edge** (`--edge`, #7e7e7e): The outline of a switch that is off, and the grip on a sheet.
- **Text** (`--text`, #f4f4f4): Main text. Also the fill of the pause button, the Agitate block and the first answer in a question sheet.
- **Soft Text** (`--text-soft`, #adadad): Notes, field labels, agitation summaries, and the minus and plus buttons.

### Named Rules

**The One Liquid Rule.** The liquid is the only large light area in the app. If a screen without a timer has a filled area bigger than a button, it is wrong.

**The Two Silvers Rule.** Liquid takes off-white text and Safelight takes near-black text. The pairs never swap. `src/ui/colours.test.ts` checks both at 4.5:1. Off-white on Liquid is 5.9:1. A lighter Liquid stands out more from Ground but takes contrast from the text.

**The Off-White On Liquid Rule.** Text on the run screen is always Text, never Soft Text, because the liquid passes behind all of it and Soft Text on Liquid is only 2.9:1.

## Typography

**Display Font:** Figtree (with system-ui)
**Body Font:** Figtree (with system-ui)
**Countdown Font:** Sofia Sans Extra Condensed (`--numerals`, with Arial Narrow)

Figtree is self-hosted and does all the reading. Hierarchy comes from heavy weights (750 and 800) more than from many sizes. The condensed face appears only on the run screen, where narrow figures can be far taller in the same width. All figures are tabular, set once on `:root`.

### Hierarchy

- **Countdown** (800, line-height 0.7): The time left. `BigTime.tsx` works out the size so the figures fill the width, whatever the number of digits, up to 46% of the screen height. The box keeps the height of four figures, so losing a digit moves nothing.
- **Instruction** (800, 34px to 56px, 1.05, -0.02em): Agitate or Rest, sized to be read from two metres. Its time uses the countdown face at 1.3em.
- **Run title** (800, 34px to 54px, 1.1, -0.02em): The step being run, at most two lines. The two pouring lines are smaller, 25px to 42px.
- **List title** (800, 40px, 1.08, -0.02em): "Films".
- **Headline** (800, 34px, 1.08, -0.02em): The film's name on its profile.
- **Row time** (800, 27px, -0.02em): The time of a step in the profile.
- **Sheet title** (800, 25px, 1.12, -0.015em): The heading of every sheet.
- **Title** (750, 22px, 1.15, -0.01em): A film's name and total time in the list.
- **Row title** (750, 21px, 1.15): A step's name in the profile. The main action uses the same size and weight.
- **Field** (600, 18px): Typed values.
- **Body** (500, 17px, 1.35): Everything else. Film notes stop at 60ch.
- **Note** (500, 15px, 1.35): Hints in Soft Text. The smallest size in the app.

### Named Rules

**The Tall Figures Rule.** The condensed face is for the countdown and the instruction's time. Times in rows and fields stay in Figtree.

## Layout

One column, at most 560px wide, centred on larger screens. The side margin is `--gutter` (16px) plus the phone's safe area. Text in rows sits 4px further in than the lines above and below it. Sheets use 20px at the sides.

Rows are at least 68px high in a profile and 56px to 60px in a sheet. Every touch target is at least 48px. The value sits on the right, large and aligned, so a list of times reads as a column.

The main action is docked at the bottom, under the thumb, and the page scrolls behind it. The dock fades into the ground over 30px and has no line or panel.

The run screen fills the height of the phone: film name on top, the countdown group in the middle, and three controls at the bottom with no panel behind them, so the liquid can be seen draining to the end. The type scales with `min(100vw, 560px)`.

The only breakpoint is for short screens (`max-height: 640px`). It shrinks the run controls and countdown and cuts long lines on the run screen. No layout changes with width.

## Elevation & Depth

The app is flat, apart from the liquid. Depth is three tones: Ground for screens, Raised for sheets, and Control for things on top of either. A black backdrop at 72% separates an open sheet from the screen.

### Shadow Vocabulary

- **Lifted row** (`box-shadow: 0 14px 30px rgb(0 0 0 / 0.55)`): A step while it is dragged to a new place. The only shadow in the app.

### Named Rules

**The Held Things Lift Rule.** A shadow means the finger is holding something. Nothing at rest has one.

## Shapes

Rows and lines are square and run the full width of the column. Things to press are round: buttons are pills (32px), and icon buttons, step badges and the pause button are circles. Fields that need a fill have 12px corners, the Agitate block 20px, and sheets 28px on the top two corners only.

Icons are drawn as 24px line art in `src/ui/Icon.tsx`, with round ends and a 2.2 stroke. Play and skip are filled. The liquid is not drawn as an icon or a flat shape: a shader lights it.

## Components

### Buttons

Large, round and calm. They give way under the finger instead of reacting to hover, as there is none on a phone.

- **Main** (`.button-main`): Safelight fill, On Safelight text, 64px high, 21px at 750. At most one on a screen. Never on the run screen, where pausing matters most.
- **Secondary** (`.button`): Control fill, Text, 56px high, 17px at 650.
- **Ink** (`.button-ink`): Text fill with Ground text. It is the first answer in a question sheet and the button that turns the sound back on.
- **Text** (`.text-button`): No fill, 48px high. Push / pull, Edit details, Add steps, Reorder, Done, Remove.
- **Icon** (`.icon-button`, `.round-button`): 48px circles, 56px on the run screen. Every one has a spoken label.
- **Delete** (`.button-delete`): Text only, at the end of a sheet, in Safelight today. That colour choice is unsettled, so do not copy it to new places.
- **Pressed:** Filled buttons, the run controls and the live bar shrink to 97% in 0.18s. Text and icon buttons get a 12% off-white fill, and minus and plus turn Control.
- **Focus:** A 3px Text outline, 3px outside the shape. On rows it sits 3px inside.
- **Disabled:** 40% opacity, used by minus and plus at the end of their range, and by a push or pull that is already added.

### Film and step rows

The main reading surface, in place of cards.

- **Film** (`.film`): Name and total time on the first line, main chemistry and step count in Soft Text on the second.
- **Step** (`.step`): Name, chemistry in Text, agitation in Soft Text, and the time large on the right. A tap opens the step's sheet.
- **Pressed:** The row turns Raised.
- **Swiped:** The row slides left off a Delete Red strip with a 96px button. Past the middle it deletes at once. The strip is hidden from keyboards and screen readers, so the step's sheet also has Delete step.
- **Reordering:** Rows show only name, time and a 52px handle. The held row is lifted, and an empty space marks where it will land.

### Sheets

Every edit and every question comes up from the bottom (`.sheet`, `src/ui/Sheet.tsx`). The fill is Raised with 28px top corners and a 40px grip. An editing sheet has Done at the top right and saves changes as they are made. A question sheet has no Done, only full-width answers under the text, with the ink button first. Both close with a pull on the head, a tap beside the sheet, Escape or the phone's back button.

### Fields

A label and a value on one line, like a form filled in by hand.

- **Line field** (`.line-field`): Soft Text label in a 116px column, value beside it, 1px line below. No box. The line turns Safelight while editing.
- **Time field** (`.time-field`): A 72px Control box between minus and plus. The step's own time is larger, at 100px wide and 25px type. While editing it has a 2px Safelight outline.
- **Fixed unit** (`.with-unit`): The number is typed in a 72px Control box, like a time. The unit sits right after it, as text that cannot be edited, such as °C.
- **Ratio:** Two such boxes with a fixed plus sign between them, for the dilution.
- **Tip** (`.tip`): An info icon beside a label opens a short explanation in Control below the row, on hover or a tap. It covers what is under it and moves nothing.
- **Choice** (`.stops`): Pills in Control, 48px high, that wrap. The chosen one is Text with Ground text. Only for push and pull on a film.
- **Stops to add** (`.add-stops`): Pills in Control in the Push and pull sheet, 48px high and four to a line. A row shows 1 to 3 and More, which shows the rest up to 9. The times for each one added are below, under a 1px line and a heading with Remove beside it. Each time has the name of its step.
- **Error:** The outline turns dashed and a centred line below gives the allowed range, such as "Use 0:00 to 10:00". No colour changes.
- **Switch** (`.switch`): 56px by 34px. Off is Ground with an Edge outline, on is Safelight with a dark knob.

### Live bar

A pill in Liquid (`.live`), docked above New film while a timer runs. It names the film, the step and the time left, and opens the run screen. It is the only place outside the run screen that uses Liquid.

### The tank

The signature component (`.tank`, `src/ui/RunScreen.tsx`). The whole screen is the tank and the liquid fills it from the bottom.

- **Draining:** During a step the level falls from full to empty, moving in a straight 1s slide between updates so it never steps.
- **Light:** A WebGL 2 shader (`src/ui/liquidShader.ts`) shades the liquid from #6e6e6e at most down to #383838 with depth, with slow folds of light. Only a thin lit edge along the waterline, the stream and the drips goes brighter, to #d0d0d0. `src/ui/colours.test.ts` keeps Text at 4.5:1 on the brightest part under it.
- **Agitating:** The surface sloshes between the walls, 1.5s there and back, with ripples and bubbles. Afterwards it settles until it lies flat.
- **Pouring out:** For the first 40% of the time to pour (`POUR_OUT_PART` in `src/ui/pour.ts`) the tank is empty and the old chemical runs down the glass in uneven drips. After a skip, what was left drains away in 1s. When pouring out has its own time before the end of a step, it takes all of that time.
- **Pouring in:** For the rest, or for all of the time between steps when pouring out came earlier, a thin stream curves in from beyond the top right corner, narrows as it falls, and joins the rising level with ripples, splashes and bubbles.
- **Filling:** At the start of a step the tank fills in 0.45s.
- **Paused:** Everything holds still where it was, and nothing is redrawn. At rest it is redrawn only as the level moves.
- **Reduced motion:** A flat level in Liquid jumps from second to second, with no waves, drips or stream. Browsers without WebGL 2 get the same flat level, but it slides.
- **Agitate block:** Off-white with Ground text (`.instruction-agitate`). A filled block means move, plain text means leave the tank alone.
- **Controls:** Restart and Skip have an icon over a word, with no fill. Pause is a 104px off-white circle between them.

### Moving between screens

A new screen slides in from the right over 0.26s while the old one moves a quarter of the way left. Back is the reverse. Sheets open in 0.32s and close in 0.2s. Slides use `--slide` (`cubic-bezier(0.2, 0.8, 0.2, 1)`), and with reduced motion none of this moves.

## Do's and Don'ts

### Do:

- **Do** keep the liquid's five states as they are: draining, sloshing, running off the glass, refilling from a falling stream, and holding still when paused.
- **Do** use the custom properties in `src/styles.css` for colour, and add any new pair of text and background to `src/ui/colours.test.ts`.
- **Do** put Text (#f4f4f4) on Liquid and On Safelight (#0b0b0b) on Safelight.
- **Do** separate rows with a 1px Line and show the value large on the right.
- **Do** open each edit in its own bottom sheet.
- **Do** keep the main action docked at the bottom, 64px high.
- **Do** turn off any new motion under `prefers-reduced-motion`.

### Don't:

- **Don't** use red for the liquid or the main action. The user turned it down because it looked like blood.
- **Don't** use Delete Red (#b3202a) anywhere but behind a swiped step.
- **Don't** put films, steps or settings in cards.
- **Don't** add an accent colour, or a colour for each kind of chemistry.
- **Don't** use Soft Text on the run screen.
- **Don't** put a panel behind the run controls. It would hide the end of the drain.
- **Don't** add shadows to anything that is not being dragged.
