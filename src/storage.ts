import { agitationRanges, type Agitation } from './domain/agitation';
import { exampleProfile } from './domain/presets';
import {
  CHEMICAL_RANGE,
  GAP_RANGE,
  isWithin,
  NO_CHEMISTRY,
  numberFrom,
  POUR_OUT_RANGE,
  STEP_RANGE,
  TEMPERATURE_RANGE,
  WATER_RANGE,
  type Chemistry,
  type Dilution,
  type Profile,
  type Range,
  type Step,
} from './domain/profile';
import { MAX_STOPS, type PushPullTime } from './domain/pushPull';
import type { Run } from './domain/run';

const PROFILES_KEY = 'film-timer.profiles';
const RUN_KEY = 'film-timer.run';

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export type Notice = 'films-unreadable' | 'run-unreadable' | 'not-saving';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

function isAgitation(value: unknown): value is Agitation {
  if (!isRecord(value)) return false;
  const ranges = Object.entries(agitationRanges(value as unknown as Agitation));
  return ranges.every(([key, range]) => isWithin(range, value[key]));
}

const isNumberOrNull = ({ min, max }: Range, value: unknown) =>
  value === null || (typeof value === 'number' && value >= min && value <= max);

const isChemistry = (value: unknown): value is Chemistry =>
  isRecord(value) &&
  typeof value.product === 'string' &&
  isRecord(value.dilution) &&
  isNumberOrNull(CHEMICAL_RANGE, value.dilution.chemical) &&
  isNumberOrNull(WATER_RANGE, value.dilution.water) &&
  isNumberOrNull(TEMPERATURE_RANGE, value.temperature);

const isPushPullTime = (value: unknown): value is PushPullTime =>
  isRecord(value) &&
  value.stops !== 0 &&
  isWithin({ min: -MAX_STOPS, max: MAX_STOPS }, value.stops) &&
  isWithin(STEP_RANGE, value.seconds);

const isStep = (value: unknown): value is Step =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  isWithin(STEP_RANGE, value.seconds) &&
  (value.agitation === null || isAgitation(value.agitation)) &&
  (value.chemistry === undefined || isChemistry(value.chemistry)) &&
  (value.pushPull === undefined || (Array.isArray(value.pushPull) && value.pushPull.every(isPushPullTime)));

const isProfile = (value: unknown): value is Profile =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  isWithin(GAP_RANGE, value.gapSeconds) &&
  (value.pourOutSeconds === undefined || isWithin(POUR_OUT_RANGE, value.pourOutSeconds)) &&
  Array.isArray(value.steps) &&
  value.steps.every(isStep) &&
  (value.notes === undefined || typeof value.notes === 'string');

function isRun(value: unknown): value is Run {
  if (!isRecord(value) || !isProfile(value.profile) || value.profile.steps.length === 0) return false;
  switch (value.kind) {
    case 'done':
      return true;
    case 'running':
      return Number.isFinite(value.startedAt);
    case 'paused':
      return typeof value.elapsed === 'number' && value.elapsed >= 0;
    default:
      return false;
  }
}

/** Reads "1+50", "1:50" and "stock" as they were typed before a dilution was two numbers. */
function dilutionFrom(text: string): Dilution | undefined {
  if (/^stock$/i.test(text)) return { chemical: 1, water: 0 };
  const parts = text.split(/[+:]/);
  if (parts.length !== 2) return undefined;
  const chemical = numberFrom(parts[0], CHEMICAL_RANGE);
  const water = numberFrom(parts[1], WATER_RANGE);
  return chemical === undefined || water === undefined ? undefined : { chemical, water };
}

/**
 * Dilutions and temperatures used to be free text. Plain ones become numbers. Any other wording, such
 * as "68°F", moves to the film's notes, because guessing could spoil a film.
 */
function withNumericChemistry(film: unknown): unknown {
  if (!isRecord(film) || !Array.isArray(film.steps)) return film;
  const unread: string[] = [];
  const steps = film.steps.map((step: unknown) => {
    if (!isRecord(step) || !isRecord(step.chemistry)) return step;
    const chemistry = { ...step.chemistry };
    const convert = <T>(key: 'dilution' | 'temperature', read: (text: string) => T | undefined, empty: T) => {
      const old = chemistry[key];
      if (typeof old !== 'string') return;
      const text = old.trim();
      const value = read(text);
      if (text && value === undefined) unread.push(`${step.name || 'Step'} ${key}: ${text}`);
      chemistry[key] = value ?? empty;
    };
    convert('dilution', dilutionFrom, NO_CHEMISTRY.dilution);
    convert<number | null>(
      'temperature',
      (text) => numberFrom(text.replace(/\s*(°\s*C?|℃|C)$/i, ''), TEMPERATURE_RANGE),
      null,
    );
    return { ...step, chemistry };
  });
  if (unread.length === 0) return { ...film, steps };
  return { ...film, steps, notes: [film.notes, ...unread].filter(Boolean).join('\n') };
}

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/** localStorage throws when it is full or when the browser blocks it. */
export function phoneStore(onFailure: () => void): Store {
  const attempt = <T>(action: () => T, fallback: T): T => {
    try {
      return action();
    } catch {
      onFailure();
      return fallback;
    }
  };
  return {
    getItem: (key) => attempt(() => localStorage.getItem(key), null),
    setItem: (key, value) => attempt(() => localStorage.setItem(key, value), undefined),
    removeItem: (key) => attempt(() => localStorage.removeItem(key), undefined),
  };
}

/** Removes the original first, so the copy fits even when storage is full. */
function backUp(store: Store, key: string, raw: string, now: number) {
  store.removeItem(key);
  store.setItem(`${key}.unreadable.${now}`, raw);
}

export function loadProfiles(store: Store, now: number): { profiles: Profile[]; notice?: Notice } {
  const raw = store.getItem(PROFILES_KEY);
  if (raw === null) return { profiles: [exampleProfile] };
  const saved = parseJson(raw);
  const profiles = Array.isArray(saved) ? saved.map(withNumericChemistry).filter(isProfile) : [];
  if (Array.isArray(saved) && profiles.length === saved.length) return { profiles };
  backUp(store, PROFILES_KEY, raw, now);
  saveProfiles(store, profiles);
  return { profiles, notice: 'films-unreadable' };
}

export function loadRun(store: Store, now: number): { run: Run | null; notice?: Notice } {
  const raw = store.getItem(RUN_KEY);
  if (raw === null) return { run: null };
  const saved = parseJson(raw);
  const run = isRecord(saved) ? { ...saved, profile: withNumericChemistry(saved.profile) } : saved;
  if (isRun(run)) return { run };
  backUp(store, RUN_KEY, raw, now);
  return { run: null, notice: 'run-unreadable' };
}

export const saveProfiles = (store: Store, profiles: Profile[]) =>
  store.setItem(PROFILES_KEY, JSON.stringify(profiles));

export const saveRun = (store: Store, run: Run | null) =>
  run ? store.setItem(RUN_KEY, JSON.stringify(run)) : store.removeItem(RUN_KEY);
