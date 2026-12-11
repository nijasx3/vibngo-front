import { EllipsisVertical, Footprints } from '../ui/icons';
import { StepBadge, cx } from './ui';
import type { Itinerary, Stop } from '../types';
import { addDays, fmtLong, parseISO } from '../lib/dates';
import { legText } from '../lib/itinerary';
import { Btn, Div, H2, Li, Ol, P, Section, Span } from '../ui/prim';

/** Une étape du programme : pastille, heure, titre et détail, puce éventuelle et menu ⋮. */
export function StopRow({ n, stop, onMenu, testId = 'stop' }: { n: number; stop: Stop; onMenu?: () => void; testId?: string }) {
  return (
    <Div data-testid={testId} className="flex items-start gap-3 border-t border-trait py-3">
      <StepBadge n={n} /><Span className="w-11 pt-0.5 text-[13px] font-bold">{stop.time}</Span>
      <Span className="min-w-0 flex-1"><Span className="t-h3 block text-[15px]">{stop.title}</Span><Span className="t-small block text-muted">{stop.sub}</Span></Span>
      {stop.tag && <Span className="rounded bg-vert px-2 py-0.5 text-[10px] font-bold">{stop.tag}</Span>}
      {onMenu && <Btn data-testid="stop-menu" aria-label={`Options pour ${stop.title}`} onClick={onMenu} className="-mr-1 h-7 w-7 items-center justify-center"><EllipsisVertical size={18} /></Btn>}
    </Div>
  );
}

/**
 * Sélecteur de jour + liste des étapes, avec le trajet entre deux étapes quand il est connu.
 * Si `onLeg` est fourni, le trajet est cliquable (choix du mode de déplacement) ; si `onMenu` l'est, chaque étape a son menu ⋮.
 */
export default function DayProgram({ it, day, onDay, onLeg, onMenu }: { it: Itinerary; day: number; onDay: (d: number) => void; onLeg?: (a: Stop, b: Stop) => void; onMenu?: (day: number, s: Stop) => void }) {
  const stops = it.days[day] ?? [];
  const date = addDays(parseISO(it.startDate), day);
  return (
    <Section>
      <Div role="tablist" aria-label="Jours du voyage" className="-mx-5 flex shrink-0 gap-2 overflow-x-auto px-5 pb-3">
        {it.days.map((_, i) => (
          <Btn key={i} role="tab" aria-selected={i === day} onClick={() => onDay(i)} data-testid={`day-${i + 1}`}
            className={cx('shrink-0 rounded-md px-3 py-1.5', i === day ? 'bg-brun' : 'bg-sable')}><Span className={cx('text-[12px] font-bold', i === day && 'text-white')}>Jour {i + 1}</Span></Btn>
        ))}
      </Div>
      <Div className="flex items-baseline justify-between"><H2 data-testid="day-title" className="t-section">{fmtLong(date)}</H2><Span className="t-small text-muted">{stops.length} étape{stops.length > 1 ? 's' : ''}</Span></Div>
      {stops.length === 0 && <P className="t-body mt-3 text-muted">Aucune activité prévue pour cette journée.</P>}
      <Ol className="mt-2">
        {stops.map((s, i) => {
          const next = stops[i + 1];
          const leg = next ? legText(it, s, next) : null;
          const body = <><Footprints size={13} /><Span className="text-[11px] font-medium">{leg}</Span></>;
          const cls = 'my-1 w-full items-center justify-center gap-1.5 rounded-md bg-sable py-2';
          return (
            <Li key={s.id}>
              <StopRow n={i + 1} stop={s} onMenu={onMenu ? () => onMenu(day, s) : undefined} />
              {leg && next && (onLeg
                ? <Btn data-testid="leg" aria-label={`Trajet : ${leg}. Changer le mode de déplacement`} onClick={() => onLeg(s, next)} className={cx('flex', cls)}>{body}</Btn>
                : <Div data-testid="leg" className={cx('flex', cls)}>{body}</Div>)}
            </Li>
          );
        })}
      </Ol>
    </Section>
  );
}
