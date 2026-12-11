import { useNavigate } from '../ui/router';
import { Button, Header, PhotoCard } from '../components/ui';
import { useStore } from '../state/store';
import { fmtRange, parseISO } from '../lib/dates';
import { Div, H2, P } from '../ui/prim';

export default function TripSaved() {
  const nav = useNavigate();
  const it = useStore((s) => s.user!.current_itinerary);
  return (
    <>
      <Header title="Mes voyages" subtitle="Retrouve tes itinéraires et tes carnets." onBack={() => nav('/home')} />
      <Div className="px-5">
        <H2 data-testid="saved-title" className="t-section mt-2">Voyage enregistré</H2>
        <P className="t-small mb-4 mt-1 text-muted">Ton voyage est maintenant dans Mes voyages.</P>
        {it && <PhotoCard src="rome.jpg" title={it.destination} sub={`${fmtRange(parseISO(it.startDate), parseISO(it.endDate))} · ${it.travelers} voyageurs`} />}
      </Div>
      <Div className="flex-1" />
      <Div className="px-5 pb-4 pt-6"><Button onClick={() => nav('/trips')}>Voir mes voyages</Button></Div>
    </>
  );
}
