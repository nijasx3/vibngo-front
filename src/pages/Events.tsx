import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Field, Footer, Header, Toggle, TopBar } from '../components/ui';
import { placeById } from '../api/mockApi';
import { useStore } from '../state/store';
import { fmtHour, participantsLabel } from '../lib/events';
import { diffDays, iso, parseISO, today } from '../lib/dates';
import { uid } from '../lib/itinerary';
import type { EventItem } from '../types';

const qs = (n: number, mine: boolean) => { const p = new URLSearchParams(); if (n) p.set('n', String(n)); if (mine) p.set('mine', '1'); return p.toString(); };
const read = (sp: URLSearchParams) => ({ n: Math.min(5, Math.max(0, Number(sp.get('n') ?? 0) || 0)), mine: sp.get('mine') === '1' });

/** Filtres événements : nombre de participants, limiter à mon voyage. */
export function EventFilters() {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const { n, mine } = read(sp);
  const hasTrip = useStore((s) => !!s.user?.current_itinerary);
  const showToast = useStore((s) => s.showToast);
  const setMine = (v: boolean) => { if (v && !hasTrip) { showToast('Aucun voyage en cours : crée ou enregistre un voyage d’abord.'); return; } nav(`/events/filters?${qs(n, v)}`, { replace: true }); };
  return (
    <>
      <TopBar />
      <Header title="Filtres événements" subtitle="Précise ta recherche." onBack={() => nav(`/explore?tab=Événements&${qs(n, mine)}`, { replace: true })} />
      <div className="flex flex-col gap-3 px-5">
        <Field label="Nombre de participants" value={participantsLabel(n)} onClick={() => nav(`/events/participants?${qs(n, mine)}`)} />
        <div className="flex items-center gap-3 rounded-lg bg-sable px-4 py-3">
          <span className="min-w-0 flex-1"><span className="t-label block">Voyage en cours</span><span className="t-body mt-0.5 block">Limiter les résultats à mon voyage</span></span>
          <Toggle checked={mine} onChange={setMine} label="Limiter les résultats à mon voyage" />
        </div>
      </div>
      <div className="flex-1" />
      <Footer><Button data-testid="see-events" onClick={() => nav(`/explore?tab=Événements&${qs(n, mine)}`, { replace: true })}>Voir les résultats</Button></Footer>
    </>
  );
}

/** Nombre de places nécessaires (choix unique). */
export function EventParticipants() {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const { n, mine } = read(sp);
  const back = (v: number) => nav(`/events/filters?${qs(v, mine)}`, { replace: true });
  return (
    <>
      <TopBar />
      <Header title="Participants" subtitle="Nombre de places nécessaires" onBack={() => back(n)} />
      <ul className="flex flex-col gap-3 px-5 pb-6">
        {[0, 1, 2, 3, 4, 5].map((v) => (
          <li key={v}>
            <button data-testid={`participants-${v}`} aria-pressed={n === v} onClick={() => back(v)} className={`w-full rounded-lg bg-sable px-4 pb-5 pt-3 text-left ${n === v ? 'border-l-[3px] border-orange' : ''}`}>
              <span className="t-label block">{participantsLabel(v)}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Créer un événement (depuis la fiche d'un lieu). */
export function EventNew() {
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const place = placeById(sp.get('place') ?? '');
  const { user, addEvent } = useStore();
  const [f, setF] = useState({ title: '', meeting: '', date: '', hour: '', seats: '', about: '' });
  const [tried, setTried] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));
  const seats = Number(f.seats);
  const errors: Partial<Record<keyof typeof f, string>> = {};
  if (!f.title.trim()) errors.title = 'Donne un titre à ton événement.';
  if (!f.meeting.trim()) errors.meeting = 'Indique le lieu de rendez-vous.';
  if (!f.date) errors.date = 'Choisis une date.'; else if (parseISO(f.date) < today()) errors.date = 'La date doit être aujourd’hui ou plus tard.';
  if (!f.hour) errors.hour = 'Choisis une heure.';
  if (!(seats >= 1 && seats <= 99)) errors.seats = 'Indique un nombre de places entre 1 et 99.';
  const publish = () => {
    setTried(true);
    if (Object.keys(errors).length) return;
    const ev: EventItem = {
      id: uid('ev'), title: f.title.trim(), dayOffset: diffDays(parseISO(f.date), today()), date: f.date, city: 'Rome', hour: fmtHour(f.hour),
      image: place?.hero ?? place?.image ?? undefined, organizer: `${user?.name ?? ''} ${user?.lastName ?? ''}`.trim(), seats,
      about: f.about.trim() || undefined, meeting: place?.name ?? f.meeting.trim(), meetingAddress: f.meeting.trim(), own: true,
    };
    addEvent(ev);
    nav(`/event/${ev.id}`, { replace: true });
  };
  const input = 'mt-0.5 w-full bg-transparent text-[14px] focus:outline-none';
  const box = (k: keyof typeof f, label: string, body: React.ReactNode) => (
    <label className={`block rounded-lg bg-sable px-4 py-3 ${tried && errors[k] ? 'border-l-[3px] border-rouille' : ''}`}>
      <span className="t-label block">{label}</span>{body}
      {tried && errors[k] && <span role="alert" className="t-small mt-1 block text-rouille">{errors[k]}</span>}
    </label>
  );
  return (
    <>
      <TopBar />
      <Header title="Créer un événement" />
      <div className="flex flex-col gap-3 px-5 pb-4">
        {box('title', 'Titre', <input value={f.title} onChange={set('title')} placeholder="Ex. Balade au pied du Colisée" aria-label="Titre" className={input} />)}
        {box('meeting', 'Lieu de rendez-vous', <input value={f.meeting} onChange={set('meeting')} placeholder={place ? `Ex. ${place.address}` : 'Ex. Piazza del Colosseo, 1 · Rome'} aria-label="Lieu de rendez-vous" className={input} />)}
        {box('date', 'Date', <input type="date" min={iso(today())} value={f.date} onChange={set('date')} aria-label="Date" className={input} />)}
        {box('hour', 'Heure', <input type="time" value={f.hour} onChange={set('hour')} aria-label="Heure" className={input} />)}
        {box('seats', 'Nombre de places', <input inputMode="numeric" value={f.seats} onChange={(e) => setF((x) => ({ ...x, seats: e.target.value.replace(/\D/g, '').slice(0, 2) }))} placeholder="Ex. 6" aria-label="Nombre de places" className={input} />)}
        {box('about', 'Description', <textarea value={f.about} onChange={set('about')} rows={4} placeholder="Ex. On se retrouve devant le Colisée pour une balade à pied et quelques photos en fin d’après-midi." aria-label="Description" className={`${input} resize-none`} />)}
      </div>
      <div className="flex-1" />
      <Footer><Button data-testid="publish-event" onClick={publish}>Publier l’événement</Button></Footer>
    </>
  );
}
