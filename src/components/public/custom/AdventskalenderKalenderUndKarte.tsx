// block-brief: 225fff9b10e7
import { useMemo, useState } from 'react';
import type { DisplayBlockContract } from '@/lib/journey/usePublicEntry';
import { IconAccessible, IconCheck, IconClock, IconGlass, IconMapPin, IconX } from '@tabler/icons-react';

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const LAST_DOOR = 23;
const TIME_LABEL = '18 Uhr';

type Rec = { id: string; values: Record<string, string> };

function dayOf(r: Rec): number | null {
  const m = /(\d+)/.exec(r.values.tag ?? '');
  if (!m) return null;
  const d = parseInt(m[1], 10);
  return d >= 1 && d <= LAST_DOOR ? d : null;
}

function truthy(v: string | undefined): boolean {
  if (!v) return false;
  return /^(true|ja|yes|1|wahr|x)$/i.test(v.trim());
}

function isReleased(r: Rec): boolean {
  const s = r.values.status;
  if (s === undefined || s === '') return true;
  return /freigegeben/i.test(s);
}

function address(r: Rec): string {
  const v = r.values;
  const line1 = [v.strasse, v.hausnummer].filter(Boolean).join(' ');
  const line2 = [v.plz, v.ort].filter(Boolean).join(' ');
  return [line1, line2].filter(Boolean).join(', ');
}

function geo(r: Rec): { lat: number; lng: number } | null {
  const raw = r.values.standort;
  if (!raw) return null;
  let lat: number | undefined;
  let lng: number | undefined;
  try {
    const o = JSON.parse(raw);
    if (o && typeof o === 'object') {
      lat = Number(o.lat);
      lng = Number(o.long ?? o.lng ?? o.lon);
    }
  } catch {
    const nums = raw.match(/-?\d+(?:[.,]\d+)?/g);
    if (nums && nums.length >= 2) {
      lat = parseFloat(nums[0].replace(',', '.'));
      lng = parseFloat(nums[1].replace(',', '.'));
    }
  }
  if (lat === undefined || lng === undefined || !isFinite(lat) || !isFinite(lng)) return null;
  return { lat, lng };
}

export default function AdventskalenderKalenderUndKarte(props: DisplayBlockContract) {
  const { id, lists } = props;
  const [selected, setSelected] = useState<string | null>(null);

  const records = useMemo(
    () => Object.values(lists).flat().filter(isReleased),
    [lists],
  );

  const byDay = useMemo(() => {
    const m = new Map<number, Rec[]>();
    for (const r of records) {
      const d = dayOf(r);
      if (d === null) continue;
      m.set(d, [...(m.get(d) ?? []), r]);
    }
    return m;
  }, [records]);

  const undated = records.filter((r) => dayOf(r) === null);
  const located = records.map((r) => ({ r, g: geo(r) })).filter((x) => x.g !== null) as Array<{
    r: Rec;
    g: { lat: number; lng: number };
  }>;

  const year = new Date().getFullYear();
  const offset = (new Date(year, 11, 1).getDay() + 6) % 7;
  const cells: Array<number | null> = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= LAST_DOOR; d++) cells.push(d);

  // map projection into a 0..100 box with padding
  const bounds = useMemo(() => {
    if (located.length === 0) return null;
    const lats = located.map((x) => x.g.lat);
    const lngs = located.map((x) => x.g.lng);
    return {
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
      minLng: Math.min(...lngs),
      maxLng: Math.max(...lngs),
    };
  }, [located]);

  const pos = (g: { lat: number; lng: number }) => {
    if (!bounds) return { x: 50, y: 50 };
    const spanLng = bounds.maxLng - bounds.minLng;
    const spanLat = bounds.maxLat - bounds.minLat;
    const x = spanLng === 0 ? 50 : 10 + ((g.lng - bounds.minLng) / spanLng) * 80;
    const y = spanLat === 0 ? 50 : 90 - ((g.lat - bounds.minLat) / spanLat) * 80;
    return { x, y };
  };

  const sel = records.find((r) => r.id === selected) ?? null;
  const selDay = sel ? dayOf(sel) : null;

  const toggle = (rid: string) => setSelected((cur) => (cur === rid ? null : rid));

  const doorBase =
    'relative flex min-h-[44px] min-w-[44px] w-full flex-col items-center justify-center rounded-md border text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary';

  return (
    <section id={id} className="space-y-6">
      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Kalender</h2>
        <div className="overflow-x-auto">
          <div className="min-w-[330px]">
            <div className="grid grid-cols-7 gap-1.5 pb-1.5 text-center text-xs text-muted-foreground">
              {WEEKDAYS.map((w) => (
                <div key={w}>{w}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {cells.map((d, i) => {
                if (d === null) return <div key={`e${i}`} aria-hidden="true" />;
                const recs = byDay.get(d) ?? [];
                if (recs.length === 0) {
                  return (
                    <div
                      key={d}
                      className={`${doorBase} border-dashed border-border bg-background text-muted-foreground`}
                      aria-label={`${d}. Dezember: noch frei`}
                    >
                      <span>{d}</span>
                    </div>
                  );
                }
                return (
                  <div key={d} className="flex flex-col gap-1.5">
                    {recs.map((r) => {
                      const on = selected === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          data-block-value={JSON.stringify(r.id)}
                          aria-pressed={on}
                          aria-label={`${d}. Dezember: Fenster ansehen`}
                          onClick={() => toggle(r.id)}
                          className={`${doorBase} border-solid font-semibold ${
                            on
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-primary bg-muted text-foreground'
                          }`}
                        >
                          <span>{d}</span>
                          <IconCheck size={12} aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Gefüllte Türchen mit Haken sind vergeben, gestrichelte sind noch frei.
        </p>

        {sel && (
          <div className="rounded-lg border border-border bg-muted p-4" aria-live="polite">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-semibold">{selDay ? `${selDay}. Dezember` : 'Fenster'}</h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Schließen"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-border"
              >
                <IconX size={16} aria-hidden="true" />
              </button>
            </div>
            <Details r={sel} />
          </div>
        )}
      </div>

      {undated.length > 0 && (
        <ul className="space-y-2">
          {undated.map((r) => (
            <li key={r.id} data-block-value={JSON.stringify(r.id)} className="rounded-md border border-border p-3">
              <Details r={r} />
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Karte</h2>
        {located.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
            Für die freigegebenen Fenster liegen noch keine Standorte vor.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <div
              className="relative h-80 min-w-[330px] rounded-lg border border-border bg-muted"
              role="group"
              aria-label="Karte der freigegebenen Fenster"
            >
              {located.map(({ r, g }) => {
                const p = pos(g);
                const d = dayOf(r);
                const on = selected === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    aria-pressed={on}
                    aria-label={`Fenster${d ? ` am ${d}. Dezember` : ''} auf der Karte`}
                    onClick={() => toggle(r.id)}
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    className={`absolute flex min-h-[44px] min-w-[44px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border text-xs font-semibold ${
                      on
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-primary bg-background text-foreground'
                    }`}
                  >
                    <IconMapPin size={14} aria-hidden="true" />
                    <span>{d ?? ''}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {sel && located.some((x) => x.r.id === sel.id) && (
          <p className="text-sm text-muted-foreground">
            Ausgewählt: {selDay ? `${selDay}. Dezember` : 'Fenster'}
            {address(sel) ? ` – ${address(sel)}` : ''}
          </p>
        )}
      </div>
    </section>
  );
}

function Details({ r }: { r: Rec }) {
  const addr = address(r);
  const punsch = truthy(r.values.punsch);
  const barrierefrei = truthy(r.values.barrierefrei);
  return (
    <ul className="mt-2 space-y-1.5 text-sm">
      {addr && (
        <li className="flex items-center gap-2">
          <IconMapPin size={16} aria-hidden="true" />
          <span>{addr}</span>
        </li>
      )}
      <li className="flex items-center gap-2">
        <IconClock size={16} aria-hidden="true" />
        <span>{TIME_LABEL}</span>
      </li>
      <li className="flex items-center gap-2">
        <IconGlass size={16} aria-hidden="true" />
        <span>{punsch ? 'Mit Punsch' : 'Ohne Punsch'}</span>
      </li>
      <li className="flex items-center gap-2">
        <IconAccessible size={16} aria-hidden="true" />
        <span>{barrierefrei ? 'Barrierefrei' : 'Nicht barrierefrei'}</span>
      </li>
    </ul>
  );
}
