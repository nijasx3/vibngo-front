import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from '../ui/router';
import { Button, Footer, Header, StepBadge } from '../components/ui';
import DragList from '../components/DragList';
import { useSource } from '../state/source';
import { useStore } from '../state/store';
import { reorderStops } from '../lib/stops';
import { addDays, fmtLong, parseISO } from '../lib/dates';
import type { Stop } from '../types';
import { Div, H2, P, Span } from '../ui/prim';

/** « Modifier l'itinéraire » : réorganiser les étapes d'une journée par glisser-déposer (poignée à droite). */
export default function Modify() {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const src = sp.get('src') ?? (sp.get('from') === 'trip' ? 'trip' : 'proposal');
  const info = useSource(src);
  const showToast = useStore((s) => s.showToast);
  const di = Math.min(Math.max(Number(sp.get('day') ?? 0) || 0, 0), (info?.days.length ?? 1) - 1);
  const [work, setWork] = useState<Stop[] | null>(() => info?.days[di] ?? null);
  const [note, setNote] = useState('');
  if (!info || !work) return <Navigate to="/create" replace />;
  const onMove = (from: number, to: number) => {
    setNote(`« ${work[from].title} » passe ${to < from ? 'avant' : 'après'} « ${work[to].title} ».`);
    setWork(reorderStops(work, from, to));
  };
  const apply = () => {
    info.apply((x) => ({ days: x.days.map((d, i) => (i === di ? work : d)) }));
    showToast('Programme mis à jour');
    nav(info.back, { replace: true });
  };
  return (
    <>
      <Header title="Modifier l’itinéraire" subtitle={`${info.destination} · ${fmtLong(addDays(parseISO(info.startDate), di))}`} onBack={() => nav(info.back)} />
      <Div className="px-5 pb-4">
        <H2 className="t-section">Réorganiser les étapes</H2>
        <P className="t-label mt-4 text-[10px]">Glisser-déposer</P>
        <P className="t-body mb-3 mt-0.5">Maintiens une poignée, puis déplace l’étape.</P>
        {work.length === 0 && <P className="t-body text-muted">Aucune étape à modifier.</P>}
        <DragList items={work} onMove={onMove} render={(s, i) => (
          <>
            <StepBadge n={i + 1} /><Span className="w-11 text-[13px] font-bold">{s.time}</Span>
            <Span className="min-w-0 flex-1"><Span numberOfLines={1} className="t-h3 block truncate text-[14px]">{s.title}</Span><Span className="t-small block truncate text-muted">{s.sub}</Span></Span>
          </>
        )} />
        {note && <P role="status" data-testid="move-note" className="t-body mt-4">{note}</P>}
      </Div>
      <Div className="flex-1" />
      <Footer><Button data-testid="apply" onClick={apply}>Appliquer</Button></Footer>
    </>
  );
}
