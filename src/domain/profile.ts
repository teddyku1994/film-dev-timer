import type { Agitation } from './agitation';

/** What to mix for a step, in the user's own words. Empty text means not noted. */
export interface Chemistry {
  product: string;
  dilution: string;
  temperature: string;
}

export interface Step {
  id: string;
  name: string;
  /** Whole seconds, within STEP_RANGE. */
  seconds: number;
  agitation: Agitation | null;
  /** Missing in films saved before chemistry could be noted. */
  chemistry?: Chemistry;
}

export interface Profile {
  id: string;
  name: string;
  /** Time to pour between two steps, in whole seconds within GAP_RANGE. */
  gapSeconds: number;
  steps: Step[];
  /** Missing in films saved before notes existed. */
  notes?: string;
}

export interface SecondsRange {
  min: number;
  max: number;
}

export const STEP_RANGE: SecondsRange = { min: 1, max: 7200 };
export const GAP_RANGE: SecondsRange = { min: 0, max: 600 };
export const DEFAULT_GAP_SECONDS = 20;

export const isWithin = ({ min, max }: SecondsRange, value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const filmLabel = (profile: Profile) => profile.name.trim() || 'Untitled film';

export const stepLabel = (profile: Profile, index: number) =>
  profile.steps[index].name.trim() || `Step ${index + 1}`;

export const NO_CHEMISTRY: Chemistry = { product: '', dilution: '', temperature: '' };

/** For example "ID-11, stock, 20°C", or empty when nothing is noted. */
export const chemistryLine = ({ chemistry }: Pick<Step, 'chemistry'>) =>
  chemistry
    ? [chemistry.product, chemistry.dilution, chemistry.temperature]
        .map((part) => part.trim())
        .filter(Boolean)
        .join(', ')
    : '';

export const stepCount = (steps: Step[]) => (steps.length === 1 ? '1 step' : `${steps.length} steps`);

export const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Reads typed digits from the right, as on a microwave: "730" is 7:30 and "90" is 90 seconds. */
export function secondsFromDigits(text: string): number {
  const digits = Number(text.replace(/\D/g, ''));
  return Math.floor(digits / 100) * 60 + (digits % 100);
}
