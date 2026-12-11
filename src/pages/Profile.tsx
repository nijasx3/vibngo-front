import { useNavigate } from 'react-router-dom';
import { Bookmark, ChevronRight, Pencil, Settings, Users } from 'lucide-react';
import { Avatar, Button, Footer, SectionTitle, TopBar } from '../components/ui';
import { TrophyIcon } from './Trophies';
import { finishLabel, levelOf, TROPHIES, trophyById } from '../lib/progress';
import { profileById } from '../api/mockApi';
import { useStore } from '../state/store';
import { dayIndex } from '../lib/itinerary';
import { fmtDayMonth, fmtRange, parseISO } from '../lib/dates';

export default function Profile() {
  const nav = useNavigate();
  const { user, activities, xp, trophies } = useStore();
  if (!user) return null;
  const profile = profileById(user.traveler_type);
  const it = user.current_itinerary;
  const full = `${user.name} ${user.lastName}`.trim();
  const initials = (user.name.slice(0, 1) + (user.lastName.slice(0, 1) || user.name.slice(1, 2))).toUpperCase();
  const lv = levelOf(xp);
  const owned = Object.keys(trophies);
  const shown = [...owned.map((id) => trophyById(id)!), ...TROPHIES.filter((t) => !owned.includes(t.id))].slice(0, 4);
  const status = it ? (dayIndex(it) >= 0 ? 'En cours' : 'À venir') : '';
  return (
    <>
      <TopBar />
      <div className="flex items-center justify-between px-5 pb-2 pt-2"><h1 className="t-title text-[28px]">Mon profil</h1><button aria-label="Paramètres" data-testid="open-settings" onClick={() => nav('/settings')} className="p-2"><Settings size={22} /></button></div>
      <div className="px-5 pb-6">
        <div className="flex items-center gap-4 rounded-xl bg-brun p-5 text-white">
          <span className="relative"><Avatar initials={initials} size={64} /><button aria-label="Modifier mon profil" onClick={() => nav('/profile/edit')} className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-brun bg-white text-brun"><Pencil size={13} /></button></span>
          <div><div className="t-micro text-white/70">Profil voyageur</div><div data-testid="profile-user" className="t-section text-[24px]">{full}</div><div data-testid="profile-type" className="t-small text-[13px] text-white/90">{profile?.name ?? 'Nouveau voyageur'}</div></div>
        </div>
        <div className="mt-4 grid grid-cols-3 divide-x divide-trait text-center">
          {[[it ? 1 : 0, 'Voyages'], [activities.length, 'Activités'], [owned.length, 'Trophées']].map(([n, l]) => <div key={l as string} className="py-2"><div data-testid={`stat-${l}`} className="text-[28px] font-bold leading-none">{n}</div><div className="t-small mt-1 text-muted">{l}</div></div>)}
        </div>

        {xp > 0 && <section data-testid="progression" className="mt-6"><div className="flex items-baseline justify-between"><h2 className="t-section">Progression</h2><span className="t-small font-bold">Niveau {lv.level}</span></div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-trait"><div className="h-full bg-orange" style={{ width: `${Math.max(4, lv.ratio * 100)}%` }} /></div>
          <div className="t-small mt-1 flex justify-between text-[11px]"><span data-testid="xp">{lv.xp} XP</span><span className="text-muted">{lv.next} XP · Niveau {lv.level + 1}</span></div></section>}

        <section className="mt-6"><SectionTitle action="Tout voir" onAction={() => nav('/trophies')}>Trophées</SectionTitle>
          {owned.length === 0
            ? <p className="t-body text-muted">Aucun trophée débloqué pour le moment.</p>
            : <ul data-testid="profile-trophies" className="grid grid-cols-4 gap-2">{shown.map((t) => { const f = trophies[t.id] ?? 'locked'; return <li key={t.id} className="flex flex-col items-center text-center"><TrophyIcon id={t.id} finish={f} size={52} /><span className="t-small mt-0.5 text-[10px] font-bold leading-tight">{t.name}</span><span className="t-small text-[9px] text-muted">{finishLabel(f)}</span></li>; })}</ul>}
        </section>

        <section className="mt-6"><SectionTitle action="Tout voir" onAction={() => nav('/trips')}>Mes voyages</SectionTitle>
          {it
            ? <button data-testid="my-trip" onClick={() => nav('/trip')} className="flex w-full items-center justify-between rounded-lg bg-brun p-4 text-left text-white"><span><span className="t-h3 block text-[20px]">{it.destination.split(',')[0]}</span><span className="t-small text-white/85">{fmtRange(parseISO(it.startDate), parseISO(it.endDate))}</span></span><span className="rounded bg-orange px-2.5 py-1 text-[11px] font-bold">{status}</span></button>
            : <p className="t-body text-muted">Aucun voyage enregistré.</p>}
        </section>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button onClick={() => nav('/saved')} className="rounded-lg bg-sable p-3 text-left"><Bookmark size={18} /><div className="t-h3 mt-2 text-[14px]">Mes sauvegardes</div><div data-testid="saved-count" className="t-small text-muted">{user.like.length} élément{user.like.length > 1 ? 's' : ''}</div></button>
          <button onClick={() => nav('/network')} className="rounded-lg bg-sable p-3 text-left"><Users size={18} /><div className="t-h3 mt-2 text-[14px]">Mon réseau</div><div className="t-small text-muted">{user.friends.length} ami{user.friends.length > 1 ? 's' : ''}</div></button>
        </div>
        {activities.length > 0 && <section className="mt-6"><SectionTitle>Mes activités</SectionTitle>
          <ul data-testid="my-activities" className="flex flex-col gap-2">{activities.map((a) => <li key={a.id} className="flex items-center justify-between rounded-lg bg-sable px-4 py-3"><span><span className="t-h3 block text-[14px]">{a.name}</span><span className="t-small text-muted">Proposée par {a.offered_by} · {fmtDayMonth(parseISO(a.date))} · {a.subscriptions} inscrits</span></span><ChevronRight size={16} /></li>)}</ul></section>}
      </div>
      {xp > 0 && <Footer><Button data-testid="see-rewards" onClick={() => nav('/rewards')}>Voir les récompenses</Button></Footer>}
    </>
  );
}
