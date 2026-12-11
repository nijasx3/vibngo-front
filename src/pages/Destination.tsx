import { Navigate, useNavigate, useParams } from '../ui/router';
import { Bookmark, CalendarDays, ChevronRight, Landmark, Utensils, Palette } from '../ui/icons';
import { Button, Header, PhotoCard, Photo, SectionTitle, cx } from '../components/ui';
import { DESTINATIONS, profileById, rome } from '../api/mockApi';
import { useStore } from '../state/store';
import { B, Btn, Div, P, Section, Span } from '../ui/prim';

const TONES = ['bg-orange text-white', 'bg-[#dd8b8b] text-white', 'bg-sable text-brun'];
const ICONS = [Landmark, Palette, Utensils];

export default function Destination() {
  const nav = useNavigate();
  const { user, toggleLike, showToast } = useStore();
  const liked = !!user?.like.includes('dest-rome');
  const profile = profileById(user?.traveler_type ?? null);
  return (
    <>
      <Header lead="DESTINATION" right={<Btn aria-label={liked ? 'Retirer des sauvegardes' : 'Sauvegarder'} aria-pressed={liked} onClick={() => { toggleLike('dest-rome'); showToast(liked ? 'Retiré de tes sauvegardes' : 'Ajouté à tes sauvegardes'); }} className="p-2"><Bookmark size={20} className={liked ? 'text-orange' : ''} fill={liked ? 'currentColor' : 'none'} /></Btn>} />
      <Div className="px-5">
        <PhotoCard src={rome.image} title={rome.title} sub={`${rome.weather} · ${rome.note}`} height="h-[150px]" />
        <Div className="mt-4 grid grid-cols-3 divide-x divide-trait text-center">
          <Btn onClick={() => nav('/explore?q=Rome&tab=Activités')} className="py-2"><Div className="text-[26px] font-bold">{rome.stats.activites}</Div><Div className="t-small text-muted">Activités</Div></Btn>
          <Btn data-testid="hotels-stat" onClick={() => nav('/explore?q=Rome&tab=Lieux&type=Hébergements')} className="py-2"><Div className="text-[26px] font-bold">{rome.stats.hotels}</Div><Div className="t-small text-muted">Hôtels</Div></Btn>
          <Div className="py-2"><Div className="text-[26px] font-bold">{rome.stats.note} ★</Div><Div className="t-small text-muted">Note communauté</Div></Div>
        </Div>

        <Section className="mt-5"><SectionTitle>Pour ton profil {profile ? profile.name.split(' ')[0] : ''}</SectionTitle>
          <Div className="grid grid-cols-3 gap-2">{rome.forProfile.map((c, i) => { const I = ICONS[i]; return (
            <Div key={c.label} className={cx('rounded-lg px-3 py-3', TONES[i])}><I size={18} /><Div className="mt-3 text-[13px] font-bold">{c.label}</Div><Div className="text-[10px] opacity-90">{c.count}</Div></Div>); })}</Div></Section>

        <Section className="mt-6"><SectionTitle>Tendances sur les réseaux</SectionTitle>
          <Div className="flex flex-col gap-3">{rome.trends.map((t) => (
            <Div key={t.name} className="flex items-center gap-3"><Photo src={t.image} className="h-12 w-14 rounded-md" /><Div className="min-w-0 flex-1"><Div className="t-h3 text-[15px]">{t.name}</Div><Div className="t-small text-muted">{t.source}</Div></Div>
              <Btn onClick={() => nav(`/place/${t.placeId}`)} className="rounded-md bg-sable px-3 py-2 text-[12px] font-bold">Explorer</Btn></Div>))}</Div></Section>

        <Section className="mt-6"><SectionTitle>Partenaires à Rome</SectionTitle>
          <Div className="grid grid-cols-2 gap-2">{rome.partners.map((p) => (
            <Div key={p.name} className="rounded-lg bg-sable p-3"><Div className="t-h3 text-[14px]">{p.name}</Div><Div className="t-small text-muted">{p.sub}</Div>
              <Btn onClick={() => (p.placeId ? nav(`/place/${p.placeId}`) : showToast('Réservation non disponible dans le prototype'))} className="mt-3 text-[12px] font-bold">Voir l’offre ↗</Btn></Div>))}</Div>
          <P className="t-small mt-3 rounded-lg border-l-[3px] border-orange bg-sable px-3 py-2"><B>Alerte locale</B> &nbsp; {rome.alert}</P></Section>

        <Btn data-testid="dest-events" onClick={() => nav('/explore?tab=Événements')} className="mt-6 flex items-center gap-3 rounded-lg bg-sable px-4 py-3">
          <CalendarDays size={20} /><Span className="min-w-0 flex-1 text-left"><Span className="t-h3 block text-[15px]">Événements</Span><Span className="t-small block text-muted">Rencontres et sorties · Voir les événements</Span></Span><ChevronRight size={16} />
        </Btn>
      </Div>
      <Div className="flex-1" />
      <Div className="px-5 pb-4 pt-5"><Button variant="orange" data-testid="create-from-destination" onClick={() => nav('/create')}>Créer un itinéraire</Button></Div>
    </>
  );
}

const INFO: Record<string, { country: string; blurb: string; image: string; cards: [string, string, string][] }> = {
  kyoto: { country: 'Japon', blurb: 'Temples, rues historiques et jardins. Commence par Higashiyama, puis poursuis vers Gion ou Arashiyama.', image: 'kyoto.jpg',
    cards: [['Quartier historique', 'Higashiyama', 'kyoto.jpg'], ['Sanctuaire', 'Fushimi Inari-taisha', 'kyoto.jpg'], ['Balades et nature', 'Arashiyama', 'kyoto.jpg']] },
  patagonie: { country: 'Argentine · Santa Cruz', blurb: 'Depuis El Chaltén, pars sur les sentiers du parc national Los Glaciares, entre lacs et sommets.', image: 'patagonie.jpg',
    cards: [['Point de départ des randonnées', 'El Chaltén', 'patagonie.jpg'], ['Randonnée', 'Laguna Capri', 'lac.jpg'], ['Sommet emblématique', 'Fitz Roy', 'patagonie.jpg']] },
};

/** Fiches « À découvrir » des destinations pas encore ouvertes à la création (Kyoto, Patagonie). */
export function DestinationInfo() {
  const nav = useNavigate();
  const { id = '' } = useParams();
  const d = DESTINATIONS.find((x) => x.id === id);
  const info = INFO[id];
  if (!d || !info) return <Navigate to="/destinations" replace />;
  return (
    <>
      <Header lead="DESTINATION" onBack={() => nav(-1)} />
      <Div className="px-5 pb-4">
        <PhotoCard src={info.image} title={d.name} sub={info.country} height="h-[150px]" />
        <Section className="mt-5"><SectionTitle>À découvrir</SectionTitle>
          <P data-testid="dest-blurb" className="t-body">{info.blurb}</P>
          <Div className="mt-3 flex flex-col gap-2.5">{info.cards.map(([kind, name, image]) => (
            <Div key={name} className="flex items-center gap-3 rounded-lg bg-sable p-2.5"><Photo src={image} className="h-14 w-16 rounded-md" /><Div className="min-w-0 flex-1"><Div className="t-small text-muted">{kind}</Div><Div className="t-h3 text-[15px]">{name}</Div></Div></Div>))}</Div></Section>
        <Section className="mt-6"><SectionTitle>Événements</SectionTitle>
          <Div className="rounded-lg bg-sable p-4"><P className="t-body">Rencontres et sorties entre vibers</P>
            <Btn data-testid="dest-events" onClick={() => nav('/explore?tab=Événements')} className="mt-3 self-start rounded-md bg-white px-3 py-2"><Span className="text-[12px] font-bold">Explorer les événements</Span></Btn></Div></Section>
      </Div>
    </>
  );
}
