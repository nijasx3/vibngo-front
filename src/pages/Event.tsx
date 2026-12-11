import { Navigate, useNavigate, useParams } from '../ui/router';
import { Button, Header, Photo } from '../components/ui';
import { eventById } from '../api/mockApi';
import { useStore } from '../state/store';
import { fmtLong } from '../lib/dates';
import { eventDate } from '../lib/events';
import { Btn, Div, H1, H2, P, Section } from '../ui/prim';

export default function Event() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const { eventsJoined, toggleEvent, userEvents } = useStore();
  const e = userEvents.find((x) => x.id === id) ?? eventById(id);
  if (!e) return <Navigate to="/explore?tab=Événements" replace />;
  const on = eventsJoined.includes(e.id);
  const d = eventDate(e);
  const seats = e.seats !== undefined ? e.seats - (on && !e.own ? 1 : 0) : null;
  return (
    <>
      <Header lead={e.own ? 'ÉVÉNEMENT PUBLIÉ' : `ÉVÉNEMENT${e.category ? ' / ' + e.category : ''}`} />
      <Div className="px-5">
        {e.image && <><Photo src={e.image} className="h-[170px] w-full rounded-xl" />{e.credit && <P className="t-small mt-1 text-[10px] text-muted">{e.credit}</P>}</>}
        <H1 className="t-title mt-3 text-[28px]">{e.title}</H1>
        <P className="t-body mt-1 text-muted">{e.city}{e.city === 'Rome' ? ', Italie' : ''}{e.organizer ? ` · ${e.own ? 'Organisé' : 'Organisée'} par ${e.organizer}` : ''}</P>
        <Div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-sable p-3 text-center">
          <Div><Div className="t-label">Date</Div><Div className="t-small mt-0.5">{fmtLong(d).replace(/^(\S+)\s/, (_, a) => `${a.slice(0, 3)}. `)}</Div></Div>
          <Div><Div className="t-label">Heure</Div><Div className="t-small mt-0.5">{e.hour}</Div></Div>
          <Div><Div className="t-label">Places</Div><Div data-testid="seats" className="t-small mt-0.5">{seats !== null ? `${seats} disponibles` : '—'}</Div></Div>
        </Div>
        {e.about && <Section className="mt-5"><H2 className="t-section">À propos</H2><P className="t-body mt-1 text-muted">{e.about}</P></Section>}
        {e.meeting && <Section className="mt-5 rounded-lg border-l-[3px] border-orange bg-sable p-4"><Div className="t-micro text-muted">Point de rendez-vous</Div><Div className="t-h3 mt-1">{e.meeting}</Div><Div className="t-small text-muted">{e.meetingAddress}</Div><Div className="t-small mt-1">{e.meetingNote}</Div></Section>}
        {e.practical && <Section className="mt-5"><H2 className="t-section">Infos pratiques</H2><P className="t-body mt-1 text-muted">{e.practical}</P></Section>}
      </Div>
      <Div className="flex-1" />
      <Div className="px-5 pb-4 pt-5">{e.own
        ? <Button data-testid="back-events" onClick={() => nav('/explore?tab=Événements', { replace: true })}>Retour aux événements</Button>
        : on
        ? <Btn data-testid="event-leave" aria-pressed onClick={() => toggleEvent(e.id)} className="min-h-12 w-full rounded-lg border border-orange/60 bg-vert py-3 text-center text-[14px] font-bold">Inscrit · Se désinscrire</Btn>
        : <Button data-testid="event-join" onClick={() => toggleEvent(e.id)}>Inscription</Button>}</Div>
    </>
  );
}
