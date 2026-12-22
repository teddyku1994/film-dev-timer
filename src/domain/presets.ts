import type { Step } from './profile';

/** Common steps with a time to start from. The black and white process comes first, in order. */
export const PRESETS: Omit<Step, 'id'>[] = [
  { name: 'Pre-soak', seconds: 60 },
  { name: 'Developer', seconds: 450 },
  { name: 'Stop bath', seconds: 30 },
  { name: 'Fixer', seconds: 300 },
  { name: 'Wash', seconds: 600 },
  { name: 'Wetting agent', seconds: 60 },
  { name: 'Bleach', seconds: 390 },
  { name: 'Blix', seconds: 480 },
  { name: 'Hypo clear', seconds: 120 },
  { name: 'Stabilizer', seconds: 60 },
];

export const CUSTOM_STEP: Omit<Step, 'id'> = { name: '', seconds: 60 };
