# Film Timer

A phone timer for developing film. Each film has its own steps, and each step has its own time and, if you want, its own agitation pattern. You choose per film when to pour: before a step ends, in extra time between steps, both or neither. After Start the whole film runs by itself, so you can leave the phone out of sight and work by ear:

- three rising notes when it is time for the next thing: a pour or a step begins
- a fast rattle when it is time to agitate, and three soft sinking notes when it is time to stop
- one beep a second when time is almost over: the last 10 seconds of a step and the last 3 of a pour
- three short notes and a long chord when the film is finished

Tap a film to see it in full: what to mix, every step and the total time. "Start" and "Test sounds" are at the bottom. Tap a step to change its time, agitation or chemistry (product, dilution and temperature). Swipe it left to delete it, or use "Delete step" after tapping it. The chemistry then shows on the film, while you pour that step in, and while it runs.

For film you push or pull, tap "Push / pull" at the top of the film and pick the number of stops, up to 9 each way. Set how long the developer takes. The film then shows a choice, such as Normal or Push 1, above its steps. It applies to the next run and does not change the normal time. To delete a push or pull, tap "Remove" beside it in the same sheet.

"Edit details" holds the film's name and a free note.

It installs to the home screen and works offline. Films and the current run are saved on the phone only.

## Run it

```sh
npm install
npm run dev
```

## Test and build

```sh
npm test
npm run lint
npm run format
npm run build
npm run preview
```

`npm run preview` serves the production build from `dist/`. Offline use only works in that build, because the service worker is not part of the dev server.

## Install it on a phone

Host `dist/` at the root of an HTTPS address. Phones refuse service workers, and so offline use, over plain HTTP. `localhost` is the only exception.

- iPhone: open the address in Safari, tap Share, then Add to Home Screen.
- Android: open the address in Chrome, open the menu, then tap Install app or Add to Home screen.

Open the installed app once while online so it can save itself for offline use. An update takes effect the next time the app starts after being fully closed, never during a run.

## How the timer and the sound work

- `src/ui` holds the components by size: atoms, molecules, organisms, templates and pages. They stand on [shadcn](https://ui.shadcn.com) and [UI SDK](https://ui-sdk.dev). Colours and type sizes are named for their job in `src/styles.css`, and `DESIGN.md` says when to use each.
- `src/domain/timeline.ts` lays out the steps and pours of a film, and `src/domain/agitation.ts` the agitating and resting inside a step. The sounds, the screens and the totals all come from these two.
- `src/domain/run.ts` works out the current place from the wall clock. Nothing counts down, so a phone call, a reload or a crash does not change the time.
- `src/audio/cues.ts` lists every sound of a run, and `src/audio/wav.ts` renders them into one track. The phone plays the sounds even when it slows the page down, because no timer in the page has to fire.
- `src/audio/player.ts` compares the track with the clock and corrects it during silence. If something else stops the sound, the timer carries on.
- While a run is playing, the phone may pause music from other apps.
