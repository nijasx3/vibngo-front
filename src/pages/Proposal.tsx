import { useState } from 'react';
import { Navigate, useNavigate } from '../ui/router';
import { ChevronRight } from '../ui/icons';
import { Button, Footer, Header, PhotoCard } from '../components/ui';
import DayProgram from '../components/DayProgram';
import StopMenu, { type MenuTarget } from '../components/StopMenu';
import { useStore } from '../state/store';
import { fmtRange, parseISO } from '../lib/dates';
import { Btn, Div, P, Span } from '../ui/prim';

/** « Ton itinéraire à Rome » proposé par Vibi, à modifier puis enregistrer. */
export default function Proposal() {
  const nav = useNavigate();
  const { proposal: it, proposalEdit: edit, saveItinerary, startVibiEdit, clearVibiEdit, showToast } = useStore();
  const [day, setDay] = useState(edit?.day ?? 0);
  const [menu, setMenu] = useState<MenuTarget | null>(null);
  if (!it) return <Navigate to="/create" replace />;
  const range = fmtRange(parseISO(it.startDate), parseISO(it.endDate));
  return (
    <>
      <Header title="Ton itinéraire à Rome" subtitle={`Proposé par Vibi · ${range}`} onBack={() => nav(edit ? '/vibi' : '/create')} />
      <Div className="px-5 pb-4">
        <PhotoCard src="rome.jpg" title={it.destination} sub={`7 nuits · ${it.travelers} voyageurs`} height="h-[110px]" />
        {edit && <P data-testid="vibi-note" role="status" className="t-small mt-3 rounded-lg border-l-[3px] border-orange bg-sable px-3 py-2 font-bold">{edit.note}</P>}
        <Btn onClick={() => nav('/transport')} className="mt-3 flex w-full items-center justify-between rounded-lg bg-sable px-4 py-3 text-left"><Span><Span className="t-small block text-muted">Budget estimé · {it.budget}</Span><Span className="t-h3 text-[14px]">Transport et séjour</Span></Span><ChevronRight size={18} /></Btn>
        <Div className="mt-4"><DayProgram it={it} day={day} onDay={setDay} onMenu={(d, stop) => setMenu({ day: d, stop })} /></Div>
        <Btn data-testid="modify-program" onClick={() => { if (edit) startVibiEdit(it, edit.note, day); nav(`/modify?day=${day}&from=proposal`); }} className="mt-3 flex w-full items-center justify-between rounded-lg bg-sable px-4 py-3 text-left text-[14px] font-bold">Modifier l’itinéraire<ChevronRight size={18} /></Btn>
      </Div>
      <Div className="flex-1" />
      <StopMenu src="proposal" target={menu} onClose={() => setMenu(null)} />
      <Footer>{edit
        ? <Button data-testid="validate" onClick={() => { saveItinerary(it); clearVibiEdit(); showToast('Itinéraire mis à jour'); nav('/trip', { replace: true }); }}>Enregistrer</Button>
        : <Button data-testid="validate" onClick={() => { saveItinerary(it); nav('/trip-saved'); }}>Enregistrer le voyage</Button>}</Footer>
    </>
  );
}
