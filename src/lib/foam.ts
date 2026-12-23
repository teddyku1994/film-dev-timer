import type { Step } from '@/domain/profile';

/** Wetting agents and stabilizers, by what they are and by brand, without spaces and hyphens. */
const FOAMING = /wettingagent|photoflo|ilfotol|adoflo|mirasol|agepon|fotonal|driwel|stabili[sz]er/;

/** Whether the bath of this step holds a wetting agent, going by its name or its product. */
export const isFoaming = ({ name, chemistry }: Pick<Step, 'name' | 'chemistry'>) =>
  [name, chemistry?.product ?? ''].some((text) => FOAMING.test(text.toLowerCase().replace(/[^a-z0-9]/g, '')));
