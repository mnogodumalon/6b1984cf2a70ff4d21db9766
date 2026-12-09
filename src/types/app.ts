import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Fensteranmeldung {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    tag?: LookupValue;
    vorname?: string;
    nachname?: string;
    telefon?: string;
    email?: string;
    strasse?: string;
    hausnummer?: string;
    plz?: string;
    ort?: string;
    standort?: GeoLocation; // { lat, long, info }
    punsch?: boolean;
    barrierefrei?: boolean;
    erwartung?: string;
    status?: LookupValue;
  };
}

export interface AbstimmungSchoenstesFenster {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    fenster?: RecordUrl; // applookup -> URL zu 'Fensteranmeldung' Record
    abstimmer_vorname?: string;
    abstimmer_nachname?: string;
    abstimmer_email?: string;
  };
}

export const APP_IDS = {
  FENSTERANMELDUNG: '6b1984b97edc9ddc417ea234',
  ABSTIMMUNG_SCHOENSTES_FENSTER: '6b1984be494ebe9124b2e8d3',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'fensteranmeldung': {
    tag: [{ key: "tag_01", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_01") ?? "1. Dezember"; } }, { key: "tag_02", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_02") ?? "2. Dezember"; } }, { key: "tag_03", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_03") ?? "3. Dezember"; } }, { key: "tag_04", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_04") ?? "4. Dezember"; } }, { key: "tag_05", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_05") ?? "5. Dezember"; } }, { key: "tag_06", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_06") ?? "6. Dezember"; } }, { key: "tag_07", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_07") ?? "7. Dezember"; } }, { key: "tag_08", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_08") ?? "8. Dezember"; } }, { key: "tag_09", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_09") ?? "9. Dezember"; } }, { key: "tag_10", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_10") ?? "10. Dezember"; } }, { key: "tag_11", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_11") ?? "11. Dezember"; } }, { key: "tag_12", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_12") ?? "12. Dezember"; } }, { key: "tag_13", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_13") ?? "13. Dezember"; } }, { key: "tag_14", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_14") ?? "14. Dezember"; } }, { key: "tag_15", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_15") ?? "15. Dezember"; } }, { key: "tag_16", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_16") ?? "16. Dezember"; } }, { key: "tag_17", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_17") ?? "17. Dezember"; } }, { key: "tag_18", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_18") ?? "18. Dezember"; } }, { key: "tag_19", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_19") ?? "19. Dezember"; } }, { key: "tag_20", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_20") ?? "20. Dezember"; } }, { key: "tag_21", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_21") ?? "21. Dezember"; } }, { key: "tag_22", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_22") ?? "22. Dezember"; } }, { key: "tag_23", get label() { return lookupLabel('fensteranmeldung', 'tag', "tag_23") ?? "23. Dezember"; } }],
    status: [{ key: "offen", get label() { return lookupLabel('fensteranmeldung', 'status', "offen") ?? "Offen"; } }, { key: "freigegeben", get label() { return lookupLabel('fensteranmeldung', 'status', "freigegeben") ?? "Freigegeben"; } }, { key: "abgelehnt", get label() { return lookupLabel('fensteranmeldung', 'status', "abgelehnt") ?? "Abgelehnt"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'fensteranmeldung': {
    'tag': 'lookup/select',
    'vorname': 'string/text',
    'nachname': 'string/text',
    'telefon': 'string/tel',
    'email': 'string/email',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'plz': 'string/text',
    'ort': 'string/text',
    'standort': 'geo',
    'punsch': 'bool',
    'barrierefrei': 'bool',
    'erwartung': 'string/textarea',
    'status': 'lookup/radio',
  },
  'abstimmung_schoenstes_fenster': {
    'fenster': 'applookup/select',
    'abstimmer_vorname': 'string/text',
    'abstimmer_nachname': 'string/text',
    'abstimmer_email': 'string/email',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateFensteranmeldung = StripLookup<Fensteranmeldung['fields']>;
export type CreateAbstimmungSchoenstesFenster = StripLookup<AbstimmungSchoenstesFenster['fields']>;