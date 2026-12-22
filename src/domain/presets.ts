import { USUAL_AGITATION } from './agitation';
import { DEFAULT_GAP_SECONDS, type Profile, type Step } from './profile';

/** Common steps with a time to start from. The black and white process comes first, in order. */
export const PRESETS: Omit<Step, 'id'>[] = [
  { name: 'Pre-soak', seconds: 60, agitation: null },
  { name: 'Developer', seconds: 450, agitation: USUAL_AGITATION },
  { name: 'Stop bath', seconds: 30, agitation: null },
  { name: 'Fixer', seconds: 300, agitation: USUAL_AGITATION },
  { name: 'Wash', seconds: 600, agitation: null },
  { name: 'Wetting agent', seconds: 60, agitation: null },
  { name: 'Bleach', seconds: 390, agitation: USUAL_AGITATION },
  { name: 'Blix', seconds: 480, agitation: USUAL_AGITATION },
  { name: 'Hypo clear', seconds: 120, agitation: null },
  { name: 'Stabilizer', seconds: 60, agitation: null },
];

export const CUSTOM_STEP: Omit<Step, 'id'> = { name: '', seconds: 60, agitation: null };

export const EXAMPLE_ID = 'example';

export const exampleProfile: Profile = {
  id: EXAMPLE_ID,
  name: 'Ilford HP5 Plus (example)',
  gapSeconds: DEFAULT_GAP_SECONDS,
  steps: [
    {
      id: 'developer',
      name: 'Developer',
      seconds: 450,
      agitation: USUAL_AGITATION,
      chemistry: { product: 'ID-11', dilution: { chemical: 1, water: 0 }, temperature: 20 },
    },
    { id: 'stop-bath', name: 'Stop bath', seconds: 10, agitation: null },
    { id: 'fixer', name: 'Fixer', seconds: 300, agitation: USUAL_AGITATION },
    { id: 'wash', name: 'Wash', seconds: 600, agitation: null },
  ],
};
