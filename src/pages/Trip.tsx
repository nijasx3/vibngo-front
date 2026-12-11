import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from '../ui/router';
import { ChevronRight } from '../ui/icons';
import { Button, Footer, Header, PhotoCard, cx } from '../components/ui';
import DayProgram from '../components/DayProgram';
import StopMenu, { type MenuTarget } from '../components/StopMenu';
import { useStore } from '../state/store';
import { dayIndex, tripSub } from '../lib/itinerary';
import { addDays, fmtDayMonth, parseISO } from '../lib/dates';
import { Btn, Div, H2, Span } from '../ui/prim';

/** Pastilles de navigation d’un voyage : statut puis Carte / Réservations / Collaborer. */
export function TripTabs({ ongoing, day = 0 }: { ongoing: boolean; day?: number }) {
  const nav = useNavigate();
  const pill = 'rounded-md bg-sable px-3 py-1.5 text-[13px] font-bold';
  return (
    <Div className="mt-3 flex items-center gap-2">
      <Span data-testid="trip-status" className={cx('mr-1 rounded px-2.5 py-1 text-[11px] font-bold', ongoing ? 'bg-vert' : 'bg-sable')}>{ongoing ? 'EN COURS' : 'À VENIR'}</Span>
      <Btn className={pill} onClick={() => nav(`/trip/map?day=${day}`)}>Carte</Btn>
      <Btn className={pill} onClick={() => nav('/trip/bookings')}>Réservations</Btn>
      <Btn className={pill} onClick={() => nav('/trip/collaborate')}>Collaborer</Btn>
    </Div>
  );
}

/** Voyage enregistré : consultation du programme jour par jour. */
export default function Trip() {
  const nav = useNavigate();
  const it = useStore((s) => s.user!.current_itinerary);
  const q = useSearchParams()[0];
  const [day, setDay] = useState(() => {
    const d = Number(q.get('day'));
    if (it && q.has('day') && Number.isInteger(d)) return Math.min(Math.max(d, 0), it.days.length - 1);
    return it ? Math.min(Math.max(dayIndex(it), 0), it.days.length - 1) : 0;
  });
  const [menu, setMenu] = useState<MenuTarget | null>(null);
  if (!it) return <Navigate to="/trips" replace />;
  const ongoing = dayIndex(it) >= 0;
  return (
    <>
      <Header title={`Voyage à ${it.destination.split(',')[0]}`} onBack={() => nav('/trips')} />
      <Div className="px-5 pb-4">
        <PhotoCard src="rome.jpg" title={it.destination} sub={tripSub(it)} height="h-[110px]" />
        <TripTabs ongoing={ongoing} day={day} />
        <Div className="mt-4 flex items-center justify-between"><H2 className="t-label text-[12px]">Programme · {fmtDayMonth(addDays(parseISO(it.startDate), day))}</H2>
          <Btn data-testid="edit-program" onClick={() => nav(`/modify?day=${day}&from=trip`)} className="rounded-md bg-sable px-3 py-1.5 text-[12px] font-bold">Modifier</Btn></Div>
        <Div className="mt-2"><DayProgram it={it} day={day} onDay={setDay} onLeg={(a, b) => nav(`/leg?day=${day}&a=${a.id}&b=${b.id}`)} onMenu={(d, stop) => setMenu({ day: d, stop })} /></Div>
        <Btn onClick={() => nav('/transport?from=trip')} className="mt-4 flex w-full items-center justify-between rounded-lg bg-sable px-4 py-3 text-left"><Span className="t-h3 text-[14px]">Transport et séjour</Span><ChevronRight size={18} /></Btn>
      </Div>
      <Div className="flex-1" />
      <StopMenu src="trip" target={menu} onClose={() => setMenu(null)} />
      <Footer><Button data-testid="open-carnet" onClick={() => nav('/carnet')}>Ouvrir le carnet</Button></Footer>
    </>
  );
}
