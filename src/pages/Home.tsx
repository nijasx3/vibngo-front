import { useState } from 'react';
import { useNavigate } from '../ui/router';
import { ChevronRight } from '../ui/icons';
import { Avatar, Button, Photo, SectionTitle, Sheet, TopBar } from '../components/ui';
import { StopRow } from '../components/DayProgram';
import StopMenu, { type MenuTarget } from '../components/StopMenu';
import MiniMap from '../components/MiniMap';
import { DESTINATIONS, communityData, personById, profileById, rome, tripTemplate } from '../api/mockApi';
import { useStore } from '../state/store';
import { dayIndex, tripNights } from '../lib/itinerary';
import { diffDays, fmtDayMonth, fmtLong, fmtRange, parseISO, addDays, today } from '../lib/dates';
import type { Itinerary } from '../types';
import { Btn, Div, H1, H2, H3, Li, P, Section, Span, Ul } from '../ui/prim';

function DestinationCards({ ids }: { ids: string[] }) {
  const nav = useNavigate();
  const showToast = useStore((s) => s.showToast);
  return (
    <Div className="grid grid-cols-3 gap-2">
      {ids.map((id) => {
        const d = DESTINATIONS.find((x) => x.id === id)!;
        return (
          <Btn key={id} data-testid={`home-dest-${id}`} onClick={() => (d.available ? nav('/destination/rome') : showToast(`${d.name} arrive bientôt : le prototype ne propose que Rome.`))}
            className="overflow-hidden rounded-lg bg-white text-left shadow-[0_1px_0_rgba(90,46,31,.08)]">
            <Photo src={d.image} alt={d.name} className="h-[62px] w-full" />
            <Span className="block px-2 py-1.5"><Span className="t-h3 block text-[14px]">{d.name}</Span><Span className="t-small block text-[10px] text-muted">{d.country}</Span><Span className="block text-[10px] font-bold">{d.theme}</Span></Span>
          </Btn>
        );
      })}
    </Div>
  );
}

function CreateCard() {
  const nav = useNavigate();
  return (
    <Btn onClick={() => nav('/create')} className="flex w-full items-center justify-between rounded-lg border-l-[3px] border-orange bg-sable px-4 py-3.5 text-left">
      <Span><Span className="t-h3 block">Créer un itinéraire</Span><Span className="t-small block text-muted">Prépare ton prochain voyage avec Vibi.</Span></Span>
      <ChevronRight size={20} />
    </Btn>
  );
}

function Greeting({ name, title }: { name: string; title: string }) {
  return <Div className="px-5 pt-1"><P className="t-small text-[13px] text-muted">Bonjour, {name}</P><H1 className="t-hero mt-0.5 text-[30px]">{title}</H1></Div>;
}

/** Aucun voyage enregistré. */
function EmptyHome({ name, ids }: { name: string; ids: string[] }) {
  const nav = useNavigate();
  return (
    <>
      <Greeting name={name} title="Prêt pour l’aventure ?" />
      <Div className="mt-4 flex flex-col gap-6 px-5 pb-6">
        <Btn onClick={() => nav('/explore')} className="rounded-lg bg-sable px-4 py-4 text-left"><Span className="t-h3 block">Où veux-tu partir ?</Span><Span className="t-small mt-1 block text-muted">Des idées pour ton prochain voyage.</Span></Btn>
        <Section><SectionTitle action="Tout voir" onAction={() => nav('/explore')} sub="Des destinations à explorer">Destinations à découvrir</SectionTitle><DestinationCards ids={ids} /></Section>
        <CreateCard />
        <Button variant="light" onClick={() => nav('/discover')} className="border-l-[3px] border-orange">Découvrir Vibngo</Button>
      </Div>
    </>
  );
}

/** Voyage enregistré qui n'a pas encore commencé. */
function BeforeHome({ name, it, ids, profileName }: { name: string; it: Itinerary; ids: string[]; profileName?: string }) {
  const nav = useNavigate();
  const days = diffDays(parseISO(it.startDate), today());
  const nDays = tripNights(it);
  const c = communityData.liked;
  return (
    <>
      <Greeting name={name} title="Prêt pour l’aventure ?" />
      <Div className="mt-4 flex flex-col gap-6 px-5 pb-6">
        <Btn data-testid="next-trip" onClick={() => nav('/trip')} className="rounded-xl border-t-[3px] border-orange bg-brun p-5 text-left text-white">
          <Div className="t-micro text-white/70">Prochain départ</Div>
          <Div className="t-hero mt-1">{it.destination.replace(', ', ', ')}</Div>
          <Div className="t-small mt-1 text-white/90">{fmtRange(parseISO(it.startDate), parseISO(it.endDate))} · {nDays} jours</Div>
          <Div className="mt-4 flex items-end justify-between border-t border-white/20 pt-3"><Span className="t-micro text-white/70">Compte à rebours</Span><Span data-testid="countdown" className="text-[26px] font-bold">J−{days}</Span></Div>
        </Btn>
        <Section>
          <SectionTitle action="Tout voir" onAction={() => nav('/trip')}>Avant le départ</SectionTitle>
          <Ul>{tripTemplate.before.map(([a, b]) => (
            <Li key={a} className="flex items-center justify-between border-t border-trait py-3 text-[14px]"><Span className="font-bold">{a}</Span><Span className="t-small flex items-center gap-1 text-muted">{b}<ChevronRight size={14} /></Span></Li>
          ))}</Ul>
        </Section>
        <Section><SectionTitle action="Tout voir" onAction={() => nav('/explore')} sub={profileName ? `Selon ton profil ${profileName}` : undefined}>Tendances pour vous</SectionTitle><DestinationCards ids={ids} /></Section>
        <Section>
          <SectionTitle>Aimé par des voyageurs comme toi</SectionTitle>
          <Div className="flex items-center gap-2"><Span className="flex h-7 w-7 items-center justify-center rounded-full bg-sable text-[11px] font-medium">ML</Span><Div className="flex-1"><Div className="t-small font-bold">{c.author} · {c.role}</Div><Div className="t-small text-[10px] text-muted">{c.place} · « {c.quote} »</Div><Div className="t-small text-[10px] text-muted">{c.likes} j’aime · {c.comments} commentaires</Div></Div></Div>
        </Section>
        <CreateCard />
      </Div>
    </>
  );
}

/** Voyage en cours : programme du jour (menu ⋮ par étape), infos pratiques, Vibi. */
function OngoingHome({ name, it }: { name: string; it: Itinerary }) {
  const nav = useNavigate();
  const di = Math.min(Math.max(dayIndex(it), 0), it.days.length - 1);
  const stops = it.days[di];
  const messages = useStore((s) => s.messages);
  const unreadId = Object.keys(messages).find((k) => messages[k].some((m) => m.unread));
  const unread = unreadId ? { id: unreadId, name: personById(unreadId)?.name ?? '', initials: personById(unreadId)?.initials ?? '', text: [...messages[unreadId]].reverse().find((m) => m.unread)!.text } : null;
  const [menu, setMenu] = useState<MenuTarget | null>(null);
  const [infos, setInfos] = useState(false);
  const date = addDays(parseISO(it.startDate), di);
  const INFOS: [string, string][] = [['Vol et hébergement', '/trip/bookings'], ['Référence du vol', '/trip/flight'], ['Rappels de réservation', '/trip/reminder'], ['Carte et trajets', `/trip/map?day=${di}`]];
  return (
    <>
      <Div className="px-5 pt-1"><P className="t-small text-[13px] text-muted">Bonjour, {name}</P><H1 className="t-hero mt-0.5 text-[30px]">Voyage à {it.destination.split(',')[0]}</H1></Div>
      <Div className="mt-3 flex flex-col gap-4 px-5 pb-6">
        {unread && <Btn data-testid="home-message" onClick={() => nav(`/messages/${unread.id}`)} className="flex items-start gap-3 rounded-lg bg-white p-3 text-left shadow-[0_1px_0_rgba(90,46,31,.08)]">
          <Avatar initials={unread.initials} size={36} tone="sable" />
          <Span className="min-w-0 flex-1"><Span className="t-label block">{unread.name} · Nouveau message</Span><Span className="t-small mt-0.5 block text-[12px]">{unread.text}</Span></Span>
          <Span className="t-small text-[10px] text-muted">À l’instant</Span></Btn>}
        <MiniMap stops={stops.length} temp={rome.weather} friends={3} />
        <Section>
          <Div className="flex items-center justify-between"><Span className="t-micro text-muted">Itinéraire</Span><Btn data-testid="practical" onClick={() => setInfos(true)} className="text-[12px] font-bold">Infos pratiques</Btn></Div>
          <Div className="flex items-baseline justify-between"><H2 data-testid="today" className="t-section mt-1">{fmtLong(date)}</H2><Btn onClick={() => nav('/trip')} className="text-[12px] font-bold">Tout voir</Btn></Div>
          {stops.length === 0 && <P className="t-body mt-3 text-muted">Aucune activité prévue pour cette journée.</P>}
          <Ul className="mt-2">
            {stops.slice(0, 3).map((s, i) => (
              <Li key={s.id}><StopRow n={i + 1} stop={s} testId={`stop-${i}`} onMenu={() => setMenu({ day: di, stop: s })} /></Li>
            ))}
          </Ul>
        </Section>
        <Btn onClick={() => nav('/vibi')} className="flex items-center gap-3 rounded-lg bg-brun p-4 text-left text-white">
          <Span className="flex-1"><Span className="t-micro block text-white/70">Vibi / Ton assistant de voyage</Span><Span className="t-h3 mt-1 block text-[16px]">La météo change ce soir.</Span><Span className="t-small block text-white/85">Adapter votre planning ?</Span></Span><ChevronRight size={18} />
        </Btn>
      </Div>
      <StopMenu src="trip" target={menu} onClose={() => setMenu(null)} />
      <Sheet open={infos} onClose={() => setInfos(false)} title="Infos pratiques">
        <Div className="flex flex-col gap-2">
          {INFOS.map(([label, to]) => <Btn key={label} onClick={() => { setInfos(false); nav(to); }} className="min-h-11 items-center justify-center rounded-lg bg-sable px-4"><Span className="text-[14px] font-bold">{label}</Span></Btn>)}
        </Div>
      </Sheet>
    </>
  );
}

export default function Home() {
  const user = useStore((s) => s.user)!;
  const it = user.current_itinerary;
  const profile = profileById(user.traveler_type);
  const ids = profile?.destinations.slice(0, 3) ?? ['rome', 'kyoto', 'patagonie'];
  return (
    <>
      <TopBar />
      {!it && <EmptyHome name={user.name} ids={ids} />}
      {it && dayIndex(it) < 0 && <BeforeHome name={user.name} it={it} ids={ids} profileName={profile?.name} />}
      {it && dayIndex(it) >= 0 && <OngoingHome name={user.name} it={it} />}
    </>
  );
}
