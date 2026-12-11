import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from '../ui/router';
import { Plus, Search } from '../ui/icons';
import { Button, Field, Footer, Header, ListRow, PickerSheet } from '../components/ui';
import { tripTemplate } from '../api/mockApi';
import { buildManualItinerary, uid } from '../lib/itinerary';
import { StopRow } from '../components/DayProgram';
import StopMenu, { type MenuTarget } from '../components/StopMenu';
import { useStore } from '../state/store';
import { addDays, fmtLong, fmtRange, parseISO } from '../lib/dates';
import { Btn, Div, H2, Label, Li, Ol, P, Section, Span } from '../ui/prim';
import { Inp, Textarea } from '../ui/inputs';

/** « Mon itinéraire » (création sans Vibi) : une journée à la fois, étapes avec menu ⋮, ajout d'activité ou de temps libre. */
export function ManualProgram() {
  const nav = useNavigate();
  const { draft, saveItinerary, showToast } = useStore();
  const [day, setDay] = useState(0);
  const [pick, setPick] = useState(false);
  const [menu, setMenu] = useState<MenuTarget | null>(null);
  const total = draft.days.reduce((n, d) => n + d.length, 0);
  const stops = draft.days[day] ?? [];
  const dayLabel = (i: number) => `Jour ${i + 1} · ${fmtLong(addDays(parseISO(draft.startDate), i))}`;
  const save = () => {
    if (total === 0) return showToast('Ajoute au moins une activité avant d’enregistrer.');
    saveItinerary(buildManualItinerary(draft));
    nav('/trip-saved');
  };
  return (
    <>
      <Header title="Mon itinéraire" subtitle={`${draft.destination} · ${fmtRange(parseISO(draft.startDate), parseISO(draft.endDate))}`} onBack={() => nav('/create/choice')} />
      <Div className="px-5 pb-4">
        <Field label="Jour du voyage" value={dayLabel(day)} onClick={() => setPick(true)} />
        <Section data-testid={`manual-day-${day + 1}`} className="mt-3">
          {stops.length > 0 && <Div className="mb-1 flex justify-end"><Btn data-testid="edit-program" onClick={() => nav(`/modify?src=draft&day=${day}`)} className="rounded-md bg-sable px-3 py-1.5"><Span className="text-[12px] font-bold">Modifier</Span></Btn></Div>}
          {stops.length === 0 && <P className="t-body my-3 text-muted">Aucune activité prévue pour cette journée.</P>}
          <Ol>{stops.map((s, i) => <Li key={s.id}><StopRow n={i + 1} stop={s} onMenu={() => setMenu({ day, stop: s })} /></Li>)}</Ol>
          <Btn data-testid={`add-activity-${day + 1}`} onClick={() => nav(`/manual/add?day=${day}`)} className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-sable"><Plus size={14} /><Span className="text-[13px] font-bold">Ajouter une activité</Span></Btn>
        </Section>
      </Div>
      <Div className="flex-1" />
      <Footer>
        <Button onClick={() => nav(`/manual/free?day=${day}`)}>Ajouter du temps libre</Button>
        <Button data-testid="validate" onClick={save}>Enregistrer le voyage</Button>
      </Footer>
      <PickerSheet open={pick} onClose={() => setPick(false)} title="Jour du voyage" options={draft.days.map((_, i) => ({ label: dayLabel(i), value: String(i) }))} value={String(day)} onPick={(v) => setDay(Number(v))} />
      <StopMenu src="draft" target={menu} onClose={() => setMenu(null)} />
    </>
  );
}

/** Choix d'une activité à ajouter à une journée. */
export function ManualAdd() {
  const nav = useNavigate();
  const sp = useSearchParams()[0];
  const { draft } = useStore();
  const day = Math.min(Math.max(Number(sp.get('day') ?? 0) || 0, 0), draft.days.length - 1);
  const [q, setQ] = useState('');
  const list = tripTemplate.suggestions.filter(([n]) => n.toLowerCase().includes(q.toLowerCase()));
  const go = (name: string, sub: string) => nav(`/manual/form?day=${day}&name=${encodeURIComponent(name)}&sub=${encodeURIComponent(sub)}`);
  return (
    <>
      <Header title="Ajouter une activité" subtitle={`${draft.destination} · ${fmtLong(addDays(parseISO(draft.startDate), day))}`} onBack={() => nav('/manual/program')} />
      <Div className="px-5 pb-6">
        <Label className="flex min-h-11 items-center gap-2 rounded-lg bg-sable px-3"><Search size={18} /><Inp value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une activité…" aria-label="Rechercher une activité" className="t-body flex-1 bg-transparent text-[15px] focus:outline-none" /></Label>
        <H2 className="t-section mb-3 mt-5">Suggestions à Rome</H2>
        <Div className="flex flex-col gap-2">
          {q.trim() && <ListRow title={`Ajouter « ${q.trim()} »`} sub="Activité personnalisée" onClick={() => go(q.trim(), 'Activité personnalisée')} />}
          {list.map(([name, sub, image]) => <ListRow key={name} testId="suggestion" src={image} title={name} sub={sub} onClick={() => go(name, sub)} />)}
        </Div>
      </Div>
    </>
  );
}

/** Heure, durée et note de l'activité choisie. */
export function ManualActivityForm() {
  const nav = useNavigate();
  const sp = useSearchParams()[0];
  const { draft, addDraftStop } = useStore();
  const name = sp.get('name') ?? '';
  const sub = sp.get('sub') ?? '';
  const [day, setDay] = useState(Math.min(Math.max(Number(sp.get('day') ?? 0) || 0, 0), draft.days.length - 1));
  const [time, setTime] = useState('09:00');
  const [duration, setDuration] = useState('2 h');
  const [note, setNote] = useState('');
  const [pick, setPick] = useState(false);
  if (!name) return <Navigate to="/manual/program" replace />;
  const add = () => {
    addDraftStop(day, { id: uid(), time, title: name, sub: `${sub.split(' · ')[0]} · ${duration}${note.trim() ? ` · ${note.trim()}` : ''}` });
    nav('/manual/program', { replace: true });
  };
  return (
    <>
      <Header title="Ajouter une activité" subtitle={`${draft.destination} · ${fmtLong(addDays(parseISO(draft.startDate), day))}`} onBack={() => nav(-1)} />
      <Div className="flex flex-col gap-2.5 px-5 pb-4">
        <Field label="Activité" value={name} />
        <Field label="Jour" value={fmtLong(addDays(parseISO(draft.startDate), day))} onClick={() => setPick(true)} />
        <Field label="Heure"><Inp type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Heure" className="t-body mt-0.5 block w-full bg-transparent focus:outline-none" /></Field>
        <Field label="Durée"><Inp value={duration} onChange={(e) => setDuration(e.target.value)} aria-label="Durée" className="t-body mt-0.5 block w-full bg-transparent focus:outline-none" /></Field>
        <Field label="Note facultative"><Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Ajouter une note…" aria-label="Note facultative" className="t-body mt-0.5 block w-full resize-none bg-transparent focus:outline-none" /></Field>
      </Div>
      <Div className="flex-1" />
      <Footer><Button data-testid="add" disabled={!time} onClick={add}>Ajouter</Button></Footer>
      <PickerSheet open={pick} onClose={() => setPick(false)} title="Jour" options={draft.days.map((_, i) => ({ label: fmtLong(addDays(parseISO(draft.startDate), i)), value: String(i) }))} value={String(day)} onPick={(v) => setDay(Number(v))} />
    </>
  );
}

/** Temps libre : un créneau pour ses propres activités. */
export function ManualFree() {
  const nav = useNavigate();
  const sp = useSearchParams()[0];
  const { draft, addDraftStop } = useStore();
  const [day, setDay] = useState(Math.min(Math.max(Number(sp.get('day') ?? 0) || 0, 0), draft.days.length - 1));
  const [title, setTitle] = useState('');
  const [start, setStart] = useState('12:00');
  const [end, setEnd] = useState('14:00');
  const [pick, setPick] = useState(false);
  const ok = !!start && !!end && end > start;
  return (
    <>
      <Header title="Ajouter du temps libre" subtitle="Un créneau pour tes propres activités" onBack={() => nav('/manual/program')} />
      <Div className="flex flex-col gap-2.5 px-5 pb-4">
        <Field label="Titre facultatif"><Inp value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Déjeuner chez des amis" aria-label="Titre" className="t-body mt-0.5 block w-full bg-transparent focus:outline-none" /></Field>
        <Field label="Jour" value={fmtLong(addDays(parseISO(draft.startDate), day))} onClick={() => setPick(true)} />
        <Field label="Début"><Inp type="time" value={start} onChange={(e) => setStart(e.target.value)} aria-label="Début" className="t-body mt-0.5 block w-full bg-transparent focus:outline-none" /></Field>
        <Field label="Fin"><Inp type="time" value={end} onChange={(e) => setEnd(e.target.value)} aria-label="Fin" className="t-body mt-0.5 block w-full bg-transparent focus:outline-none" /></Field>
        {!ok && <P className="t-small text-rouille">L’heure de fin doit être après le début.</P>}
      </Div>
      <Div className="flex-1" />
      <Footer><Button disabled={!ok} onClick={() => { addDraftStop(day, { id: uid(), time: start, title: title.trim() || 'Temps libre', sub: `${start}–${end} · Temps libre` }); nav('/manual/program', { replace: true }); }}>Ajouter au programme</Button></Footer>
      <PickerSheet open={pick} onClose={() => setPick(false)} title="Jour" options={draft.days.map((_, i) => ({ label: fmtLong(addDays(parseISO(draft.startDate), i)), value: String(i) }))} value={String(day)} onPick={(v) => setDay(Number(v))} />
    </>
  );
}
