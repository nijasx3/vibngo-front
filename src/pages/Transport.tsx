import { Navigate, useNavigate, useSearchParams } from '../ui/router';
import { Button, Footer, Header } from '../components/ui';
import { useStore } from '../state/store';
import { fmtDayMonth, parseISO } from '../lib/dates';
import { Div, H2 } from '../ui/prim';

export default function Transport() {
  const nav = useNavigate();
  const from = useSearchParams()[0].get('from') === 'trip' ? 'trip' : 'proposal';
  const { proposal, user } = useStore();
  const it = from === 'trip' ? user?.current_itinerary : proposal;
  if (!it) return <Navigate to="/create" replace />;
  const block = (label: string, value: string) => <Div className="rounded-lg bg-sable px-4 py-3"><Div className="t-label">{label}</Div><Div className="t-body mt-0.5 text-muted">{value}</Div></Div>;
  return (
    <>
      <Header title="Transport et séjour" subtitle={it.source === 'vibi' ? `Proposé par Vibi · ${fmtDayMonth(parseISO(it.startDate))} → ${fmtDayMonth(parseISO(it.endDate))}` : undefined} onBack={() => nav(from === 'trip' ? '/trip' : '/proposal')} />
      <Div className="flex flex-col gap-2 px-5 pb-4">
        <H2 className="t-section mt-1">Transport aller-retour</H2>
        {block(`Aller · ${fmtDayMonth(parseISO(it.startDate))}`, it.transportOut)}
        {block(`Retour · ${fmtDayMonth(parseISO(it.endDate))}`, it.transportBack)}
        <H2 className="t-section mt-4">Hébergement</H2>
        {block('À proximité du programme', it.lodging)}
        <H2 className="t-section mt-4">Restauration</H2>
        {block('Sur ton parcours · Jour 1', it.days[0]?.find((s) => s.sub.startsWith('Déjeuner'))?.title ? `Déjeuner chez ${it.days[0].find((s) => s.sub.startsWith('Déjeuner'))!.title.replace(' Restaurant', '')}` : 'À organiser')}
      </Div>
      <Div className="flex-1" />
      <Footer><Button onClick={() => nav(from === 'trip' ? '/trip' : '/proposal')}>Retour au programme</Button></Footer>
    </>
  );
}
