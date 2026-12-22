import { expect, it } from 'vitest';

import type { Profile, Step } from './profile';
import { addStops, developedAt, developingSteps, removeStops, setStopsTime, stopsLabel, stopsOf } from './pushPull';

const film: Profile = {
  id: 'f',
  name: 'HP5',
  gapSeconds: 20,
  steps: [
    {
      id: 'a',
      name: 'Developer',
      seconds: 60,
      agitation: null,
      pushPull: [
        { stops: -1, seconds: 50 },
        { stops: 2, seconds: 90 },
      ],
    },
    { id: 'b', name: 'Fixer', seconds: 30, agitation: null },
  ],
};

it('lists the choices in order, always with normal', () => {
  expect(stopsOf(film)).toEqual([-1, 0, 2]);
  expect(stopsOf({ steps: [] })).toEqual([0]);
  expect([-1, 0, 2].map(stopsLabel)).toEqual(['Pull 1', 'Normal', 'Push 2']);
});

it('changes only the steps that have a time for the choice, and names the run after it', () => {
  const pushed = developedAt(film, 2);
  expect(pushed.name).toBe('HP5, push 2');
  expect(pushed.steps.map(({ seconds }) => seconds)).toEqual([90, 30]);
  expect(developedAt(film, 0)).toBe(film);
  expect(film.steps[0].seconds).toBe(60);
});

const step = (name: string, seconds: number, pushPull?: Step['pushPull']): Step => ({
  id: name,
  name,
  seconds,
  agitation: null,
  pushPull,
});
const namesOf = (steps: Step[]) => steps.map(({ name }) => name);
const timesOf = (steps: Step[]) => steps.map(({ pushPull }) => pushPull);

it.each(['Developer', 'Development', 'First developer', 'dev'])('takes a push for the step named %s', (name) => {
  expect(namesOf(developingSteps([step('Pre-soak', 60), step(name, 450), step('Fixer', 300)]))).toEqual([name]);
});

it('takes only the first of two developers', () => {
  expect(namesOf(developingSteps([step('First developer', 180), step('Colour developer', 200)]))).toEqual([
    'First developer',
  ]);
});

it('takes the steps that already have times, whatever their names', () => {
  const steps = [
    step('Developer', 450),
    step('Bleach', 90, [{ stops: 1, seconds: 95 }]),
    step('Fixer', 300, [{ stops: -1, seconds: 280 }]),
  ];
  expect(namesOf(developingSteps(steps))).toEqual(['Bleach', 'Fixer']);
  // Saved films may hold an empty list.
  expect(namesOf(developingSteps([step('Fixer', 300, []), step('Developer', 450)]))).toEqual(['Developer']);
});

it('has no step for a push when none is named as a developer', () => {
  const steps = [step('Bleach', 90), step('Redevelop', 60), step('', 60)];
  expect(developingSteps(steps)).toEqual([]);
  expect(timesOf(addStops(steps, 1))).toEqual([undefined, undefined, undefined]);
});

it('adds a choice as a copy of the normal time, in order, and keeps the times that are there', () => {
  const pushed = addStops([step('Developer', 450), step('Fixer', 300)], 2);
  expect(timesOf(pushed)).toEqual([[{ stops: 2, seconds: 450 }], undefined]);

  const two = [
    step('First developer', 180, [{ stops: 1, seconds: 240 }]),
    step('Colour developer', 200, [{ stops: 2, seconds: 260 }]),
  ];
  expect(timesOf(addStops(two, 1))).toEqual([
    [{ stops: 1, seconds: 240 }],
    [
      { stops: 1, seconds: 200 },
      { stops: 2, seconds: 260 },
    ],
  ]);
});

it('sets the time of one step for one choice', () => {
  const steps = [
    step('First developer', 180, [
      { stops: -1, seconds: 150 },
      { stops: 2, seconds: 260 },
    ]),
    step('Colour developer', 200, [{ stops: 2, seconds: 230 }]),
  ];
  expect(timesOf(setStopsTime(steps, 'First developer', { stops: 2, seconds: 275 }))).toEqual([
    [
      { stops: -1, seconds: 150 },
      { stops: 2, seconds: 275 },
    ],
    [{ stops: 2, seconds: 230 }],
  ]);
});

it('removes a choice from every step, and leaves nothing behind on a step without others', () => {
  const steps = [
    step('First developer', 180, [
      { stops: 1, seconds: 240 },
      { stops: 2, seconds: 260 },
    ]),
    step('Colour developer', 200, [{ stops: 1, seconds: 220 }]),
    step('Fixer', 300),
  ];
  const left = removeStops(steps, 1);
  expect(timesOf(left)).toEqual([[{ stops: 2, seconds: 260 }], undefined, undefined]);
  expect(stopsOf({ steps: left })).toEqual([0, 2]);
});
