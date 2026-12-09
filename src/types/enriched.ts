import type { AbstimmungSchoenstesFenster } from './app';

export type EnrichedAbstimmungSchoenstesFenster = AbstimmungSchoenstesFenster & {
  fensterName: string;
};
