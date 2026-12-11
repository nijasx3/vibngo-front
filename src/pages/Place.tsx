import { useState } from 'react';
import { Navigate, useNavigate, useParams } from '../ui/router';
import { Bookmark, Share2, Star } from '../ui/icons';
import { Avatar, Button, Header, Photo, SectionTitle, Sheet, Stars, Tabs, cx } from '../components/ui';
import { eventById, placeById, profileById } from '../api/mockApi';
import { useStore } from '../state/store';
import { addDays, monthAbbr, today } from '../lib/dates';
import { B, Br, Btn, Div, H1, H2, H3, Label, Li, P, Section, Span, Ul } from '../ui/prim';
import { Textarea } from '../ui/inputs';

const TABS = ['Infos', 'Photos', 'Avis', 'Événements'];
const fmtN = (n: number) => n.toLocaleString('fr-FR').replace(/ /g, ' ');

export default function Place() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const place = placeById(id);
  const { user, toggleLike, reviews, addReview, showToast } = useStore();
  const [tab, setTab] = useState('Infos');
  const [writing, setWriting] = useState(false);
  const [stars, setStars] = useState(5);
  const [text, setText] = useState('');
  if (!place) return <Navigate to="/explore" replace />;
  const liked = !!user?.like.includes(place.id);
  const mine = reviews[place.id] ?? [];
  const all = [...mine, ...place.reviewsList];
  const hotel = place.kind === 'hotel';
  const profile = profileById(user?.traveler_type ?? null);

  const addToTrip = () => {
    nav(`/plan?place=${place.id}`);
  };
  const publish = () => {
    if (!text.trim()) return;
    addReview(place.id, { who: user?.name ?? 'Moi', role: profile?.name.split(' ')[0] ?? 'Voyageur', stars, text: text.trim() });
    setText(''); setStars(5); setWriting(false); setTab('Avis');
    showToast('Ton avis est publié');
  };

  return (
    <>
      <Header lead={hotel ? 'HÉBERGEMENT' : 'LIEU À EXPLORER'} right={<Div className="flex gap-1">
        <Btn aria-label="Partager" onClick={() => showToast('Lien copié (simulation)')} className="p-2"><Share2 size={20} /></Btn>
        <Btn aria-label={liked ? 'Retirer des sauvegardes' : 'Sauvegarder'} aria-pressed={liked} data-testid="like" onClick={() => { toggleLike(place.id); showToast(liked ? 'Retiré de tes sauvegardes' : 'Ajouté à tes sauvegardes'); }} className="p-2">
          <Bookmark size={20} className={liked ? 'text-orange' : ''} fill={liked ? 'currentColor' : 'none'} />
        </Btn></Div>} />
      <Div className="px-5">
        <Photo src={place.hero} className="h-[170px] w-full rounded-xl" />
        <H1 data-testid="place-title" className="t-title mt-4 text-[30px]">{place.name}</H1>
        <P className="t-body mt-1 text-muted">{place.address}</P>
        <Div className="mt-2 flex items-center justify-between">
          <Span className="t-small flex items-center gap-1 text-[13px] font-bold"><Star size={13} fill="currentColor" />{String(place.rating).replace('.', ',')} · {fmtN(place.reviews)} avis{hotel && place.priceLabel ? ` · ${place.priceLabel}` : ''}</Span>
          {place.recommended && <Span className="rounded-md bg-sable px-3 py-1.5 text-[11px] font-bold">Recommandé pour vous</Span>}
        </Div>
      </Div>
      <Div className="mt-4"><Tabs items={TABS} value={tab} onChange={setTab} /></Div>

      <Div className="flex-1 px-5 pb-4 pt-4">
        {tab === 'Infos' && <>
          <Div className="rounded-lg bg-sable p-4"><H2 className="t-h3">Infos pratiques</H2>{place.infos.map((l) => <P key={l} className="t-body mt-1 text-muted">{l}</P>)}</Div>
          {place.partner && <P className="t-small mt-3 rounded-lg border-l-[3px] border-orange bg-sable px-3 py-2">{place.partner}</P>}
          {place.photos.length > 0 && <Section className="mt-6"><SectionTitle action="Tout voir" onAction={() => setTab('Photos')}>Photos communauté</SectionTitle>
            <Div className="scroll-area -mx-5 flex shrink-0 gap-2 overflow-x-auto px-5">{place.photos.map((p) => <Photo key={p} src={p} className="h-[70px] w-[84px] shrink-0 rounded-md" />)}</Div></Section>}
          <Section className="mt-6"><SectionTitle action="Tout voir" onAction={() => setTab('Avis')}>Avis voyageurs</SectionTitle>
            {all[0] ? <Div className="flex items-start gap-2"><Avatar size={28} initials={all[0].who.slice(0, 1)} tone="sable" /><Div className="flex-1"><Div className="t-small font-bold">{all[0].who} · {all[0].role}</Div><Div className="t-small text-muted">« {all[0].text} »</Div></Div><Stars value={all[0].stars} size={11} /></Div>
              : <P className="t-body text-muted">Aucun avis pour le moment.</P>}
            {place.google && <Div className="mt-3 rounded-lg bg-sable px-3 py-2"><Div className="t-small font-bold">Avis Google · {place.google.rating} ★ ({place.google.count})</Div><Div className="t-small text-muted">« {place.google.quote} »</Div></Div>}</Section>
        </>}

        {tab === 'Photos' && (place.photos.length
          ? <><H2 className="t-section mb-3">Photos · {place.name}</H2><Div className="grid grid-cols-2 gap-2">{place.photos.map((p) => <Photo key={p} src={p} className="h-32 w-full rounded-lg" />)}</Div></>
          : <P className="t-body text-muted">Aucune photo pour le moment.</P>)}

        {tab === 'Avis' && <>
          <Div className="rounded-lg bg-sable p-4"><Div className="flex items-baseline gap-2"><Span className="text-[28px] font-bold">{String(place.rating).replace('.', ',')}</Span><Stars value={Math.round(place.rating)} /></Div><P className="t-small text-muted">{fmtN(place.reviews + mine.length)} avis de la communauté</P></Div>
          <H2 className="t-section mb-2 mt-5">Avis récents</H2>
          {all.length === 0 && <P className="t-body text-muted">Sois le premier à donner ton avis.</P>}
          <Ul className="flex flex-col gap-3">{all.map((r, i) => <Li key={i} data-testid="review" className="border-b border-trait pb-3"><Div className="flex items-center justify-between"><Span className="t-small font-bold">{r.who} · {r.role}</Span><Stars value={r.stars} size={12} /></Div><P className="t-body mt-1 text-muted">« {r.text} »</P></Li>)}</Ul>
          {place.google && <P className="t-small mt-3 rounded-lg bg-sable px-3 py-2"><B>Avis Google · {place.google.rating} ★ ({place.google.count})</B><Br />« {place.google.quote} »</P>}
          <Div className="mt-4"><Button variant="secondary" onClick={() => setWriting(true)}>Écrire un avis</Button></Div>
        </>}

        {tab === 'Événements' && (place.eventIds.length
          ? <Ul className="flex flex-col gap-2">{place.eventIds.map((eid) => { const e = eventById(eid)!; const d = addDays(today(), e.dayOffset); return (
              <Li key={eid}><Btn onClick={() => nav(`/event/${eid}`)} className="flex w-full items-center gap-3 rounded-lg bg-white p-3 text-left"><Span className="flex w-11 flex-col items-center rounded-md bg-sable py-1.5"><Span className="text-[17px] font-bold leading-none">{String(d.getDate()).padStart(2, '0')}</Span><Span className="text-[9px] font-bold text-orange">{monthAbbr(d)}</Span></Span><Span><Span className="t-h3 block text-[15px]">{e.title}</Span><Span className="t-small text-muted">{e.city} · {e.hour}</Span></Span></Btn></Li>); })}</Ul>
          : <P className="t-body text-muted">Aucun événement prévu pour ce lieu.</P>)}
        {tab === 'Événements' && <Btn data-testid="place-create-event" onClick={() => nav(`/events/new?place=${place.id}`)} className="mt-3 w-full rounded-lg bg-sable py-3 text-[14px] font-bold">+ Créer un événement</Btn>}
      </Div>

      <Div className="flex flex-col gap-2 px-5 pb-4">
        {hotel
          ? <Button variant="orange" onClick={() => showToast('Réservation non disponible dans le prototype')}>Voir l’offre</Button>
          : <>
            <Button variant="light" stripe={false} className={cx('min-h-11 text-[14px]')} onClick={addToTrip}>Ajouter à un itinéraire</Button>
            <Div className="grid grid-cols-2 gap-2"><Button variant="orange" className="min-h-11 text-[14px]" onClick={() => showToast('Réservation non disponible dans le prototype')}>Réserver la visite</Button><Button variant="light" stripe={false} className="min-h-11 text-[14px]" onClick={() => nav(`/events/new?place=${place.id}`)}>Créer un événement</Button></Div>
          </>}
      </Div>

      <Sheet open={writing} onClose={() => setWriting(false)} title="Écrire un avis">
        <P className="t-small -mt-2 mb-3 text-muted">{place.name}</P>
        <H3 className="t-label mb-1">Note</H3>
        <Div className="mb-3 flex gap-1">{[1, 2, 3, 4, 5].map((n) => <Btn key={n} aria-label={`${n} étoile${n > 1 ? 's' : ''}`} aria-pressed={n <= stars} onClick={() => setStars(n)} className="p-1 text-orange"><Star size={26} fill={n <= stars ? 'currentColor' : 'none'} /></Btn>)}</Div>
        <Label className="block rounded-lg bg-sable px-4 py-3"><Span className="t-label block">Ton avis</Span><Textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="Partage ton expérience…" aria-label="Ton avis" className="t-body mt-1 w-full resize-none bg-transparent focus:outline-none" /></Label>
        <Div className="mt-4"><Button disabled={!text.trim()} onClick={publish}>Publier</Button></Div>
      </Sheet>
    </>
  );
}
