import { Navigate, useNavigate } from '../ui/router';
import { Avatar, Button, Empty, Field, Footer, Header, Photo, cx } from '../components/ui';
import { EVENTS, messagesData, personById, placeById } from '../api/mockApi';
import { useStore } from '../state/store';
import { buildNotifications } from '../lib/notifications';
import { Btn, Div, H2, Li, P, Section, Span, Ul } from '../ui/prim';

/** Hook partagé avec la barre du haut : liste dérivée de l'état. */
export function useNotifications() {
  const s = useStore();
  return buildNotifications({ trip: s.user?.current_itinerary ?? null, params: s.user?.parameters ?? ({} as never), request: s.friendRequest, messages: s.messages, collab: s.collab, read: s.readNotifs });
}

export function Notifications() {
  const nav = useNavigate();
  const readNotif = useStore((s) => s.readNotif);
  const list = useNotifications();
  const group = (title: string, items: typeof list) => items.length > 0 && (
    <Section><H2 className="t-section mb-3 mt-2">{title}</H2>
      <Ul className="flex flex-col gap-2.5">{items.map((n) => (
        <Li key={n.id}>
          <Btn data-testid={`notif-${n.id}`} onClick={() => { readNotif(n.id); nav(n.to); }} className="relative block w-full rounded-lg bg-sable px-4 py-3 pr-8 text-left">
            <Span className="t-label block">{n.title}</Span>
            <Span className="t-body mt-0.5 block">{n.text}</Span>
            {n.time && <Span className="t-small mt-0.5 block text-[11px] font-bold text-muted">{n.time}</Span>}
            {n.unread && <Span data-testid="notif-dot" aria-label="Non lue" className="absolute right-3 top-3 h-2 w-2 rounded-full bg-orange" />}
          </Btn>
        </Li>))}</Ul></Section>
  );
  return (
    <>
      <Header title="Notifications" />
      {list.length === 0
        ? <Empty title="Aucune notification" text="Les nouveautés de tes voyages et de ton réseau s’afficheront ici." />
        : <Div className="flex flex-col gap-4 px-5 pb-6">{group('Aujourd’hui', list.filter((n) => n.section === 'today'))}{group('Plus tôt', list.filter((n) => n.section === 'earlier'))}</Div>}
    </>
  );
}

/** Demande d'ami reçue (Claire M.). */
export function FriendRequest() {
  const nav = useNavigate();
  const state = useStore((s) => s.friendRequest);
  const answer = useStore((s) => s.answerRequest);
  const p = personById(messagesData.request.id)!;
  if (state !== 'pending') return <Navigate to="/request/done" replace />;
  return (
    <>
      <Header title="Demande d’ami" subtitle={`${p.name} souhaite t’ajouter.`} onBack={() => nav('/notifications')} />
      <Div className="px-5 pb-4"><Div className="flex items-center gap-3 rounded-lg bg-white p-3">
        <Avatar initials={p.initials} size={44} tone="sable" /><Div><Div className="t-h3 text-[15px]">{p.name}</Div><Div className="t-small text-muted">{messagesData.request.text}</Div></Div></Div></Div>
      <Div className="flex-1" />
      <Footer>
        <Button data-testid="decline" variant="secondary" onClick={() => { answer(false); nav('/request/done', { replace: true }); }}>Refuser</Button>
        <Button data-testid="accept" onClick={() => { answer(true); nav('/request/done', { replace: true }); }}>Accepter</Button>
      </Footer>
    </>
  );
}

export function RequestDone() {
  const nav = useNavigate();
  const state = useStore((s) => s.friendRequest);
  const p = personById(messagesData.request.id)!;
  if (state === 'pending') return <Navigate to="/request" replace />;
  const ok = state === 'accepted';
  return (
    <>
      <Header title={ok ? 'Demande acceptée' : 'Demande refusée'} subtitle={ok ? `${p.name} fait partie de ton réseau.` : `La demande de ${p.name} a été retirée.`} back={false} />
      <Div className="flex-1" />
      <Footer>{ok
        ? <Button data-testid="see-network" onClick={() => nav('/network')}>Voir mon réseau</Button>
        : <Button data-testid="back-notifs" onClick={() => nav('/notifications')}>Retour aux notifications</Button>}</Footer>
    </>
  );
}

/** Alerte « À proximité » : sortie organisée près de la position de l'utilisateur. */
export function NearbyEvent() {
  const nav = useNavigate();
  const ev = EVENTS.find((e) => e.id === messagesData.nearby.eventId);
  if (!ev) return <Navigate to="/notifications" replace />;
  return (
    <>
      <Header title="À proximité" onBack={() => nav('/notifications')} />
      <Div className="px-5 pb-4">
        <Photo src={ev.image} className="h-[170px] w-full rounded-xl" />
        <H2 className="t-section mt-4 text-[20px]">{ev.title}</H2>
        <P className="t-body mt-2 text-muted">Tu es près du point de rendez-vous d’une sortie organisée par {ev.organizer}.</P>
        <Div className="mt-4"><Field label="Point de rendez-vous" value={ev.meetingAddress?.split(' · ')[0] + ' · Rome'} /></Div>
      </Div>
      <Div className="flex-1" />
      <Footer><Button data-testid="see-event" onClick={() => nav(`/event/${ev.id}`)}>Voir l’événement</Button></Footer>
    </>
  );
}

/** Alerte « Près de toi » : un ami a aimé un lieu proche. */
export function NearbyPlace() {
  const nav = useNavigate();
  const info = messagesData.nearby.place;
  const place = placeById(info.id);
  if (!place) return <Navigate to="/notifications" replace />;
  return (
    <>
      <Header title="Près de toi" onBack={() => nav('/notifications')} />
      <Div className="px-5 pb-4">
        <Photo src={place.hero ?? place.image ?? info.image} className={cx('h-[170px] w-full rounded-xl')} />
        <H2 className="t-section mt-4 text-[20px]">{info.title}</H2>
        <P className="t-body mt-2 text-muted">Claire a aimé ce lieu. {info.text}</P>
      </Div>
      <Div className="flex-1" />
      <Footer><Button data-testid="see-place" onClick={() => nav(`/place/${place.id}`)}>Voir le lieu</Button></Footer>
    </>
  );
}
