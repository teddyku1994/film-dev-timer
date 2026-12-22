import type { Agitation } from './agitation';
import type { PushPullTime } from './pushPull';

/** Parts of each, so 1 and 50 for 1+50. Stock is 1 and 0. Null means not noted. */
export interface Dilution {
  chemical: number | null;
  water: number | null;
}

/** What to mix for a step. Empty text and null mean not noted. */
export interface Chemistry {
  product: string;
  dilution: Dilution;
  /** In °C, within TEMPERATURE_RANGE, with at most one decimal. */
  temperature: number | null;
}

export interface Step {
  id: string;
  name: string;
  /** Whole seconds, within STEP_RANGE. */
  seconds: number;
  agitation: Agitation | null;
  /** Missing in films saved before chemistry could be noted. */
  chemistry?: Chemistry;
  /** Missing when the step takes the same time however the film was exposed. */
  pushPull?: PushPullTime[];
}

export interface Profile {
  id: string;
  name: string;
  /** Extra time to pour between two steps, in whole seconds within GAP_RANGE. 0 means none. */
  gapSeconds: number;
  /** How long before a step ends to start pouring it out, within POUR_OUT_RANGE. Missing or 0 means at its end. */
  pourOutSeconds?: number;
  steps: Step[];
  /** Missing in films saved before notes existed. */
  notes?: string;
}

export interface Range {
  min: number;
  max: number;
}

/** Whole seconds. */
export type SecondsRange = Range;

export const STEP_RANGE: SecondsRange = { min: 1, max: 7200 };
export const GAP_RANGE: SecondsRange = { min: 0, max: 600 };
export const DEFAULT_GAP_SECONDS = 20;
export const POUR_OUT_RANGE: SecondsRange = { min: 0, max: 120 };
export const DEFAULT_POUR_OUT_SECONDS = 10;
export const TEMPERATURE_RANGE: Range = { min: 0, max: 60 };
export const CHEMICAL_RANGE: Range = { min: 0.1, max: 999 };
export const WATER_RANGE: Range = { min: 0, max: 999 };

export const isWithin = ({ min, max }: SecondsRange, value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const filmLabel = (profile: Profile) => profile.name.trim() || 'Untitled film';

export const timesNote = (hasExample: boolean) =>
  `${hasExample ? 'The example times are for ID-11 stock at 20°C. ' : ''}Check every time against your chemistry's own instructions.`;

export const stepLabel = (profile: Profile, index: number) => profile.steps[index].name.trim() || `Step ${index + 1}`;

export const NO_CHEMISTRY: Chemistry = {
  product: '',
  dilution: { chemical: null, water: null },
  temperature: null,
};

/** For example "1+50" or "stock", or empty until both numbers are there. */
export function dilutionText({ chemical, water }: Dilution) {
  if (chemical === null || water === null) return '';
  return water === 0 ? 'stock' : `${chemical}+${water}`;
}

/** For example "ID-11, stock, 20°C", or empty when nothing is noted. */
export const chemistryLine = ({ chemistry }: Pick<Step, 'chemistry'>) =>
  chemistry
    ? [
        chemistry.product,
        dilutionText(chemistry.dilution),
        chemistry.temperature === null ? '' : `${chemistry.temperature}°C`,
      ]
        .map((part) => part.trim())
        .filter(Boolean)
        .join(', ')
    : '';

export const stepCount = (steps: Step[]) => (steps.length === 1 ? '1 step' : `${steps.length} steps`);

export const formatTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Reads typed digits from the right, as on a microwave: "730" is 7:30 and "90" is 90 seconds. */
export function secondsFromDigits(text: string): number {
  const digits = Number(text.replace(/\D/g, ''));
  return Math.floor(digits / 100) * 60 + (digits % 100);
}

/** Reads "20", "20.5" or "20,5". Anything else, or a number out of range, is undefined. */
export function numberFrom(text: string, { min, max }: Range): number | undefined {
  if (!/^\d+([.,]\d?)?$/.test(text.trim())) return undefined;
  const value = Number(text.trim().replace(',', '.'));
  return value >= min && value <= max ? value : undefined;
}
