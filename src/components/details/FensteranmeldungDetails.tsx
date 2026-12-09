import type { Fensteranmeldung, AbstimmungSchoenstesFenster } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MapRouteLinks } from '@/components/widgets/MapWidget';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface FensteranmeldungDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Fensteranmeldung;
  /** 1:N „Abstimmung schönstes Fenster" (fenster): VOLLE Liste — der Block filtert auf diesen Record. */
  abstimmungSchoenstesFensterList: AbstimmungSchoenstesFenster[];
  /** Zeilen-Klick → overlay.push auf das AbstimmungSchoenstesFenster-Detail (nie der Edit-Dialog). */
  onOpenAbstimmungSchoenstesFenster: (record: AbstimmungSchoenstesFenster) => void;
  /** Kontextuelles „+": öffnet den AbstimmungSchoenstesFenster-Dialog mit diesem Record vorgesetzt. */
  onAddAbstimmungSchoenstesFenster?: () => void;
}

export function FensteranmeldungDetails({
  record,
  abstimmungSchoenstesFensterList,
  onOpenAbstimmungSchoenstesFenster,
  onAddAbstimmungSchoenstesFenster,
}: FensteranmeldungDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('fensteranmeldung', 'tag')} value={record.fields.tag} format="pill" />
        <RecordField label={fieldLabel('fensteranmeldung', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('fensteranmeldung', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('fensteranmeldung', 'telefon')} value={record.fields.telefon} format="text" />
        <RecordField label={fieldLabel('fensteranmeldung', 'email')} value={record.fields.email} format="email" />
        <RecordField label={fieldLabel('fensteranmeldung', 'strasse')} value={record.fields.strasse} format="text" />
        <RecordField label={fieldLabel('fensteranmeldung', 'hausnummer')} value={record.fields.hausnummer} format="text" />
        <RecordField label={fieldLabel('fensteranmeldung', 'plz')} value={record.fields.plz} format="text" />
        <RecordField label={fieldLabel('fensteranmeldung', 'ort')} value={record.fields.ort} format="text" />
        <RecordField label={fieldLabel('fensteranmeldung', 'standort')}>
          {record.fields.standort ? (
            <div className="space-y-1">
              <div>{record.fields.standort.info ?? `${record.fields.standort.lat}, ${record.fields.standort.long}`}</div>
              {/* Directions links — the map popup is hover-fleeting; the overlay
                  is the only mobile-reachable place for navigation. */}
              <MapRouteLinks lat={record.fields.standort.lat} long={record.fields.standort.long} />
            </div>
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('fensteranmeldung', 'punsch')} value={record.fields.punsch} format="bool" />
        <RecordField label={fieldLabel('fensteranmeldung', 'barrierefrei')} value={record.fields.barrierefrei} format="bool" />
        <RecordField label={fieldLabel('fensteranmeldung', 'erwartung')} value={record.fields.erwartung} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('fensteranmeldung', 'status')} value={record.fields.status} format="pill" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('abstimmung_schoenstes_fenster')}
        items={abstimmungSchoenstesFensterList.filter(r => extractRecordId(r.fields.fenster) === record.record_id)}
        map={r => ({ name: displayNameOf('abstimmung_schoenstes_fenster', r.fields as Record<string, unknown>) || appLabel('abstimmung_schoenstes_fenster'), meta: undefined })}
        onOpen={onOpenAbstimmungSchoenstesFenster}
        onAdd={onAddAbstimmungSchoenstesFenster}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.FENSTERANMELDUNG} recordId={record.record_id} readOnly={!perms.canWrite('fensteranmeldung')} />
    </>
  );
}
