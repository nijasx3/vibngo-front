import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from '../ui/router';
import { Button, Field, Footer, Header, PickerSheet } from '../components/ui';
import { useSource } from '../state/source';
import { useStore } from '../state/store';
import { DURATIONS, durationOf, editStop, fmtDuration } from '../lib/stops';
import { removeStop } from '../lib/itinerary';
import { addDays, fmtLong, parseISO } from '../lib/dates';
import { Div } from '../ui/prim';
import { Inp, Textarea } from '../ui/inputs';

/** « Modifier l'activité » : jour, heure, durée et note d'une étape existante (ouvert depuis le menu ⋮ → Reporter / Retarder). */
export default function ActivityEdit() {
  const nav = useNavigate();
  const sp = useSearchParams()[0];
  const src = sp.get('src') ?? 'trip';
  const id = sp.get('id') ?? '';
  const focus = sp.get('focus');
  const di0 = Number(sp.get('day') ?? 0) || 0;
  const info = useSource(src);
  const showToast = useStore((s) => s.showToast);
  const stop = info?.days[di0]?.find((s) => s.id === id);
  const [day, setDay] = useState(di0);
  const [time, setTime] = useState(stop?.time ?? '09:00');
  const [duration, setDuration] = useState<number>(stop ? durationOf(stop) ?? 60 : 60);
  const [note, setNote] = useState(stop?.note ?? '');
  const [pick, setPick] = useState<null | 'day' | 'duration'>(null);
  if (!info || !stop) return <Navigate to="/home" replace />;
  const date = (i: number) => fmtLong(addDays(parseISO(info.startDate), i));
  const save = () => {
    const ok = info.apply((x) => editStop(x, di0, id, { day, time, duration, note }));
    if (ok) { showToast('Activité modifiée'); nav(info.back, { replace: true }); }
  };
  const remove = () => { info.apply((x) => ({ days: removeStop(x as never, di0, id).days })); showToast('Activité retirée'); nav(info.back, { replace: true }); };
  return (
    <>
      <Header title="Modifier l’activité" subtitle={`${info.destination} · ${date(di0)}`} onBack={() => nav(-1)} />
      <Div className="flex flex-col gap-2.5 px-5 pb-4">
        <Field label="Activité" value={stop.title} />
        <Field accent={focus === 'day'} label="Jour" value={date(day)} onClick={() => setPick('day')} />
        <Field accent={focus === 'time'} label="Heure"><Inp type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Heure" data-testid="edit-time" className="t-body mt-0.5 block w-full bg-transparent" /></Field>
        <Field label="Durée" value={fmtDuration(duration)} onClick={() => setPick('duration')} />
        <Field label="Note facultative"><Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Ajouter une note…" aria-label="Note facultative" className="t-body mt-0.5 block w-full bg-transparent" /></Field>
      </Div>
      <Div className="flex-1" />
      <Footer>
        <Button variant="light" stripe={false} data-testid="edit-remove" onClick={remove}>Retirer</Button>
        <Button data-testid="edit-save" disabled={!time} onClick={save}>Enregistrer</Button>
      </Footer>
      <PickerSheet open={pick === 'day'} onClose={() => setPick(null)} title="Jour" options={info.days.map((_, i) => ({ label: date(i), value: String(i) }))} value={String(day)} onPick={(v) => setDay(Number(v))} />
      <PickerSheet open={pick === 'duration'} onClose={() => setPick(null)} title="Durée" options={DURATIONS.map((m) => ({ label: fmtDuration(m), value: String(m) }))} value={String(duration)} onPick={(v) => setDuration(Number(v))} />
    </>
  );
}
