/**
 * useFensterAnmeldenPage — the workings of the public page „fenster-anmelden“, generated from the plan.
 * (designed page hook — a view `src/pages/public/FensterAnmeldenView.tsx` draws what it returns; without one the
 *  generated page `designed/FensterAnmelden` draws it)
 *
 * Gastgeber tragen sich für einen Tag im Dezember ein. Die Seite zeigt, welche Tage schon vergeben sind (ohne Angaben zu Personen), und belegte Tage sind nicht mehr wählbar. Sonntage sind gesperrt. Jede Anmeldung bleibt bis zur Prüfung im Pfarrbüro offen.
 *
 * A surface draws what this returns and nothing else: it loads no config, makes no port,
 * reads no link and sends nothing itself.
 *
 *   const page = useFensterAnmeldenPage();
 *   switch (page.state) { case 'open': …; case 'sent': …; case 'empty': …; … }
 *
 * States: loading · unavailable (not published, or it could not be read — `retry`) ·
 * missing-link (opened without its record, or the record is gone) · empty (nothing to answer
 * right now) · open (the visitor makes the entry) · sent (just sent — `entry.another()`).
 */
import { useMemo } from 'react';
import type { JourneyRecord } from '@/lib/journey';
import { usePublicEntry, type PublicEntryView } from '@/lib/journey/usePublicEntry';
import type { EntityKey } from '@/lib/journey/rules';
import type { PublicPageBase } from '@/lib/journey/usePublicPage';
import { frameHeading, frameState, usePageFacts, usePageFrame, usePageLists, type PageList, type PageListDef } from '@/lib/journey/pageFrame';
import { ENTRIES } from '@/config/entries';

export const FensterAnmeldenSlug = 'fenster-anmelden';

export type FensterAnmeldenState = 'loading' | 'unavailable' | 'missing-link' | 'empty' | 'open' | 'sent';
export type FensterAnmeldenFactKey = never;

export interface FensterAnmeldenFact {
  key: FensterAnmeldenFactKey;
  /** the field's label in the structure */
  label: string;
  /** the value as text (dates and choices formatted); never empty — an empty field is no fact */
  text: string;
}

export interface FensterAnmeldenPage {
  state: FensterAnmeldenState;
  /** the link record's name, else the page's own title */
  heading: string;
  /** the page's sentence under the heading (the owner's words, Seitenverwaltung) */
  lead: string;
  /** what the page says about its link record, in the plan's order; only filled fields */
  facts: FensterAnmeldenFact[];
  fact(key: FensterAnmeldenFactKey): string;
  /** the link record, once read */
  record: JourneyRecord | null;
  /** the entry: the shown record, the visitor's input and send, what was sent, the entries so far */
  entry: PublicEntryView;
  /** the lists the page shows beside its main part, by entity — narrowed to the link record (and to the visitor's
   *  choice where the plan says so; `.waits` = the choice is not made yet) and ordered (draw them where they help the
   *  visitor; `text(r, key)` reads a field, a reference by its record's name) */
  lists: Record<string, PageList>;
  /** each input step's title, in the order of `entry`'s steps ('' = none; never „Schritt n“ when one is given) */
  stepTitles: string[];
  retry(): void;
  base: PublicPageBase;
}

const FACTS: Array<{ key: FensterAnmeldenFactKey; label: string }> = [];
const HEAD: EntityKey | null = null;
/** the lists the page shows beside its main part (the plan's display lists) */
const LISTS_READ: PageListDef[] = [];

/** the design's steps: the visitor fields each step asks — [] = one card (checked against the page before the code) */
const STEPS: string[][] = [["tag"], ["vorname", "nachname", "strasse", "hausnummer", "plz", "ort", "standort"], ["telefon", "email"], ["punsch", "barrierefrei", "erwartung"]];
/** each step's title as the design named it ('' = none) — draw it on the step's chip and its „Weiter“ */
const STEP_TITLES: string[] = ["Ihr Tag", "Wer und wo", "Kontakt", "Ihr Fenster"];
/** the design's last step „Alles richtig?“ before the send */
const REVIEW = true;

export function useFensterAnmeldenPage(): FensterAnmeldenPage {
  // the frame (base, door, link record, facts), then the page's one section with its send
  const frame = usePageFrame(FensterAnmeldenSlug, HEAD);
  const { base, record } = frame;
  const entry = usePublicEntry({ port: base.port, spec: ENTRIES[FensterAnmeldenSlug], linkedId: base.linkedId, draftKey: FensterAnmeldenSlug, steps: STEPS, review: REVIEW });
  const { facts, fact } = usePageFacts(record, FACTS);
  // the choice a list narrows by may be the record the entry is about (the chosen teacher) — not a form value
  // (V2 on 0.0.680: the teacher's times waited for „Lehrkraft“ while she was chosen)
  const shownRef = ENTRIES[FensterAnmeldenSlug].shownRef;
  const listValues = useMemo(() => (shownRef && entry.subject ? { ...entry.form.values, [shownRef]: entry.subject.id } : entry.form.values),
    [shownRef, entry.subject, entry.form.values]);
  const lists = usePageLists(base.port, base.linkedId, LISTS_READ, listValues);
  const state: FensterAnmeldenState = frameState(base, frame.head)
    ?? (entry.status === 'loading' ? 'loading'
      : entry.status === 'error' ? 'unavailable'
        : entry.status === 'done' ? 'sent'
          : entry.status === 'empty' ? 'empty' : 'open');
  return {
    state,
    heading: frameHeading(base, record, null),
    lead: base.description,
    facts,
    fact,
    record,
    entry,
    lists,
    stepTitles: STEP_TITLES,
    retry: () => { frame.reloadHead(); entry.reload(); },
    base,
  };
}
