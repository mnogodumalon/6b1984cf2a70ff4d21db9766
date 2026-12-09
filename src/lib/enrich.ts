import type { EnrichedAbstimmungSchoenstesFenster } from '@/types/enriched';
import type { AbstimmungSchoenstesFenster, Fensteranmeldung } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { displayPart } from '@/lib/journey/rules';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => displayPart(r.fields[f])).filter(Boolean).join(' ').trim();
}

interface AbstimmungSchoenstesFensterMaps {
  fensteranmeldungMap: Map<string, Fensteranmeldung>;
}

export function enrichAbstimmungSchoenstesFenster(
  abstimmungSchoenstesFenster: AbstimmungSchoenstesFenster[],
  maps: AbstimmungSchoenstesFensterMaps
): EnrichedAbstimmungSchoenstesFenster[] {
  return abstimmungSchoenstesFenster.map(r => ({
    ...r,
    fensterName: resolveDisplay(r.fields.fenster, maps.fensteranmeldungMap, 'vorname', 'nachname'),
  }));
}
