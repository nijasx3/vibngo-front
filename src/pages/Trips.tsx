import { useState } from 'react';
import { useNavigate } from '../ui/router';
import { Button, Empty, Header, PhotoCard } from '../components/ui';
import { useStore } from '../state/store';
import { dayIndex } from '../lib/itinerary';
import { fmtRange, parseISO } from '../lib/dates';
import { Btn, Div, Span } from '../ui/prim';

export { upcomingTrips, type UpcomingTrip } from '../lib/upcoming';
import { upcomingTrips } from '../lib/upcoming';

export default function Trips() {
  const nav = useNavigate();
  const it = useStore((s) => s.user!.current_itinerary);
  if (!it) {
    return (
      <>
        <Header title="Mes voyages" back={false} />
        <Empty title="Aucun voyage enregistré" text="Retrouve ici tes séjours et les itinéraires que tu enregistres."><Button onClick={() => nav('/create')}>Créer un itinéraire</Button></Empty>
      </>
    );
  }
  const ongoing = dayIndex(it) >= 0;
  const upcoming = upcomingTrips(it.startDate);
  const items = [
    { id: 'current', title: it.destination, image: 'rome.jpg', status: ongoing ? 'En cours' : 'À venir', start: it.startDate, end: it.endDate, to: '/trip', testId: 'trip-card' },
    ...upcoming.map((u) => ({ id: u.id, title: u.title, image: u.image, status: 'À venir', start: u.start, end: u.end, to: u.detail ? `/upcoming/${u.id}` : '/soon?page=trip', testId: 'upcoming-card' })),
  ];
  return <TripList items={items} />;
}

interface TripItem { id: string; title: string; image: string; status: string; start: string; end: string; to: string; testId: string }

/** Liste des voyages : la carte sélectionnée s'ouvre (photo + « Ouvrir le voyage »), les autres restent compactes. */
function TripList({ items }: { items: TripItem[] }) {
  const nav = useNavigate();
  const [sel, setSel] = useState('current');
  return (
    <>
      <Header title="Mes voyages" back={false} />
      <Div data-testid="upcoming" className="flex flex-col gap-3 px-5 pb-6">
        {items.map((t) => {
          const on = sel === t.id;
          const sub = `${t.status} · ${fmtRange(parseISO(t.start), parseISO(t.end))}`;
          return (
            <Div key={t.id} data-testid={t.testId}>
              <PhotoCard src={t.image} title={t.title} sub={sub} height={on ? 'h-[130px]' : 'h-[64px]'} onClick={() => setSel(t.id)} />
              {on && <Btn data-testid="open-trip" onClick={() => nav(t.to)} className="mt-2 min-h-12 w-full items-center justify-center rounded-lg border-2 border-brun"><Span className="text-[15px] font-bold">Ouvrir le voyage</Span></Btn>}
            </Div>
          );
        })}
      </Div>
    </>
  );
}
