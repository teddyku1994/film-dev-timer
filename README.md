# Film Timer

A phone timer for developing film. Each film has its own steps, and each step has its own time. You can leave the phone out of sight and work by ear:

- three rising notes when a step starts
- one beep a second for the last 10 seconds of a step, with double high beeps for the last 3
- a falling pair of notes, played twice, when the timer is waiting for your tap
- three short notes and a long chord when the film is finished

It installs to the home screen and works offline. Films and the current run are saved on the phone only.

## Run it

```sh
npm install
npm run dev
```

## Test and build

```sh
npm test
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

- `src/domain/run.ts` works out the current step from the wall clock. Nothing counts down, so a phone call, a reload or a crash does not change the time.
- `src/audio/cues.ts` lists the sounds for a group of steps, and `src/audio/wav.ts` renders them into one track. The phone plays the sounds even when it slows the page down, because no timer in the page has to fire.
- `src/audio/player.ts` compares the track with the clock and corrects it during silence. If something else stops the sound, the timer carries on.
- While a run is playing, the phone may pause music from other apps.
