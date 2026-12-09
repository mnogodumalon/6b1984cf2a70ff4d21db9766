/**
 * pages — the plan's DESIGNED public pages as data: ONE spec per page (`orchestrator/pagespec.py`), generated
 * from plan + structure. Its parts are in the plural (sources with their role, creates, selections,
 * counters, previews, extras); `src/config/entries.ts` and `src/config/lists.ts` are VIEWS of it.
 */
import type { PageSpec } from '@/lib/journey/pageSpec';

/** slug → the page's spec. Empty when the plan has no designed page shape. */
export const PAGES: Record<string, PageSpec> = {
  "fenster-anmelden": {
    "slug": "fenster-anmelden",
    "shape": "entry",
    "frame": {
      "link": null
    },
    "sources": [
      {
        "role": "entries",
        "entity": "fensteranmeldung",
        "columns": [
          "tag"
        ],
        "by": "none",
        "ref": null
      }
    ],
    "creates": [
      {
        "role": "main",
        "entity": "fensteranmeldung",
        "fields": [
          {
            "key": "tag",
            "required": true,
            "taken": {
              "with": [],
              "statusField": "status",
              "free": [
                "abgelehnt"
              ]
            }
          },
          {
            "key": "vorname",
            "required": true
          },
          {
            "key": "nachname",
            "required": true
          },
          {
            "key": "telefon",
            "required": true
          },
          {
            "key": "email",
            "required": true
          },
          {
            "key": "strasse",
            "required": true
          },
          {
            "key": "hausnummer",
            "required": true
          },
          {
            "key": "plz",
            "required": true
          },
          {
            "key": "ort",
            "required": true
          },
          {
            "key": "standort",
            "required": false
          },
          {
            "key": "punsch",
            "required": false
          },
          {
            "key": "barrierefrei",
            "required": false
          },
          {
            "key": "erwartung",
            "required": true
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "linkRef": null,
        "shownRef": null,
        "customBlocks": [
          {
            "id": "tageskalender",
            "kind": "input",
            "binds": "fensteranmeldung.tag",
            "fields": [],
            "uses": [
              "fensteranmeldung"
            ],
            "place": "before"
          }
        ]
      }
    ],
    "selections": [],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {
      "fensteranmeldung": [
        "tag",
        "status"
      ]
    },
    "choices": []
  },
  "adventskalender": {
    "slug": "adventskalender",
    "shape": "entry",
    "frame": {
      "link": null
    },
    "sources": [
      {
        "role": "subject",
        "entity": "fensteranmeldung",
        "parentRef": null,
        "mode": "all",
        "conditions": [
          {
            "field": "status",
            "value": "freigegeben"
          }
        ],
        "maxRecords": null,
        "title": "strasse",
        "body": [
          "tag",
          "hausnummer",
          "plz",
          "ort",
          "erwartung"
        ],
        "scopedByDoor": false
      }
    ],
    "creates": [
      {
        "role": "main",
        "entity": "abstimmung_schoenstes_fenster",
        "fields": [
          {
            "key": "abstimmer_vorname",
            "required": true
          },
          {
            "key": "abstimmer_nachname",
            "required": true
          },
          {
            "key": "abstimmer_email",
            "required": true
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "linkRef": null,
        "shownRef": "fenster",
        "customBlocks": [
          {
            "id": "kalender_und_karte",
            "kind": "display",
            "binds": "",
            "fields": [],
            "uses": [
              "fensteranmeldung"
            ],
            "place": "before"
          }
        ]
      }
    ],
    "selections": [
      {
        "kind": "one",
        "field": "fenster",
        "source": "fensteranmeldung"
      }
    ],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {
      "fensteranmeldung": [
        "status"
      ]
    },
    "choices": []
  }
};
