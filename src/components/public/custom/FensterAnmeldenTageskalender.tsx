// block-brief: 7cee04213011
import type { FieldBlockContract } from '@/lib/journey/usePublicEntry';
import { IconLock, IconCheck } from '@tabler/icons-react';

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

function dayOf(key: string, label: string): number | null {
  const m = /(\d+)\s*$/.exec(key) ?? /(\d+)/.exec(label);
  return m ? parseInt(m[1], 10) : null;
}

export default function FensterAnmeldenTageskalender(props: FieldBlockContract) {
  const { id, options, value, rejected, locked, onChange } = props;

  const year = new Date().getFullYear();
  // Monday-first offset of 1 December
  const offset = (new Date(year, 11, 1).getDay() + 6) % 7;

  const byDay = new Map<number, { key: string; label: string }>();
  const extra: Array<{ key: string; label: string }> = [];
  for (const o of options) {
    const d = dayOf(o.key, o.label);
    if (d !== null && d >= 1 && d <= 31 && !byDay.has(d)) byDay.set(d, o);
    else extra.push(o);
  }
  const lastDay = 23;
  const cells: Array<number | null> = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= lastDay; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: Array<Array<number | null>> = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const rejectedValues = new Set(rejected.map((r) => r.value));
  const cellBase =
    'relative flex min-h-[44px] min-w-[44px] w-full flex-col items-center justify-center rounded-md border text-sm font-medium';

  const renderOption = (o: { key: string; label: string }, text: string) => {
    const chosen = value === o.key;
    const refused = rejectedValues.has(o.key);
    const cls = chosen
      ? 'bg-primary text-primary-foreground border-primary'
      : refused
        ? 'bg-background text-foreground border-dashed border-destructive'
        : 'bg-background text-foreground border-border hover:bg-muted';
    return (
      <button
        key={o.key}
        type="button"
        data-block-value={JSON.stringify(o.key)}
        {...(chosen ? { 'data-block-chosen': '' } : {})}
        {...(refused ? { 'data-block-rejected': '' } : {})}
        aria-pressed={chosen}
        aria-label={o.label}
        disabled={locked}
        onClick={() => onChange(chosen ? null : o.key)}
        className={`${cellBase} ${cls} disabled:opacity-60`}
      >
        <span>{text}</span>
        {chosen && <IconCheck size={14} aria-hidden="true" />}
      </button>
    );
  };

  return (
    <div id={id} className="space-y-3">
      <div className="overflow-x-auto">
        <div className="min-w-[320px] space-y-1.5">
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-muted-foreground">
            {WEEKDAYS.map((w) => (
              <div key={w}>{w}</div>
            ))}
          </div>
          {weeks.map((week, wi) => (
            <div key={wi} className="grid grid-cols-7 gap-1.5">
              {week.map((d, ci) => {
                if (d === null) return <div key={`e${ci}`} aria-hidden="true" />;
                const o = byDay.get(d);
                if (o) return renderOption(o, String(d));
                const sunday = ci === 6;
                return (
                  <div
                    key={`d${d}`}
                    role="img"
                    aria-label={`${d}. Dezember: ${sunday ? 'Sonntag, gesperrt' : 'schon vergeben'}`}
                    className={`${cellBase} border-border bg-muted text-muted-foreground`}
                  >
                    <span className={sunday ? '' : 'line-through'}>{d}</span>
                    <IconLock size={12} aria-hidden="true" />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {extra.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {extra.map((o) => renderOption(o, o.label))}
        </div>
      )}
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-4 w-4 rounded border border-border bg-background" /> frei
        </li>
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-4 w-4 rounded border border-primary bg-primary" /> gewählt
        </li>
        <li className="flex items-center gap-1.5">
          <IconLock size={14} aria-hidden="true" />
          <span className="inline-block h-4 w-4 rounded border border-border bg-muted" /> vergeben oder gesperrt
        </li>
      </ul>
      {rejected.length > 0 && (
        <p role="alert" className="text-sm text-destructive">
          {rejected.map((r) => r.reason).join(' ')}
        </p>
      )}
    </div>
  );
}
