import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { IconAlertTriangle, IconCalendarPlus, IconChecklist, IconGift } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor, countOf } from '@/config/plan';
import type { Fensteranmeldung } from '@/types/app';
import { lookupKey } from '@/lib/formatters';
import { dateFnsLocale, tx, appLabel } from '@/i18n';
import { useClock, gruss, namen } from '@/lib/polish';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { CalendarWidget, useCalendar, type CalendarEvent } from '@/components/widgets/CalendarWidget';
import { ChartWidget, type ChartRow } from '@/components/widgets/ChartWidget';
import type { EnrichedAbstimmungSchoenstesFenster } from '@/types/enriched';

const LAST_DAY = 23;

function dayNumber(r: Fensteranmeldung): number {
  const n = parseInt((lookupKey(r.fields.tag) ?? '').replace('tag_', ''), 10);
  return Number.isFinite(n) ? n : 0;
}

function fullName(r: Fensteranmeldung): string {
  return `${r.fields.vorname ?? ''} ${r.fields.nachname ?? ''}`.trim();
}

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { fensteranmeldung } = data;
  const clock = useClock();
  const year = clock.getFullYear();
  const [filter, setFilter] = useState<'all' | 'offen'>('all');
  const cal = useCalendar({ initialDate: new Date(year, 11, 1), initialView: 'month' });

  // Approving / rejecting belongs to the flow „Anmeldung prüfen“ (it records who and when).
  const decide = (r: Fensteranmeldung, to: 'freigegeben' | 'abgelehnt') =>
    flowActionFor('fensteranmeldung', 'status', r.record_id, to);

  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type !== 'fensteranmeldung') return undefined;
      if (lookupKey(top.record.fields.status) === 'freigegeben' || lookupKey(top.record.fields.status) === 'abgelehnt') return undefined;
      const go = decide(top.record, 'freigegeben');
      return go ? { label: tx('Freigeben'), onClick: go } : undefined;
    },
  });
  const enrichedVotes: EnrichedAbstimmungSchoenstesFenster[] = crud.enriched.abstimmungSchoenstesFenster;

  const model = useMemo(() => {
    const active = fensteranmeldung.filter(r => lookupKey(r.fields.status) !== 'abgelehnt' && dayNumber(r) > 0);
    const byDay = new Map<number, Fensteranmeldung[]>();
    for (const r of active) byDay.set(dayNumber(r), [...(byDay.get(dayNumber(r)) ?? []), r]);
    const isSunday = (n: number) => new Date(year, 11, n).getDay() === 0;
    const conflicts: { record: Fensteranmeldung; reason: 'sonntag' | 'doppelt' }[] = [];
    for (const [n, list] of byDay) {
      const sorted = [...list].sort((a, b) =>
        (lookupKey(a.fields.status) === 'freigegeben' ? 0 : 1) - (lookupKey(b.fields.status) === 'freigegeben' ? 0 : 1)
        || a.createdat.localeCompare(b.createdat));
      if (isSunday(n)) sorted.forEach(record => conflicts.push({ record, reason: 'sonntag' }));
      else sorted.slice(1).forEach(record => conflicts.push({ record, reason: 'doppelt' }));
    }
    const conflictIds = new Set(conflicts.map(c => c.record.record_id));
    const offen = active.filter(r => lookupKey(r.fields.status) !== 'freigegeben');
    const freigegeben = active.filter(r => lookupKey(r.fields.status) === 'freigegeben');
    const freeDays: number[] = [];
    let bookable = 0;
    for (let n = 1; n <= LAST_DAY; n++) {
      if (isSunday(n)) continue;
      bookable++;
      if (!byDay.has(n)) freeDays.push(n);
    }
    return { active, byDay, isSunday, conflicts, conflictIds, offen, freigegeben, freeDays, bookable };
  }, [fensteranmeldung, year]);

  const events = useMemo<CalendarEvent[]>(() =>
    model.active
      .filter(r => filter === 'all' || model.offen.includes(r))
      .map(r => {
        const isOffen = lookupKey(r.fields.status) !== 'freigegeben';
        return {
          id: `fenster:${r.record_id}`,
          start: format(new Date(year, 11, dayNumber(r)), 'yyyy-MM-dd'),
          allDay: true,
          title: fullName(r),
          subtitle: r.fields.status?.label ?? tx('Offen'),
          tone: model.conflictIds.has(r.record_id) ? 'destructive' as const : isOffen ? 'warning' as const : 'success' as const,
        };
      }),
  [model, filter, year]);

  const openByEvent = (ev: CalendarEvent) => {
    const rec = fensteranmeldung.find(r => r.record_id === ev.id.split(':')[1]);
    if (rec) crud.fensteranmeldung.openDetail(rec);
  };

  const dayLabel = (n: number) => format(new Date(year, 11, n), 'd. MMMM', { locale: dateFnsLocale() });
  const freeText = model.freeDays.slice(0, 3).map(n => `${n}.`).join(', ');

  const context = fensteranmeldung.length === 0
    ? tx`${gruss(clock)} Noch hat sich niemand eingetragen — erfasse die erste Anmeldung oder teile den Anmelde-Link.`
    : model.offen.length > 0
      ? model.freeDays.length > 0
        ? tx`${gruss(clock)} ${namen(model.offen.map(fullName))} warten auf deine Freigabe — frei sind noch der ${freeText} Dezember.`
        : tx`${gruss(clock)} ${namen(model.offen.map(fullName))} warten auf deine Freigabe.`
      : model.freeDays.length > 0
        ? tx`${gruss(clock)} Alle Anmeldungen sind geprüft — frei sind noch der ${freeText} Dezember.`
        : tx`${gruss(clock)} Alle Tage bis zum 23. Dezember sind vergeben.`;

  const first = model.conflicts[0];
  const firstGo = first ? decide(first.record, 'abgelehnt') : null;

  const heroCta = fensteranmeldung.length === 0;

  const voteRows = useMemo<ChartRow<EnrichedAbstimmungSchoenstesFenster>[]>(
    () => enrichedVotes.map(v => ({ id: `stimme:${v.record_id}`, data: v })),
    [enrichedVotes]);

  const hero = heroCta ? (
    <HeroBanner
      tone="primary"
      icon={<IconGift size={18} />}
      action={{ label: tx('Erste Anmeldung erfassen'), onClick: () => { window.location.hash = '#/intents/anmeldung-erfassen'; } }}
    >
      {tx('Der Adventskalender ist noch leer — trage das erste Fenster ein.')}
    </HeroBanner>
  ) : first ? (
    <HeroBanner
      icon={<IconAlertTriangle size={18} />}
      action={{ label: firstGo ? tx('Ablehnen') : tx('Ansehen'), onClick: () => (firstGo ? firstGo() : crud.fensteranmeldung.openDetail(first.record)) }}
    >
      <b>{fullName(first.record)}</b>{' '}
      {first.reason === 'sonntag'
        ? tx`hat den ${dayLabel(dayNumber(first.record))} gewählt — Sonntage sind gesperrt.`
        : tx`hat den ${dayLabel(dayNumber(first.record))} gewählt, der schon vergeben ist.`}
      {model.conflicts.length > 1 ? ' ' + tx`Dazu ${model.conflicts.length - 1} weitere Konflikte.` : ''}
    </HeroBanner>
  ) : undefined;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{tx('Lebendiger Adventskalender')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{context}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="#/intents/anmeldung-pruefen"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            <IconChecklist size={16} className="shrink-0" />
            {tx('Anmeldungen prüfen')}
          </a>
          <a
            href="#/intents/anmeldung-erfassen"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium"
          >
            <IconCalendarPlus size={16} className="shrink-0" />
            {tx('Anmeldung erfassen')}
          </a>
        </div>
      </div>

      <DashboardGrid
        variant="wide"
        hero={hero}
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Zur Prüfung')}
              value={model.offen.length}
              tone={model.offen.length > 0 ? 'warning' : 'default'}
              onClick={() => setFilter(f => (f === 'offen' ? 'all' : 'offen'))}
              active={filter === 'offen'}
            />
            <StatStripItem
              title={tx('Freigegeben')}
              value={`${model.freigegeben.length} / ${model.bookable}`}
              tone={model.freigegeben.length > 0 ? 'success' : 'default'}
            />
            <StatStripItem title={tx('Noch frei')} value={model.freeDays.length} />
          </StatStrip>
        }
        primary={
          <CalendarWidget
            events={events}
            view={cal.view}
            referenceDate={cal.cursor}
            locale={dateFnsLocale()}
            onViewChange={cal.setView}
            onCursorChange={cal.setCursor}
            onEventClick={openByEvent}
            onEmptyClick={date => {
              const n = date.getDate();
              if (date.getMonth() !== 11 || n > LAST_DAY || model.isSunday(n) || model.byDay.has(n)) return;
              if (crud.fensteranmeldung.canWrite) {
                crud.fensteranmeldung.openCreate({ tag: `tag_${String(n).padStart(2, '0')}`, status: 'offen' });
              }
            }}
            renderDayBackground={date => {
              if (date.getMonth() !== 11 || date.getDate() > LAST_DAY) return null;
              const n = date.getDate();
              if (model.isSunday(n)) {
                return (
                  <div className="absolute inset-0 flex items-end justify-end bg-muted/70 p-1 text-[10px] font-medium text-muted-foreground">
                    {tx('Gesperrt')}
                  </div>
                );
              }
              if (!model.byDay.has(n)) {
                return (
                  <div className="absolute bottom-1 right-1 text-[10px] font-medium text-emerald-700">{tx('frei')}</div>
                );
              }
              return null;
            }}
          />
        }
        aside={
          <>
            <WorkList
              title={tx('Zur Prüfung')}
              items={model.offen.map(r => {
                const go = decide(r, 'freigegeben');
                return {
                  id: r.record_id,
                  title: fullName(r),
                  secondLine: (
                    <>
                      <span className="font-medium text-amber-600">{r.fields.status?.label ?? tx('Offen')}</span>
                      <span className="text-muted-foreground"> · {r.fields.tag?.label}</span>
                    </>
                  ),
                  action: go ? { label: tx('✓ Freigeben'), onClick: go } : undefined,
                };
              })}
              onItemClick={id => {
                const r = fensteranmeldung.find(x => x.record_id === id);
                if (r) crud.fensteranmeldung.openDetail(r);
              }}
              empty={{
                text: model.freeDays.length > 0
                  ? tx`Alles geprüft — nächster freier Tag: ${dayLabel(model.freeDays[0])}`
                  : tx('Alles geprüft — alle Tage sind vergeben.'),
              }}
            />
            {voteRows.length > 0 ? (
              <ChartWidget<EnrichedAbstimmungSchoenstesFenster>
                title={tx('Stimmen je Fenster')}
                rows={voteRows}
                dimension={{ kind: 'category', accessor: r => r.data.fensterName, label: tx('Fenster') }}
              />
            ) : (
              <div className="overflow-hidden rounded-[27px] bg-card px-6 py-5 shadow-lg">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {tx('Stimmen je Fenster')}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {tx('Die Abstimmung startet nach Weihnachten — bisher gibt es noch keine Stimmen.')}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {countOf('fensteranmeldung', model.freigegeben.length, appLabel('fensteranmeldung'))} {tx('stehen zur Wahl.')}
                </p>
              </div>
            )}
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}
