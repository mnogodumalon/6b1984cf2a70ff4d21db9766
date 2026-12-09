/**
 * Anmeldung telefonisch erfassen — 3-Schritt-Wizard + Prüfen.
 * Steps: 1) Freien Tag im Dezember wählen → 2) Gastgeber (Name, Adresse, Telefon, E-Mail) → 3) Punsch, Barrierefreiheit, Erwartung → 4) Prüfen & anlegen.
 * Reads: fensteranmeldung (vergebene Tage, live). Writes: fensteranmeldung (status = offen, vom Hook gesetzt).
 * Checks vor dem Schreiben: Tag nur einmal, kein Sonntag.
 * Composes: IntentWizardShell, Field, ChoiceGroup, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { IconCalendarOff } from '@tabler/icons-react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { Bound } from '@/components/blocks/Bound';
import { Field } from '@/components/blocks/Field';
import { ChoiceGroup } from '@/components/blocks/ChoiceGroup';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { useLiveList, fieldLookup } from '@/lib/journey';
import { useAnmeldungErfassenFlow } from '@/lib/journey/flows/AnmeldungErfassen';
import { dateFnsLocale, tx } from '@/i18n';

/** Tageszahl aus dem Lookup-Key `tag_07` → 7. */
function dayOfKey(key: string | null | undefined): number | null {
  const m = /^tag_(\d+)$/.exec(key ?? '');
  return m ? Number(m[1]) : null;
}

/** Der Dezember, auf den sich die Anmeldungen beziehen (laufendes Jahr). */
function decemberDate(day: number): Date {
  return new Date(new Date().getFullYear(), 11, day);
}

function isSunday(day: number): boolean {
  return decemberDate(day).getDay() === 0;
}

export default function AnmeldungErfassenPage() {
  const [step, setStep] = useState(1);

  const flow = useAnmeldungErfassenFlow({
    steps: {
      tag: 1,
      vorname: 2, nachname: 2, telefon: 2, email: 2, strasse: 2, hausnummer: 2, plz: 2, ort: 2, standort: 2,
      punsch: 3, barrierefrei: 3, erwartung: 3,
    },
    check: async ({ port }) => {
      const tag = flow.forms.fensteranmeldung.get('tag');
      const key = typeof tag === 'string' ? tag : (tag as { key?: string } | null)?.key ?? null;
      const day = dayOfKey(key);
      if (day !== null && isSunday(day)) return tx('Sonntage sind gesperrt, da ist der Gottesdienst.');
      if (key) {
        const same = await port.list('fensteranmeldung', { filter: `r.v_tag == '${key}'`, limit: 1 });
        if (same.length > 0) return tx('Dieser Tag ist schon vergeben.');
      }
      return null;
    },
  });
  const form = flow.forms.fensteranmeldung;

  const live = useLiveList(flow.port, 'fensteranmeldung', { intervalMs: 30_000 });
  const takenKeys = useMemo(() => {
    const s = new Set<string>();
    for (const r of live.records) {
      const k = fieldLookup(r, 'tag')?.key;
      if (k) s.add(k);
    }
    return s;
  }, [live.records]);

  const locale = dateFnsLocale();
  const freeOptions = form.choice('tag').options
    .filter(o => {
      const d = dayOfKey(o.key);
      return d !== null && !isSunday(d) && !takenKeys.has(o.key);
    })
    .map(o => {
      const d = dayOfKey(o.key) as number;
      return { key: o.key, label: format(decemberDate(d), 'EEE, d. MMM', { locale }) };
    });
  const blockedCount = form.choice('tag').options.length - freeOptions.length;

  return (
    <IntentWizardShell
      title={tx('Anmeldung telefonisch erfassen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Trage einen Gastgeber ein, der nicht online anmeldet.'),
        needs: [tx('Wunschtag'), tx('Name und Adresse'), tx('Telefon und E-Mail')],
      }}
    >
      <WizardStep label={tx('Tag')} description={tx('Wähle einen freien Tag im Dezember — vergebene Tage und Sonntage sind ausgeblendet.')}>
        <div className="space-y-4">
          <Field form={form} name="tag">
            <ChoiceGroup {...form.choice('tag')} options={freeOptions} />
          </Field>
          {freeOptions.length === 0 && !live.loading && (
            <div className="flex items-center gap-2 rounded-xl bg-amber-100 p-3 text-sm text-amber-800">
              <IconCalendarOff size={18} className="shrink-0" />
              <span>{tx('Es ist kein Tag mehr frei.')}</span>
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            {tx`${blockedCount} Tage sind vergeben oder gesperrt (Sonntage, Gottesdienst).`}
          </p>
          <StepNav onNext={() => flow.validateStep(1)} nextStepLabel={tx('Gastgeber')} hideBack />
        </div>
      </WizardStep>

      <WizardStep label={tx('Gastgeber')} description={tx('Name, Adresse, Telefon und E-Mail des Gastgebers.')} needs={['tag']}>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Bound form={form} name="vorname" />
            <Bound form={form} name="nachname" />
          </div>
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <Bound form={form} name="strasse" />
            <Bound form={form} name="hausnummer" />
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
            <Bound form={form} name="plz" />
            <Bound form={form} name="ort" />
          </div>
          <Bound form={form} name="standort" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Bound form={form} name="telefon" />
            <Bound form={form} name="email" />
          </div>
          <StepNav onBack={() => setStep(1)} onNext={() => flow.validateStep(2)} nextStepLabel={tx('Angaben zum Fenster')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Fenster')} description={tx('Punsch, Barrierefreiheit und was die Besucher erwartet.')} needs={['tag']}>
        <div className="space-y-4">
          <Bound form={form} name="punsch" />
          <Bound form={form} name="barrierefrei" />
          <Bound form={form} name="erwartung" rows={3} hint={tx('Ein Satz genügt.')} />
          <StepNav onBack={() => setStep(2)} onNext={() => flow.validateStep(3)} nextStepLabel={tx('Prüfen')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'status', label: tx('Freigabestatus'), value: tx('Offen') }]}
            whatHappensNext={tx('Die Anmeldung bleibt offen, bis das Pfarrbüro sie prüft und freigibt.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          whatHappensNext={tx('Als Nächstes prüfst du die Anmeldung und gibst sie frei.')}
          next={[
            { label: tx('Anmeldung prüfen und freigeben'), href: '#/intents/anmeldung-pruefen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
