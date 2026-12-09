/**
 * widgets/JoinQr.tsx — the plan's public pages as BOUND QR codes and links.
 *
 * @since 2026-11-26 (a QR view asked for its page by an entity the page has no link to and
 *        read „noch nicht veröffentlicht“ over a published page)
 *
 * GENERATED FROM THE PLAN — one component and one hook per public page, already tied to
 * its page. Place it; never name an entity or a slug, never call PublicPageQr or
 * usePublicPageLink yourself for a page listed here:
 *   <FensterAnmeldenQr size="34vh" />   → #/public/fenster-anmelden (one link for everybody)
 *   <AdventskalenderQr size="34vh" />   → #/public/adventskalender (one link for everybody)
 * Every component takes the QR's own props (size, showLink, linkClassName …).
 */
import { PublicPageQr, usePublicPageLink, type PublicPageQrProps } from '@/components/widgets/PublicPageQr';

type QrProps = Omit<PublicPageQrProps, 'entity' | 'recordId' | 'page'>;
type ForRecord = QrProps & { recordId: string | null | undefined };

/** „fenster-anmelden“ — one link for everybody — Gastgeber tragen sich für einen Tag im Dezember ein. Die Seite zeigt, welche Tage schon vergeben sind (ohne Angaben zu Personen), und belegte Tage sind nicht me */
export function FensterAnmeldenQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="fenster-anmelden" {...qr} />;
}
export function useFensterAnmeldenLink() {
  return usePublicPageLink('', null, 'fenster-anmelden');
}

/** „adventskalender“ — one link for everybody — Besucher sehen alle freigegebenen Fenster als Kalender und auf einer Karte, mit Tag, Adresse, Uhrzeit 18 Uhr, Punsch und Barrierefreiheit. Telefon und E-Mail er */
export function AdventskalenderQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="adventskalender" {...qr} />;
}
export function useAdventskalenderLink() {
  return usePublicPageLink('', null, 'adventskalender');
}
