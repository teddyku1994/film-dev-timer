import { beforeEach, expect, it } from 'vitest';

import type { Profile } from './domain/profile';
import { loadProfiles, loadRun, saveProfiles, saveRun } from './storage';

let data: Map<string, string>;
let store: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

beforeEach(() => {
  data = new Map();
  store = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
});

const film: Profile = {
  id: 'a',
  name: 'Tri-X',
  gapSeconds: 20,
  steps: [
    { id: 's', name: 'Developer', seconds: 60, agitation: { initialSeconds: 60, restSeconds: 25, agitateSeconds: 5 } },
  ],
};
const PROFILES = 'film-timer.profiles';
const RUN = 'film-timer.run';

it('offers the example on first launch and not after the user deletes every film', () => {
  expect(loadProfiles(store, 1).profiles.map((profile) => profile.name)).toEqual(['Ilford HP5 Plus (example)']);
  saveProfiles(store, []);
  expect(loadProfiles(store, 1)).toEqual({ profiles: [] });
});

it('restores what it saved', () => {
  const run = { profile: film, kind: 'running' as const, startedAt: 5 };
  saveProfiles(store, [film]);
  saveRun(store, run);
  expect(loadProfiles(store, 1)).toEqual({ profiles: [film] });
  expect(loadRun(store, 1)).toEqual({ run });
  saveRun(store, null);
  expect(loadRun(store, 1)).toEqual({ run: null });
});

it('restores chemistry and notes', () => {
  const noted: Profile = {
    ...film,
    notes: 'Pushed one stop',
    steps: [
      {
        ...film.steps[0],
        chemistry: { product: 'ID-11', dilution: { chemical: 1, water: 1.5 }, temperature: 20.5 },
        pushPull: [
          { stops: -9, seconds: 30 },
          { stops: 1, seconds: 90 },
          { stops: 5, seconds: 200 },
        ],
      },
    ],
    pourOutSeconds: 10,
  };
  const run = { profile: noted, kind: 'paused' as const, elapsed: 5 };
  saveProfiles(store, [noted]);
  saveRun(store, run);
  expect(loadProfiles(store, 1)).toEqual({ profiles: [noted] });
  expect(loadRun(store, 1)).toEqual({ run });
});

const DILUTED = { chemical: 1, water: 50 };

/** With text, as saved before these were numbers. */
const withChemistry = (dilution: unknown, temperature: unknown, notes?: string) => ({
  ...film,
  ...(notes && { notes }),
  steps: [{ ...film.steps[0], chemistry: { product: 'ID-11', dilution, temperature } }],
});

it.each([
  ['20°C', 20],
  ['20', 20],
  ['20,5 °c', 20.5],
  ['38℃', 38],
  ['', null],
])('reads the old temperature %j as %j, in films and in a run', (text, temperature) => {
  data.set(PROFILES, JSON.stringify([withChemistry('1+50', text)]));
  data.set(RUN, JSON.stringify({ profile: withChemistry('1+50', text), kind: 'running', startedAt: 5 }));
  expect(loadProfiles(store, 1)).toEqual({ profiles: [withChemistry(DILUTED, temperature)] });
  expect(loadRun(store, 1)).toEqual({
    run: { profile: withChemistry(DILUTED, temperature), kind: 'running', startedAt: 5 },
  });
});

it.each(['68°F', '68', 'room'])('keeps the old temperature %j in the notes instead of guessing', (text) => {
  data.set(PROFILES, JSON.stringify([withChemistry('1+50', text, 'Mine')]));
  expect(loadProfiles(store, 1)).toEqual({
    profiles: [withChemistry(DILUTED, null, `Mine\nDeveloper temperature: ${text}`)],
  });
});

it.each([
  ['1:50', DILUTED],
  ['1 + 50', DILUTED],
  ['Stock', { chemical: 1, water: 0 }],
  ['', { chemical: null, water: null }],
])('reads the old dilution %j', (text, dilution) => {
  data.set(PROFILES, JSON.stringify([withChemistry(text, '20')]));
  expect(loadProfiles(store, 1)).toEqual({ profiles: [withChemistry(dilution, 20)] });
});

it.each(['B', '1+1+98', '0:5'])('keeps the old dilution %j in the notes instead of guessing', (text) => {
  data.set(PROFILES, JSON.stringify([withChemistry(text, '20')]));
  expect(loadProfiles(store, 1)).toEqual({
    profiles: [withChemistry({ chemical: null, water: null }, 20, `Developer dilution: ${text}`)],
  });
});

it('keeps the readable films, backs up the raw data and says so once', () => {
  const raw = JSON.stringify([
    film,
    { ...film, steps: [{ ...film.steps[0], seconds: 0 }] },
    { ...film, gapSeconds: 601 },
    { ...film, notes: 5 },
    { ...film, pourOutSeconds: -1 },
    { ...film, steps: [{ ...film.steps[0], pushPull: [{ stops: 0, seconds: 60 }] }] },
    { ...film, steps: [{ ...film.steps[0], pushPull: [{ stops: 10, seconds: 60 }] }] },
    { ...film, steps: [{ ...film.steps[0], chemistry: { product: 'ID-11' } }] },
    { ...film, steps: [{ ...film.steps[0], agitation: { initialSeconds: 0, restSeconds: 25, agitateSeconds: 0 } }] },
    { ...film, steps: [{ ...film.steps[0], agitation: { initialSeconds: 60, restSeconds: 0, agitateSeconds: 5 } }] },
  ]);
  data.set(PROFILES, raw);
  expect(loadProfiles(store, 7)).toEqual({ profiles: [film], notice: 'films-unreadable' });
  expect(data.get(`${PROFILES}.unreadable.7`)).toBe(raw);
  expect(loadProfiles(store, 8)).toEqual({ profiles: [film] });
});

it('does not overwrite an earlier backup', () => {
  data.set(PROFILES, '{first');
  expect(loadProfiles(store, 1).notice).toBe('films-unreadable');
  data.set(PROFILES, '{second');
  expect(loadProfiles(store, 2).notice).toBe('films-unreadable');
  expect([data.get(`${PROFILES}.unreadable.1`), data.get(`${PROFILES}.unreadable.2`)]).toEqual(['{first', '{second']);
});

it.each([
  ['not JSON', '{'],
  ['a missing start time', JSON.stringify({ profile: film, kind: 'running' })],
  ['a negative time', JSON.stringify({ profile: film, kind: 'paused', elapsed: -1 })],
  ['an unknown state', JSON.stringify({ profile: film, kind: 'flying' })],
  ['a film without steps', JSON.stringify({ profile: { ...film, steps: [] }, kind: 'done' })],
])('backs up a run with %s', (_, raw) => {
  data.set(RUN, raw);
  expect(loadRun(store, 3)).toEqual({ run: null, notice: 'run-unreadable' });
  expect(data.get(`${RUN}.unreadable.3`)).toBe(raw);
  expect(data.has(RUN)).toBe(false);
});
