// Generated from the plan — the page „adventskalender“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { PAGE_BLOCKS } from '@/config/designs';
import { useAdventskalenderPage } from '@/lib/journey/pages/Adventskalender';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry } as unknown as BlockDrawers;

export default function Adventskalender() {
  return <DesignedPage slug="adventskalender" blocks={PAGE_BLOCKS['adventskalender']} page={useAdventskalenderPage()} draw={DRAW} />;
}
