import { agitationRanges, type Agitation } from './domain/agitation';
import { exampleProfile } from './domain/presets';
import { GAP_RANGE, isWithin, STEP_RANGE, type Chemistry, type Profile, type Step } from './domain/profile';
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

const isChemistry = (value: unknown): value is Chemistry =>
  isRecord(value) &&
  typeof value.product === 'string' &&
  typeof value.dilution === 'string' &&
  typeof value.temperature === 'string';

const isStep = (value: unknown): value is Step =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  isWithin(STEP_RANGE, value.seconds) &&
  (value.agitation === null || isAgitation(value.agitation)) &&
  (value.chemistry === undefined || isChemistry(value.chemistry));

const isProfile = (value: unknown): value is Profile =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  isWithin(GAP_RANGE, value.gapSeconds) &&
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
  const profiles = Array.isArray(saved) ? saved.filter(isProfile) : [];
  if (Array.isArray(saved) && profiles.length === saved.length) return { profiles };
  backUp(store, PROFILES_KEY, raw, now);
  saveProfiles(store, profiles);
  return { profiles, notice: 'films-unreadable' };
}

export function loadRun(store: Store, now: number): { run: Run | null; notice?: Notice } {
  const raw = store.getItem(RUN_KEY);
  if (raw === null) return { run: null };
  const run = parseJson(raw);
  if (isRun(run)) return { run };
  backUp(store, RUN_KEY, raw, now);
  return { run: null, notice: 'run-unreadable' };
}

export const saveProfiles = (store: Store, profiles: Profile[]) =>
  store.setItem(PROFILES_KEY, JSON.stringify(profiles));

export const saveRun = (store: Store, run: Run | null) =>
  run ? store.setItem(RUN_KEY, JSON.stringify(run)) : store.removeItem(RUN_KEY);
