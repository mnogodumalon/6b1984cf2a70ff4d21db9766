/**
 * AdventskalenderView — the public page „Adventskalender“: all released windows as a calendar and on a map,
 * and after Christmas the vote for the most beautiful one. Everything it does is the hook's.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { IconArrowLeft, IconCheck, IconClock, IconLoader2, IconMapPin, IconSoup, IconWheelchair } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { tx } from '@/i18n';
import { fieldLookup, fieldText, type JourneyRecord } from '@/lib/journey';
import { useAdventskalenderPage } from '@/lib/journey/pages/Adventskalender';
import { Bound } from '@/components/blocks/Bound';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessCard } from '@/components/blocks/SuccessStep';
import { FieldErrorSummary } from '@/components/blocks/FieldErrorSummary';
import { PublicShell } from '@/components/PublicShell';
import { CustomSlot } from '@/components/public/CustomSlot';
import { MapWidget } from '@/components/widgets/MapWidget';

type Place = { lat: number; long: number; info?: string };

function dayOf(r: JourneyRecord): number {
  const k = fieldLookup(r, 'tag')?.key ?? '';
  const n = Number(/(\d+)$/.exec(k)?.[1] ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function placeOf(r: JourneyRecord): Place | null {
  const g = r.fields.standort as Partial<Place> | null | undefined;
  return g && typeof g.lat === 'number' && typeof g.long === 'number' ? { lat: g.lat, long: g.long, info: g.info } : null;
}

export default function AdventskalenderView() {
  const page = useAdventskalenderPage();
  const e = page.entry;
  const thanksRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (page.state === 'sent') thanksRef.current?.focus?.();
  }, [page.state]);

  if (page.state === 'loading') return <PublicShell loading />;
  if (page.state === 'unavailable') {
    return (
      <PublicShell>
        <div className="flex flex-col items-start gap-3" role="alert">
          <p className="text-sm">{tx('Der Adventskalender konnte gerade nicht geladen werden.')}</p>
          <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Erneut versuchen')}</Button>
        </div>
      </PublicShell>
    );
  }
  if (page.state === 'missing-link') {
    return (
      <PublicShell>
        <p className="text-sm" role="alert" data-public-link-invalid="">
          {tx('Dieser Link ist unvollständig. Bitte öffne den Link oder QR-Code, den du bekommen hast.')}
        </p>
      </PublicShell>
    );
  }

  const windows = [...e.subjects].sort((a, b) => dayOf(a) - dayOf(b));
  const nameOf = (r: JourneyRecord) => (dayOf(r) ? tx`${dayOf(r)}. Dezember` : fieldLookup(r, 'tag')?.label ?? '—');
  const addressOf = (r: JourneyRecord) => [[fieldText(r, 'strasse'), fieldText(r, 'hausnummer')].filter(Boolean).join(' '),
    [fieldText(r, 'plz'), fieldText(r, 'ort')].filter(Boolean).join(' ')].filter(Boolean).join(', ');

  const extras = (r: JourneyRecord): ReactNode => (
    <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[var(--text-subtle)]">
      <span className="inline-flex items-center gap-1"><IconClock size={16} stroke={1.5} aria-hidden="true" />{tx('18 Uhr')}</span>
      {r.fields.punsch === true ? <span className="inline-flex items-center gap-1"><IconSoup size={16} stroke={1.5} aria-hidden="true" />{tx('Punsch')}</span> : null}
      {r.fields.barrierefrei === true ? <span className="inline-flex items-center gap-1"><IconWheelchair size={16} stroke={1.5} aria-hidden="true" />{tx('Barrierefrei')}</span> : null}
    </span>
  );

  const markers = windows.flatMap(r => {
    const p = placeOf(r);
    return p ? [{ id: r.id, lat: p.lat, long: p.long, title: nameOf(r), subtitle: addressOf(r) || p.info || undefined }] : [];
  });

  const overview = windows.length > 0 ? (
    <section className="flex flex-col gap-4" data-advent-overview="">
      <h2 className="text-base font-semibold">{tx('Die Fenster im Überblick')}</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {windows.map(r => (
          <li key={r.id} className="flex gap-3 rounded-2xl border border-border bg-card p-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-lg font-semibold text-primary-foreground" aria-hidden="true">{dayOf(r) || '·'}</span>
            <span className="min-w-0">
              <span className="block font-semibold leading-snug">{nameOf(r)}</span>
              <span className="mt-0.5 flex items-start gap-1 text-sm text-[var(--text-subtle)]">
                <IconMapPin size={16} stroke={1.5} className="mt-0.5 shrink-0" aria-hidden="true" /><span className="min-w-0">{addressOf(r) || '—'}</span>
              </span>
              {extras(r)}
            </span>
          </li>
        ))}
      </ul>
      {markers.length > 0 ? (
        <div className="h-80 overflow-hidden rounded-2xl border border-border sm:h-96" data-advent-map="">
          <MapWidget markers={markers} />
        </div>
      ) : null}
    </section>
  ) : null;

  const subjectPick = (): ReactNode => {
    if (!e.needsPick) return null;
    const open = e.tried && !e.subject;
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium" id="advent-pick-label">{tx('Welches Fenster hat dir am besten gefallen?')}</p>
        <div role="radiogroup" aria-labelledby="advent-pick-label" aria-required="true" aria-invalid={open || undefined}
          className={`flex flex-col gap-2 ${open ? 'rounded-2xl ring-2 ring-destructive/40 ring-offset-2 ring-offset-background' : ''}`} data-entry-subjects="">
          {e.subjectNote ? <p className="text-sm text-[var(--text-subtle)]">{e.subjectNote}</p> : null}
          {windows.map(r => {
            const on = e.picked === r.id;
            return (
              <button key={r.id} type="button" role="radio" aria-checked={on} onClick={() => e.pick(r.id)}
                className={`min-h-11 min-w-11 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${on ? 'border-primary bg-accent' : 'border-border bg-card hover:border-foreground/40'}`}>
                <span className="flex items-center justify-between gap-2">
                  <span className="font-semibold leading-snug">{nameOf(r)}</span>
                  {on ? <IconCheck size={18} stroke={2} className="shrink-0 text-primary" aria-hidden="true" /> : null}
                </span>
                <span className="mt-0.5 block text-sm text-[var(--text-subtle)]">{addressOf(r)}</span>
              </button>
            );
          })}
        </div>
        {open ? <p role="alert" className="text-sm text-destructive">{tx('Bitte wähle zuerst ein Fenster aus.')}</p> : null}
      </div>
    );
  };

  const fieldGrid = (keys: string[]): ReactNode => (
    <div className="grid gap-3 sm:grid-cols-2" data-entry-fields="">
      {keys.map(k => {
        if (!e.fields.includes(k)) return null;
        const fb = e.fieldBlock(k);
        const drawn = <Bound key={k} form={e.form} name={k} className={e.form.rules[k]?.kind === 'textarea' ? 'sm:col-span-2' : undefined} rows={4} />;
        return fb ? <div key={k} className="sm:col-span-2"><CustomSlot slot={`${page.base ? 'adventskalender' : ''}/${fb.id}`} contract={fb} fallback={drawn} /></div> : drawn;
      })}
    </div>
  );

  const blocks = (place: 'before' | 'after'): ReactNode => e.displayBlocks.filter(b => b.place === place).map(b => (
    <CustomSlot key={b.contract.id} slot={`adventskalender/${b.contract.id}`} contract={b.contract} fallback={null} />
  ));

  const sendState = e.submit.error ? (
    <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{e.submit.error.message}</p>
  ) : e.blocked && !(e.needsPick && !e.subject) ? (
    <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" data-entry-blocked="">{e.blocked}</p>
  ) : null;

  const W = e.wizard;
  let body: ReactNode;
  if (page.state === 'empty') {
    body = (
      <div className="flex flex-col items-start gap-3" data-entry-state="empty">
        {overview}
        <p className="text-sm text-muted-foreground">{tx('Noch sind keine Fenster freigegeben. Schau bald wieder vorbei.')}</p>
        <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Neu laden')}</Button>
      </div>
    );
  } else if (page.state === 'sent') {
    body = (
      <SuccessCard focusRef={thanksRef} tabIndex={-1} className="outline-none" role="status"
        heading={tx('Danke für deine Stimme!')}
        rows={[...(e.subject ? [{ key: 'subject', label: tx('Dein schönstes Fenster'), value: nameOf(e.subject) }] : []),
          ...e.sent.map(row => ({ key: row.key, label: row.label, value: row.value }))]} rowsProps={{ 'data-entry-sent': '' }}
        actions={<Button type="button" variant="ghost" size="sm" className="min-h-11" onClick={e.another} data-journey-again="">{tx('Weitere Stimme abgeben')}</Button>} />
    );
  } else if (W) {
    body = (
      <div className="flex flex-col gap-8">
        {overview}
        {blocks('before')}
        <section className="flex flex-col gap-4" aria-label={tx('Abstimmung')}>
          <div>
            <h2 className="text-base font-semibold">{tx('Das schönste Fenster')}</h2>
            <p className="text-sm text-[var(--text-subtle)]">{tx('Nach Weihnachten kannst du hier abstimmen. Jeder hat eine Stimme.')}</p>
          </div>
          <IntentWizardShell currentStep={W.step} onStepChange={W.go} forms={[e.form]} draftKey={W.draftKey} back={false} surface="plain"
            answers={e.needsPick && e.subject ? [{ key: 'subject', label: tx('Fenster'), value: nameOf(e.subject), step: W.pickStep }] : undefined}>
            {W.steps.map((keys, i) => {
              const n = i + 1;
              const last = n === W.steps.length && !W.review;
              return (
                <WizardStep key={`step-${n}`} label={page.stepTitles[i] || (n === W.pickStep && e.needsPick ? tx('Fenster wählen') : tx('Deine Angaben'))}>
                  <form
                    onSubmit={ev => {
                      if (last) { void e.send(ev); return; }
                      ev.preventDefault();
                      ev.currentTarget.querySelector<HTMLButtonElement>('[data-journey-next]')?.click();
                    }}
                    noValidate className="flex flex-col gap-4" data-entry-state="form" data-entry-step={n}>
                    {n === W.pickStep ? subjectPick() : null}
                    {fieldGrid(keys)}
                    {last ? (
                      <>
                        <FieldErrorSummary forms={[e.form]} />
                        {sendState}
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                          <Button type="button" variant="ghost" className="min-h-11 gap-1.5" onClick={() => W.go(n - 1)} data-journey-back="">
                            <IconArrowLeft size={16} aria-hidden="true" />{tx('Zurück')}
                          </Button>
                          <Button type="submit" disabled={e.submit.submitting} className="min-h-11 w-full sm:w-auto" data-journey-confirm="">
                            {e.submit.submitting ? <IconLoader2 size={16} stroke={1.5} className="mr-2 animate-spin" aria-hidden="true" /> : null}
                            {e.submit.submitting ? tx('Wird gesendet …') : tx('Stimme abgeben')}
                          </Button>
                        </div>
                      </>
                    ) : (
                      <StepNav onNext={W.check} nextStepLabel={n === W.steps.length ? tx('Prüfen') : page.stepTitles[i + 1] || undefined} />
                    )}
                  </form>
                </WizardStep>
              );
            })}
            {W.review ? (
              <WizardStep key="review" label={tx('Prüfen')}>
                <div className="flex flex-col gap-4">
                  <SummaryStep forms={[e.form]} submit={e.submit} confirmLabel={tx('Stimme abgeben')}
                    variants={[{ id: 'send', label: tx('Stimme abgeben'), confirm: () => e.send() }]}
                    items={e.subject ? [{ key: 'subject', label: tx('Dein schönstes Fenster'), value: nameOf(e.subject), ...(e.needsPick ? { step: W.pickStep } : {}) }] : []} />
                  {e.submit.error ? <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{e.submit.error.message}</p> : null}
                  {e.blocked ? <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" data-entry-blocked="">{e.blocked}</p> : null}
                </div>
              </WizardStep>
            ) : null}
          </IntentWizardShell>
        </section>
        {blocks('after')}
      </div>
    );
  } else {
    body = overview;
  }

  return (
    <PublicShell title={page.heading} description={page.lead || undefined} head="invitation" eyebrow={tx('Jeden Abend um 18 Uhr')}>
      {body}
    </PublicShell>
  );
}
