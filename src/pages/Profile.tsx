import { useNavigate } from '../ui/router';
import { Bookmark, ChevronRight, Pencil, Settings, Users } from '../ui/icons';
import { Avatar, Button, Footer, SectionTitle, TopBar } from '../components/ui';
import { TrophyIcon } from './Trophies';
import { finishLabel, levelOf, TROPHIES, trophyById } from '../lib/progress';
import { profileById } from '../api/mockApi';
import { useStore } from '../state/store';
import { dayIndex } from '../lib/itinerary';
import { fmtDayMonth, fmtRange, parseISO } from '../lib/dates';
import { Btn, Div, H1, H2, Li, P, Section, Span, Ul } from '../ui/prim';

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
      <Div className="flex items-center justify-between px-5 pb-2 pt-2"><H1 className="t-title text-[28px]">Mon profil</H1><Btn aria-label="Paramètres" data-testid="open-settings" onClick={() => nav('/settings')} className="p-2"><Settings size={22} /></Btn></Div>
      <Div className="px-5 pb-6">
        <Div className="flex items-center gap-4 rounded-xl bg-brun p-5 text-white">
          <Span className="relative"><Avatar initials={initials} size={64} /><Btn aria-label="Modifier mon profil" onClick={() => nav('/profile/edit')} className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-brun bg-white text-brun"><Pencil size={13} /></Btn></Span>
          <Div><Div className="t-micro text-white/70">Profil voyageur</Div><Div data-testid="profile-user" className="t-section text-[24px]">{full}</Div><Div data-testid="profile-type" className="t-small text-[13px] text-white/90">{profile?.name ?? 'Nouveau voyageur'}</Div></Div>
        </Div>
        <Div className="mt-4 grid grid-cols-3 divide-x divide-trait text-center">
          {[[it ? 1 : 0, 'Voyages'], [activities.length, 'Activités'], [owned.length, 'Trophées']].map(([n, l]) => <Div key={l as string} className="py-2"><Div data-testid={`stat-${l}`} className="text-[28px] font-bold leading-none">{n}</Div><Div className="t-small mt-1 text-muted">{l}</Div></Div>)}
        </Div>

        {xp > 0 && <Section data-testid="progression" className="mt-6"><Div className="flex items-baseline justify-between"><H2 className="t-section">Progression</H2><Span className="t-small font-bold">Niveau {lv.level}</Span></Div>
          <Div className="mt-2 h-1.5 overflow-hidden rounded-full bg-trait"><Div className="h-full bg-orange" style={{ width: `${Math.max(4, lv.ratio * 100)}%` }} /></Div>
          <Div className="t-small mt-1 flex justify-between text-[11px]"><Span data-testid="xp">{lv.xp} XP</Span><Span className="text-muted">{lv.next} XP · Niveau {lv.level + 1}</Span></Div></Section>}

        <Section className="mt-6"><SectionTitle action="Tout voir" onAction={() => nav('/trophies')}>Trophées</SectionTitle>
          {owned.length === 0
            ? <P className="t-body text-muted">Aucun trophée débloqué pour le moment.</P>
            : <Ul data-testid="profile-trophies" className="grid grid-cols-4 gap-2">{shown.map((t) => { const f = trophies[t.id] ?? 'locked'; return <Li key={t.id} className="flex flex-col items-center text-center"><TrophyIcon id={t.id} finish={f} size={52} /><Span className="t-small mt-0.5 text-[10px] font-bold leading-tight">{t.name}</Span><Span className="t-small text-[9px] text-muted">{finishLabel(f)}</Span></Li>; })}</Ul>}
        </Section>

        <Section className="mt-6"><SectionTitle action="Tout voir" onAction={() => nav('/trips')}>Mes voyages</SectionTitle>
          {it
            ? <Btn data-testid="my-trip" onClick={() => nav('/trip')} className="flex w-full items-center justify-between rounded-lg bg-brun p-4 text-left text-white"><Span><Span className="t-h3 block text-[20px]">{it.destination.split(',')[0]}</Span><Span className="t-small text-white/85">{fmtRange(parseISO(it.startDate), parseISO(it.endDate))}</Span></Span><Span className="rounded bg-orange px-2.5 py-1 text-[11px] font-bold">{status}</Span></Btn>
            : <P className="t-body text-muted">Aucun voyage enregistré.</P>}
        </Section>

        <Div className="mt-5 grid grid-cols-2 gap-3">
          <Btn onClick={() => nav('/saved')} className="rounded-lg bg-sable p-3 text-left"><Bookmark size={18} /><Div className="t-h3 mt-2 text-[14px]">Mes sauvegardes</Div><Div data-testid="saved-count" className="t-small text-muted">{user.like.length} élément{user.like.length > 1 ? 's' : ''}</Div></Btn>
          <Btn onClick={() => nav('/network')} className="rounded-lg bg-sable p-3 text-left"><Users size={18} /><Div className="t-h3 mt-2 text-[14px]">Mon réseau</Div><Div className="t-small text-muted">{user.friends.length} ami{user.friends.length > 1 ? 's' : ''}</Div></Btn>
        </Div>
        {activities.length > 0 && <Section className="mt-6"><SectionTitle>Mes activités</SectionTitle>
          <Ul data-testid="my-activities" className="flex flex-col gap-2">{activities.map((a) => <Li key={a.id} className="flex items-center justify-between rounded-lg bg-sable px-4 py-3"><Span><Span className="t-h3 block text-[14px]">{a.name}</Span><Span className="t-small text-muted">Proposée par {a.offered_by} · {fmtDayMonth(parseISO(a.date))} · {a.subscriptions} inscrits</Span></Span><ChevronRight size={16} /></Li>)}</Ul></Section>}
      </Div>
      {xp > 0 && <Footer><Button data-testid="see-rewards" onClick={() => nav('/rewards')}>Voir les récompenses</Button></Footer>}
    </>
  );
}
