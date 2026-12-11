import { useNavigate } from '../ui/router';
import { CalendarDays, ChevronDown, ChevronUp, Lock, MapPin, Route, Users } from '../ui/icons';
import { Button, Header, SectionTitle, Toggle, img } from '../components/ui';
import { profileById } from '../api/mockApi';
import { useStore } from '../state/store';
import { parseISO, fmtDayMonth } from '../lib/dates';
import type { Parameters } from '../types';
import { useState, type ReactNode } from 'react';
import { Btn, Div, Img, P, Section, Span } from '../ui/prim';

function Row({ icon, title, sub, k, label }: { icon: ReactNode; title: string; sub: string; k: keyof Parameters; label: string }) {
  const { user, setParam } = useStore();
  return (
    <Div className="flex items-center gap-3 border-b border-trait py-3.5">
      <Span className="w-5">{icon}</Span>
      <Div className="min-w-0 flex-1"><Div className="t-h3 text-[15px]">{title}</Div><Div className="t-small text-muted">{sub}</Div></Div>
      <Toggle label={label} checked={user!.parameters[k]} onChange={(v) => setParam(k, v)} />
    </Div>
  );
}

function Accordion({ title, open, onToggle, tid, children }: { title: string; open: boolean; onToggle: () => void; tid: string; children: ReactNode }) {
  return (
    <Section className="mt-3 rounded-lg bg-white shadow-[0_1px_0_rgba(90,46,31,.08)]">
      <Btn data-testid={tid} aria-expanded={open} onClick={onToggle} className="flex min-h-12 w-full items-center justify-between px-4 py-3">
        <Span className="t-h3 text-[15px]">{title}</Span>{open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </Btn>
      {open && <Div className="px-4 pb-1">{children}</Div>}
    </Section>
  );
}

export default function Settings() {
  const nav = useNavigate();
  const { user, quizDate, reset, showToast } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const profile = profileById(user!.traveler_type);
  const tog = (k: string) => setOpen(open === k ? null : k);
  return (
    <>
      <Header title="Paramètres" />
      <Div className="px-5 pb-6">
        <Section><SectionTitle>Profil voyageur</SectionTitle>
          <Div className="rounded-lg border-l-[3px] border-orange bg-brun p-4 text-white">
            <Div className="flex items-center gap-3">
              {profile && <Img src={img(profile.image)} alt="" data-testid="traveler-image" className="h-[84px] w-[84px] shrink-0 object-contain" />}
              <Div className="min-w-0 flex-1"><Div className="t-h3 text-[20px]">{profile?.name ?? 'Nouveau voyageur'}</Div>
                <P className="t-small mt-1 text-white/85">{profile?.description ?? 'Passe le questionnaire pour découvrir ton profil voyageur.'}</P></Div>
            </Div>
            <Div className="mt-3 flex items-center justify-between"><Span className="t-small text-[10px] text-white/70">{quizDate ? `Dernier test · ${fmtDayMonth(parseISO(quizDate))}` : 'Aucun test passé'}</Span>
              <Btn onClick={() => nav('/intro')} className="rounded-md bg-white px-3 py-1.5 text-[12px] font-bold text-brun">{profile ? 'Refaire' : 'Commencer'}</Btn></Div>
          </Div></Section>

        <Accordion tid="acc-privacy" title="Sécurité et vie privée" open={open === 'privacy'} onToggle={() => tog('privacy')}>
          <Row icon={<MapPin size={18} />} title="Géolocalisation" sub="Suivi en temps réel de votre position" k="geo" label="Géolocalisation" />
          <Row icon={<Users size={18} />} title="Visibilité communauté" sub="Votre profil est visible des autres voyageurs" k="visibility" label="Visibilité communauté" />
          <Row icon={<Lock size={18} />} title="Partage de données" sub="Amélioration des recommandations IA" k="dataSharing" label="Partage de données" />
        </Accordion>
        <Accordion tid="acc-notif" title="Notifications" open={open === 'notif'} onToggle={() => tog('notif')}>
          <Row icon={<CalendarDays size={18} />} title="Événements à proximité" sub="Alertes sur les lieux et événements proches" k="notif" label="Événements à proximité" />
          <Row icon={<Route size={18} />} title="Modifications d’itinéraire" sub="Suggestions pour optimiser votre parcours" k="itineraryChanges" label="Modifications d’itinéraire" />
          <Row icon={<Users size={18} />} title="Activités des amis" sub="Amis à proximité de vos lieux favoris" k="friendActivity" label="Activités des amis" />
        </Accordion>
        <Accordion tid="acc-offline" title="Mode hors ligne" open={open === 'offline'} onToggle={() => tog('offline')}>
          <Div className="mb-3 rounded-lg bg-sable p-4"><Div className="flex items-center justify-between"><Div><Div className="t-h3 text-[15px]">Mise en cache automatique</Div><Div className="t-small text-muted">Planning · Carte · Réservations</Div></Div>
            <Btn onClick={() => showToast('Données mises à jour (simulation)')} className="rounded-md bg-white px-3 py-1.5 text-[12px] font-bold">Actualiser</Btn></Div>
            <P className="t-small mt-3 inline-block rounded bg-vert px-2.5 py-1">✓ Rome · 7 jours en cache</P></Div>
        </Accordion>

        <Div className="mt-6"><Button variant="secondary" data-testid="logout" onClick={() => { reset(); nav('/'); }}>Se déconnecter</Button></Div>
      </Div>
    </>
  );
}
