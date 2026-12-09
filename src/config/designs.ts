/**
 * designs — how each planned public page LOOKS, as data (public-page-design).
 *
 * Decided by the plan's design call from the owner's words and drawn by a renderer per shape
 * (`@/components/public/DesignedVote`, `@/components/public/DesignedEntry`); the page's workings are its generated hook
 * (`@/lib/journey/pages/<Page>`). A new look is new data here — no page code changes.
 */
export interface VoteDesign {
  /** a plain title block, or an invitation: a tinted band, the occasion first */
  head: 'plain' | 'invitation';
  /** a short line above the heading */
  eyebrow: string;
  /** the sentence under the heading ('' = the page's own description) */
  lead: string;
  /** fields of the link record shown in the head, in order */
  facts: string[];
  /** the sentence above the options */
  question: string;
  /** everybody's answers side by side · one large card per option · a dense list with a bar */
  options: 'matrix' | 'cards' | 'list';
  /** how the others show on an option */
  people: 'names' | 'count' | 'hidden';
  /** the visitor's name before the options or after them */
  names: 'first' | 'last';
  /** choice key → the page's own word for it */
  choiceLabels: Record<string, string>;
  send: string;
  thanks: string;
  another: string;
  /** the closed page: the result as the page, or the table with a note */
  closed: 'result' | 'table';
  closedTitle: string;
  closedNote: string;
}

/** slug → the design of a VOTING page. Empty when the plan has no such page. */
export const DESIGNS: Record<string, VoteDesign> = {};

/** How a page where a visitor makes ONE entry looks (shape `entry`). Decided by the plan's
 *  design call; what the page does not have (a fact, a field, a list, a code) is taken out. */
export interface EntryDesign {
  /** a plain title block, or an invitation: a tinted band, the occasion first */
  head: 'plain' | 'invitation';
  /** a short line above the heading */
  eyebrow: string;
  /** the sentence under the heading ('' = the page's own description) */
  lead: string;
  /** fields of the link record shown in the head, in order */
  facts: string[];
  /** the record the visitor answers about: its title large as the page's question · a card above the form */
  subject: 'statement' | 'card';
  /** the sentence above the form */
  question: string;
  /** every visitor field, in the page's order (the design orders, it never drops one) */
  fields: string[];
  /** field → the page's label / placeholder for it ('' or absent = the structure's label, none) */
  labels: Record<string, string>;
  placeholders: Record<string, string>;
  /** '' = the renderer's own words */
  send: string;
  thanks: string;
  another: string;
  /** the device code after sending: shown (the visitor finds the entry again) or not */
  code: 'show' | 'hide';
  /** the entries so far: the list · their number · nothing */
  entries: 'list' | 'count' | 'hidden';
  /** the form in steps (each with its heading and fields, every visitor field in exactly one); [] = one card */
  steps: Array<{ title: string; fields: string[] }>;
  /** a last step „Alles richtig?“ before the send */
  review: boolean;
}

/** slug → the design of an ENTRY page. Empty when the plan has no such page. */
export const ENTRY_DESIGNS: Record<string, EntryDesign> = {
  "fenster-anmelden": {
    "head": "invitation",
    "eyebrow": "Lebendiger Adventskalender",
    "lead": "Öffnen Sie an einem Abend im Dezember Ihr Fenster – wählen Sie Ihren Tag und erzählen Sie uns ein wenig davon.",
    "facts": [],
    "subject": "card",
    "question": "Welcher Tag soll Ihrer sein?",
    "fields": [
      "tag",
      "vorname",
      "nachname",
      "telefon",
      "email",
      "strasse",
      "hausnummer",
      "plz",
      "ort",
      "standort",
      "punsch",
      "barrierefrei",
      "erwartung"
    ],
    "labels": {
      "tag": "Ihr Tag im Dezember",
      "vorname": "Vorname",
      "nachname": "Nachname oder Name des Vereins/Geschäfts",
      "telefon": "Telefon für Rückfragen",
      "email": "E-Mail",
      "strasse": "Straße",
      "hausnummer": "Hausnummer",
      "plz": "Postleitzahl",
      "ort": "Ort",
      "standort": "Standort auf der Karte",
      "punsch": "Es gibt Punsch",
      "barrierefrei": "Der Ort ist barrierefrei",
      "erwartung": "Was erwartet die Besucher?"
    },
    "placeholders": {
      "vorname": "Maria",
      "nachname": "Müller",
      "telefon": "Nur für das Pfarrbüro sichtbar",
      "email": "Nur für das Pfarrbüro sichtbar",
      "strasse": "Kirchweg",
      "hausnummer": "12",
      "erwartung": "Ein Satz genügt, z. B. Lieder im Hof und Kinderpunsch"
    },
    "send": "Fenster anmelden",
    "thanks": "Vielen Dank! Das Pfarrbüro prüft Ihre Anmeldung und gibt sie frei.",
    "another": "Weiteres Fenster anmelden",
    "code": "hide",
    "entries": "list",
    "steps": [
      {
        "title": "Ihr Tag",
        "fields": [
          "tag"
        ]
      },
      {
        "title": "Wer und wo",
        "fields": [
          "vorname",
          "nachname",
          "strasse",
          "hausnummer",
          "plz",
          "ort",
          "standort"
        ]
      },
      {
        "title": "Kontakt",
        "fields": [
          "telefon",
          "email"
        ]
      },
      {
        "title": "Ihr Fenster",
        "fields": [
          "punsch",
          "barrierefrei",
          "erwartung"
        ]
      }
    ],
    "review": true
  },
  "adventskalender": {
    "head": "invitation",
    "eyebrow": "Jeden Abend um 18 Uhr",
    "lead": "Entdecken Sie die Fenster – und küren Sie nach Weihnachten Ihr schönstes. Jeder hat eine Stimme.",
    "facts": [],
    "subject": "card",
    "question": "Welches Fenster hat Ihnen am besten gefallen?",
    "fields": [
      "abstimmer_vorname",
      "abstimmer_nachname",
      "abstimmer_email"
    ],
    "labels": {
      "abstimmer_vorname": "Ihr Vorname",
      "abstimmer_nachname": "Ihr Nachname",
      "abstimmer_email": "Ihre E-Mail"
    },
    "placeholders": {
      "abstimmer_vorname": "Maria",
      "abstimmer_nachname": "Müller",
      "abstimmer_email": "Nur damit jeder einmal abstimmt"
    },
    "send": "Stimme abgeben",
    "thanks": "Danke für Ihre Stimme!",
    "another": "",
    "code": "hide",
    "entries": "hidden",
    "steps": [],
    "review": true
  }
};

/** How a page visitors only READ looks (shape `list`: a directory, a map, the dates). Decided by the plan's
 *  design call, held against the page's columns before the code (`page_hooks.list_design`). */
export interface ListDesign {
  head: 'plain' | 'invitation';
  eyebrow: string;
  lead: string;
  /** cards · a dense list · a map (only a page that lists a place) */
  view: 'cards' | 'list' | 'map';
  /** the field that names a record */
  title: string;
  /** further listed fields, in order */
  details: string[];
  /** listed choice fields a visitor narrows by */
  filters: string[];
  /** a search box over the listed text fields */
  search: boolean;
  /** the sentence when nothing is to show ('' = the renderer's own) */
  empty: string;
}

/** slug → the design of a LIST page. Empty when the plan has no such page. */
export const LIST_DESIGNS: Record<string, ListDesign> = {};

/**
 * A page's design as an ORDERED BLOCK LIST (S1c of the building-block design). Today every page has one
 * block — its shape's design from the maps above (the data); the list is derived from them. `custom` is the
 * reserved place for a section an agent writes behind a fixed contract — nothing draws it yet.
 */
export type DesignBlock =
  | { type: 'vote'; design: VoteDesign }
  | { type: 'entry'; design: EntryDesign }
  | { type: 'list'; design: ListDesign }
  | { type: 'display'; entity: string; design: DisplayDesign }
  | { type: 'custom'; component: string };

/** How a DISPLAY LIST looks (K1: a list the visitor reads next to the page's main part). */
export interface DisplayDesign {
  /** the block's heading (the list's name) */
  heading: string;
  /** a dense list · cards */
  view: 'list' | 'cards';
  /** the field that names a record */
  title: string;
  /** the further columns the plan names, in the plan's order */
  details: string[];
  /** the date field the records are ordered by (the door does not sort), null = the time they were made */
  sort: string | null;
  /** the sentence when nothing is to show ('' = the block's own) */
  empty: string;
  /** reference columns shown by NAME: column → the listed entity and its naming field (a list the page reads anyway) */
  refs?: Record<string, { entity: string; title: string }>;
  /** on a page opened for ONE record of its link: the list's reference to that record — only its rows are shown */
  per?: string;
  /** narrowed by the visitor's choice (`answer:` in the plan): the list's reference `via` must name the record chosen
   *  in the entry's field `on` (`label` its name) — before the choice the block waits and says so */
  by?: { via: string; on: string; label: string };
}

/** slug → the page's display lists, in the plan's order. Empty when no page has one. */
export const DISPLAYS: Record<string, Array<{ entity: string; design: DisplayDesign }>> = {};

/**
 * A designed page as an ORDERED SECTION LIST (A2a of the sections draft, `docs/public-pages/ABSCHNITTE-ENTWURF.md`):
 * the page's parts in drawing order — `DesignedPage` draws the page by it. The words stay in the maps above.
 */
export interface PageSection {
  type: 'custom' | 'overview' | 'subject' | 'pick' | 'fields' | 'children' | 'period' | 'preview' | 'vote' | 'entries' | 'records' | 'review';
  /** the entity the section reads */
  source?: string;
  /** records: directory | display · fields: main | parent */
  role?: string;
  /** fields in steps: what the step asks and its number (1-based) — the entry hook's steps are these */
  fields?: string[];
  step?: number;
  /** custom: the agent block's id, kind and place */
  id?: string;
  kind?: 'input' | 'display';
  place?: 'before' | 'after';
  /** custom display (A5, any page): the lists it shows — the page reads them through its door */
  uses?: string[];
}

/** slug → the page's sections, in drawing order. Empty when no page is designed. */
export const PAGE_SECTIONS: Record<string, PageSection[]> = {
  "fenster-anmelden": [
    {
      "type": "fields",
      "source": "fensteranmeldung",
      "role": "main",
      "fields": [
        "tag"
      ],
      "step": 1
    },
    {
      "type": "fields",
      "source": "fensteranmeldung",
      "role": "main",
      "fields": [
        "vorname",
        "nachname",
        "strasse",
        "hausnummer",
        "plz",
        "ort",
        "standort"
      ],
      "step": 2
    },
    {
      "type": "fields",
      "source": "fensteranmeldung",
      "role": "main",
      "fields": [
        "telefon",
        "email"
      ],
      "step": 3
    },
    {
      "type": "fields",
      "source": "fensteranmeldung",
      "role": "main",
      "fields": [
        "punsch",
        "barrierefrei",
        "erwartung"
      ],
      "step": 4
    },
    {
      "type": "custom",
      "id": "tageskalender",
      "kind": "input",
      "place": "before"
    },
    {
      "type": "entries",
      "source": "fensteranmeldung"
    },
    {
      "type": "review"
    }
  ],
  "adventskalender": [
    {
      "type": "custom",
      "id": "kalender_und_karte",
      "kind": "display",
      "place": "before"
    },
    {
      "type": "pick",
      "source": "fensteranmeldung"
    },
    {
      "type": "fields",
      "source": "abstimmung_schoenstes_fenster",
      "role": "main"
    }
  ]
};

/** slug → the page's blocks, in drawing order. */
const MAIN_BLOCKS: Record<string, DesignBlock[]> = {
  ...Object.fromEntries(Object.entries(DESIGNS).map(([slug, design]) => [slug, [{ type: 'vote' as const, design }]])),
  ...Object.fromEntries(Object.entries(ENTRY_DESIGNS).map(([slug, design]) => [slug, [{ type: 'entry' as const, design }]])),
  ...Object.fromEntries(Object.entries(LIST_DESIGNS).map(([slug, design]) => [slug, [{ type: 'list' as const, design }]])),
};
export const PAGE_BLOCKS: Record<string, DesignBlock[]> = Object.fromEntries(Object.entries(MAIN_BLOCKS).map(([slug, blocks]) => [
  slug, [...blocks, ...(DISPLAYS[slug] ?? []).map(d => ({ type: 'display' as const, entity: d.entity, design: d.design }))],
]));
