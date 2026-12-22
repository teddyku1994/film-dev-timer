export interface Step {
  id: string;
  name: string;
  /** Whole seconds, 1 to MAX_STEP_SECONDS. */
  seconds: number;
  /** 'tap' makes the run wait for the user before this step. The first step always waits. */
  start: 'auto' | 'tap';
}

export interface Profile {
  id: string;
  name: string;
  steps: Step[];
}

export const MAX_STEP_SECONDS = 7200;

export const isStepSeconds = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= MAX_STEP_SECONDS;

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const totalSeconds = (steps: Pick<Step, 'seconds'>[]) =>
  steps.reduce((sum, step) => sum + step.seconds, 0);

export const filmLabel = (profile: Profile) => profile.name.trim() || 'Untitled film';

export const stepLabel = (profile: Profile, index: number) =>
  profile.steps[index].name.trim() || `Step ${index + 1}`;

export const stepCount = (steps: Step[]) => (steps.length === 1 ? '1 step' : `${steps.length} steps`);

export const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Reads typed digits from the right, as on a microwave: "730" is 7:30 and "90" is 90 seconds. */
export function secondsFromDigits(text: string): number {
  const digits = Number(text.replace(/\D/g, ''));
  return Math.floor(digits / 100) * 60 + (digits % 100);
}

export const EXAMPLE_ID = 'example';

export const exampleProfile: Profile = {
  id: EXAMPLE_ID,
  name: 'Ilford HP5 Plus (example)',
  steps: [
    { id: 'developer', name: 'Developer', seconds: 450, start: 'tap' },
    { id: 'stop-bath', name: 'Stop bath', seconds: 10, start: 'auto' },
    { id: 'fixer', name: 'Fixer', seconds: 300, start: 'auto' },
    { id: 'wash', name: 'Wash', seconds: 600, start: 'auto' },
  ],
};
