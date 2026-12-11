import { Navigate, useNavigate, useParams } from '../ui/router';
import { ChevronRight, FileText, ShieldCheck, Smartphone } from '../ui/icons';
import { Header, PhotoCard } from '../components/ui';
import { StopRow } from '../components/DayProgram';
import StopMenu, { type MenuTarget } from '../components/StopMenu';
import { useSource } from '../state/source';
import { useState } from 'react';
import { useStore } from '../state/store';
import { tripTemplate } from '../api/mockApi';
import { upcomingTrips } from './Trips';
import { fmtDayMonth, fmtRange, parseISO } from '../lib/dates';
import { Btn, Div, H2, Li, Ol, P, Span, Ul } from '../ui/prim';

const ICONS = [FileText, ShieldCheck, Smartphone];

/** Voyage à venir d’exemple (Tokyo) : préparatifs et premier jour. Données du design, non modifiables. */
export default function Upcoming() {
  const nav = useNavigate();
  const { id } = useParams();
  const it = useStore((s) => s.user!.current_itinerary);
  const showToast = useStore((s) => s.showToast);
  const src = `upcoming:${id}`;
  const info = useSource(src);
  const [menu, setMenu] = useState<MenuTarget | null>(null);
  const trip = it ? upcomingTrips(it.startDate).find((u) => u.id === id && u.detail) : undefined;
  if (!trip) return <Navigate to="/trips" replace />;
  const T = tripTemplate.tokyo;
  return (
    <>
      <Header title={`Voyage à ${trip.title.split(',')[0]}`} onBack={() => nav('/trips')} />
      <Div className="px-5 pb-6">
        <PhotoCard src={trip.image} title={trip.title} sub={fmtRange(parseISO(trip.start), parseISO(trip.end))} height="h-[110px]" />
        <P className="mt-3"><Span className="rounded bg-sable px-2.5 py-1 text-[11px] font-bold">À VENIR</Span></P>
        <H2 className="t-section mt-5">Avant le départ</H2>
        <Ul className="mt-1">{T.before.map(([a, b], i) => {
          const Icon = ICONS[i];
          return <Li key={a}><Btn onClick={() => showToast('Disponible dans une prochaine version du prototype')} className="flex w-full items-center gap-3 border-t border-trait py-3 text-left"><Icon size={18} /><Span className="flex-1 text-[14px] font-bold">{a}</Span><Span className="t-small flex items-center gap-1 text-muted">{b}<ChevronRight size={14} /></Span></Btn></Li>;
        })}</Ul>
        <Div className="mt-5 flex items-center justify-between"><H2 className="t-section">Itinéraire du {fmtDayMonth(parseISO(trip.start))}</H2>
          <Btn data-testid="edit-program" onClick={() => nav(`/modify?src=${encodeURIComponent(src)}&day=0`)} className="rounded-md bg-sable px-3 py-1.5"><Span className="text-[12px] font-bold">Modifier</Span></Btn></Div>
        <Ol className="mt-2">{(info?.days[0] ?? []).map((s, i) => <Li key={s.id}><StopRow n={i + 1} stop={s} onMenu={() => setMenu({ day: 0, stop: s })} /></Li>)}</Ol>
      </Div>
      <StopMenu src={src} target={menu} onClose={() => setMenu(null)} />
    </>
  );
}
