/**
 * Anmeldung prüfen und freigeben — 3-Schritt-Wizard.
 * Steps: 1) Offene Anmeldung wählen → 2) Angaben ansehen → 3) Freigeben oder ablehnen (Prüfen).
 * Reads: fensteranmeldung. Writes: fensteranmeldung (status, via flow.actions).
 * Composes: IntentWizardShell, EntitySelectStep, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IconCheck, IconX, IconMapPin, IconPhone, IconMail } from '@tabler/icons-react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup } from '@/lib/journey';
import type { JourneyRecord } from '@/lib/journey';
import { useAnmeldungPruefenFlow } from '@/lib/journey/flows/AnmeldungPruefen';
import { tx } from '@/i18n';

function Flag({ on, yes, no }: { on: boolean; yes: string; no: string }) {
  return (
    <span
      className={
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ' +
        (on ? 'bg-green-100 text-green-700' : 'bg-muted text-muted-foreground')
      }
    >
      {on ? <IconCheck size={14} className="shrink-0" /> : <IconX size={14} className="shrink-0" />}
      {on ? yes : no}
    </span>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-sm text-foreground break-words">{children}</div>
    </div>
  );
}

export default function AnmeldungPruefenPage() {
  const [step, setStep] = useState(1);
  const flow = useAnmeldungPruefenFlow({
    steps: { fensteranmeldung: 1 },
    items: {
      fensteranmeldung: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: [fieldLookup(r, 'tag')?.label, fieldText(r, 'ort')].filter(Boolean).join(' · '),
      }),
    },
  });

  const pick = flow.pick('fensteranmeldung');
  const rec: JourneyRecord | undefined = pick.selectedId
    ? flow.picks.fensteranmeldung.recordOf(pick.selectedId)
    : undefined;

  return (
    <IntentWizardShell
      title={tx('Anmeldung prüfen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine offene Fensteranmeldung prüfen und freigeben oder ablehnen.'),
        needs: [tx('Die Anmeldung, die geprüft werden soll')],
      }}
    >
      <WizardStep label={tx('Anmeldung')} description={tx('Welche offene Anmeldung möchtest du prüfen?')}>
        <EntitySelectStep
          {...flow.picks.fensteranmeldung.select}
          {...pick}
          searchPlaceholder={tx('Name suchen …')}
          emptyText={tx('Es gibt keine offene Anmeldung zu prüfen.')}
        />
      </WizardStep>

      <WizardStep label={tx('Angaben')} description={tx('Schau dir alle Angaben der Anmeldung an.')}>
        {rec ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-4 space-y-4 overflow-hidden">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="text-lg font-semibold text-foreground min-w-0 break-words">
                  {`${fieldText(rec, 'vorname')} ${fieldText(rec, 'nachname')}`.trim()}
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                  {fieldLookup(rec, 'tag')?.label ?? '—'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DetailRow label={tx('Adresse')}>
                  <span className="inline-flex items-start gap-1.5">
                    <IconMapPin size={16} className="mt-0.5 shrink-0 text-muted-foreground" />
                    <span>
                      {fieldText(rec, 'strasse')} {fieldText(rec, 'hausnummer')}
                      <br />
                      {fieldText(rec, 'plz')} {fieldText(rec, 'ort')}
                    </span>
                  </span>
                </DetailRow>
                <DetailRow label={tx('Kontakt')}>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <IconPhone size={16} className="shrink-0 text-muted-foreground" />
                      {fieldText(rec, 'telefon') || '—'}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <IconMail size={16} className="shrink-0 text-muted-foreground" />
                      {fieldText(rec, 'email') || '—'}
                    </div>
                  </div>
                </DetailRow>
              </div>
              <div className="flex flex-wrap gap-2">
                <Flag on={rec.fields.punsch === true} yes={tx('Es gibt Punsch')} no={tx('Kein Punsch')} />
                <Flag
                  on={rec.fields.barrierefrei === true}
                  yes={tx('Barrierefrei')}
                  no={tx('Nicht barrierefrei')}
                />
              </div>
              <DetailRow label={tx('Was erwartet die Besucher?')}>
                <p className="whitespace-pre-line">{fieldText(rec, 'erwartung') || '—'}</p>
              </DetailRow>
            </div>
            <StepNav onBack={() => setStep(1)} nextStepLabel={tx('Entscheiden')} />
          </div>
        ) : (
          <StepNav onBack={() => setStep(1)} nextDisabled>
            {tx('Dieser Schritt braucht die Auswahl aus Schritt 1.')}
          </StepNav>
        )}
      </WizardStep>

      <WizardStep label={tx('Prüfen')} description={tx('Gib die Anmeldung frei oder lehne sie ab.')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            variants={flow.actions}
            whatHappensNext={tx('Nur freigegebene Fenster erscheinen auf der öffentlichen Seite.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          actions={{ copy: false, print: false }}
          next={[
            { label: tx('Nächste Anmeldung prüfen'), onClick: () => flow.reset() },
            { label: tx('Anmeldung telefonisch erfassen'), href: '#/intents/anmeldung-erfassen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
