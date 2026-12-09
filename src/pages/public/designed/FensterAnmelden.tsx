// Generated from the plan — the page „fenster-anmelden“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { PAGE_BLOCKS } from '@/config/designs';
import { useFensterAnmeldenPage } from '@/lib/journey/pages/FensterAnmelden';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry } as unknown as BlockDrawers;

export default function FensterAnmelden() {
  return <DesignedPage slug="fenster-anmelden" blocks={PAGE_BLOCKS['fenster-anmelden']} page={useFensterAnmeldenPage()} draw={DRAW} />;
}
