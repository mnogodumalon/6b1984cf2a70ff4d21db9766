/**
 * FensterAnmeldenView — Gastgeber tragen sich für einen Tag im Dezember ein.
 * Draws the hook `useFensterAnmeldenPage`: the taken days, a wizard of the visitor's fields, „Prüfen“, the thanks.
 */
import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import { IconArrowLeft, IconCalendarEvent, IconLoader2 } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { tx } from '@/i18n';
import { formatDate } from '@/lib/formatters';
import { useFensterAnmeldenPage } from '@/lib/journey/pages/FensterAnmelden';
import { Bound } from '@/components/blocks/Bound';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessCard } from '@/components/blocks/SuccessStep';
import { PublicShell } from '@/components/PublicShell';
import { CustomSlot } from '@/components/public/CustomSlot';

const SLUG = 'fenster-anmelden';

export default function FensterAnmeldenView() {
  const page = useFensterAnmeldenPage();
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
          <p className="text-sm">{tx('Die Seite konnte gerade nicht geladen werden.')}</p>
          <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Erneut versuchen')}</Button>
        </div>
      </PublicShell>
    );
  }
  if (page.state === 'missing-link') {
    return (
      <PublicShell>
        <p className="text-sm" role="alert" data-public-link-invalid="">
          {page.base.linkedId
            ? tx('Dieser Link ist nicht mehr gültig. Bitte den aktuellen Link oder QR-Code verwenden.')
            : tx('Dieser Link ist unvollständig. Bitte öffne den Link, den du bekommen hast.')}
        </p>
      </PublicShell>
    );
  }

  const W = e.wizard;
  const taken = e.overview ?? [];

  const takenBox = taken.length > 0 ? (
    <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4" data-entry-overview="">
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <IconCalendarEvent size={20} stroke={1.5} className="shrink-0 text-primary" aria-hidden="true" />
        {tx('Diese Tage sind schon vergeben')}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {taken.map(p => (
          <li key={`${p.from}-${p.to}`} className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground line-through" data-entry-overview-period="">
            {formatDate(p.from)}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">{tx('Vergebene Tage kannst du nicht mehr wählen. Sonntage sind gesperrt.')}</p>
    </section>
  ) : (
    <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground" data-entry-overview="">
      {tx('Noch ist jeder Tag frei. Sonntage sind gesperrt.')}
    </p>
  );

  const fieldGrid = (keys: string[]): ReactNode => (
    <div className="grid gap-3 sm:grid-cols-2" data-entry-fields="">
      {keys.filter(k => e.fields.includes(k)).map(k => {
        const kind = e.form.rules[k]?.kind;
        const wide = kind === 'textarea' || kind === 'lookup' || kind === 'bool' || kind === 'geo';
        const fb = e.fieldBlock(k);
        const drawn = <Bound key={k} form={e.form} name={k} rows={4} className={wide ? 'sm:col-span-2' : undefined} />;
        return fb ? <div key={k} className="sm:col-span-2"><CustomSlot slot={`${SLUG}/${fb.id}`} contract={fb} fallback={drawn} /></div> : drawn;
      })}
    </div>
  );

  const blocks = (place: 'before' | 'after'): ReactNode => e.displayBlocks.filter(b => b.place === place).map(b => (
    <Fragment key={`${place}-${b.contract.id}`}>
      <CustomSlot slot={`${SLUG}/${b.contract.id}`} contract={b.contract} fallback={null} />
    </Fragment>
  ));

  let body: ReactNode;
  if (page.state === 'empty') {
    body = (
      <div className="flex flex-col items-start gap-3" data-entry-state="empty">
        <p className="text-sm text-muted-foreground">{tx('Gerade ist keine Anmeldung möglich. Schau später noch einmal vorbei.')}</p>
        <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Neu laden')}</Button>
      </div>
    );
  } else if (page.state === 'sent') {
    body = (
      <SuccessCard focusRef={thanksRef} tabIndex={-1} className="outline-none" role="status"
        heading={tx('Danke — deine Anmeldung ist angekommen. Das Pfarrbüro prüft sie und meldet sich bei dir.')}
        rows={e.sent.map(row => ({ key: row.key, label: row.label, value: row.value }))} rowsProps={{ 'data-entry-sent': '' }}
        actions={(
          <Button type="button" variant="outline" className="min-h-11" onClick={e.another} data-journey-again="">
            {tx('Weitere Anmeldung')}
          </Button>
        )} />
    );
  } else if (e.uncertain) {
    body = (
      <div className="flex flex-col items-start gap-3" role="alert" data-entry-state="uncertain">
        <p className="text-sm">{e.uncertain}</p>
        <Button type="button" variant="outline" className="min-h-11" onClick={page.retry}>{tx('Neu laden')}</Button>
      </div>
    );
  } else if (W) {
    body = (
      <div className="flex flex-col gap-6">
        {takenBox}
        {blocks('before')}
        <IntentWizardShell currentStep={W.step} onStepChange={W.go} forms={[e.form]} draftKey={W.draftKey} back={false} surface="plain">
          {W.steps.map((keys, i) => {
            const n = i + 1;
            const title = page.stepTitles[i] || tx('Deine Angaben');
            const nextTitle = n === W.steps.length ? tx('Prüfen') : page.stepTitles[n] || undefined;
            return (
              <WizardStep key={`step-${n}`} label={title}>
                <form
                  onSubmit={ev => {
                    ev.preventDefault();
                    ev.currentTarget.querySelector<HTMLButtonElement>('[data-journey-next]')?.click();
                  }}
                  noValidate
                  className="flex flex-col gap-4"
                  data-entry-state="form"
                  data-entry-step={n}
                >
                  {fieldGrid(keys)}
                  <StepNav onNext={W.check} nextStepLabel={nextTitle}>{null}</StepNav>
                  {n > 1 ? (
                    <div>
                      <Button type="button" variant="ghost" className="min-h-11 gap-1.5" onClick={() => W.go(n - 1)}>
                        <IconArrowLeft size={16} aria-hidden="true" />{tx('Zurück')}
                      </Button>
                    </div>
                  ) : null}
                </form>
              </WizardStep>
            );
          })}
          <WizardStep key="review" label={tx('Prüfen')}>
            <div className="flex flex-col gap-4">
              <SummaryStep
                forms={[e.form]}
                submit={e.submit}
                variants={[{ id: 'send', label: tx('Anmelden'), confirm: () => e.send() }]}
              />
              {e.blocked ? <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive" data-entry-blocked="">{e.blocked}</p> : null}
              {e.submit.error ? <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{e.submit.error.message}</p> : null}
              {e.submit.submitting ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><IconLoader2 size={16} className="animate-spin" aria-hidden="true" />{tx('Wird gesendet …')}</p> : null}
            </div>
          </WizardStep>
        </IntentWizardShell>
        {blocks('after')}
      </div>
    );
  } else {
    body = null;
  }

  return (
    <PublicShell title={page.heading} description={page.lead || undefined}>
      {body}
    </PublicShell>
  );
}
