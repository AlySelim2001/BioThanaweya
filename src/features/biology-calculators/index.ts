export * from './dna';
export * from './gcContent';
export * from './punnett';

import { dna } from './dna';
import { gcContent } from './gcContent';
import { punnett } from './punnett';

export { dna, gcContent, punnett };

export const biologyCalculators = {
  dna,
  gcContent,
  punnett,
};

export default biologyCalculators;
