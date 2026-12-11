import { useState } from 'react';
import { Navigate, useNavigate } from '../ui/router';
import { Check } from '../ui/icons';
import { Avatar, Button, Empty, Field, Footer, Header, PickerSheet, cx } from '../components/ui';
import { communityData } from '../api/mockApi';
import { useStore } from '../state/store';
import type { Collab } from '../types';
import { Btn, Div, H2, Li, P, Span, Ul } from '../ui/prim';

const ACCESS: { label: string; value: Collab['access'] }[] = [{ label: 'Peut modifier', value: 'edit' }, { label: 'Peut consulter', value: 'view' }];
const first = (n: string) => n.split(' ')[0];

/** Collaborer : choisir un ami, envoyer l’invitation, puis itinéraire partagé une fois l’invitation acceptée. */
export default function Collaborate() {
  const nav = useNavigate();
  const it = useStore((s) => s.user!.current_itinerary);
  const user = useStore((s) => s.user)!;
  const collab = useStore((s) => s.collab);
  const sendInvite = useStore((s) => s.sendInvite);
  const [pick, setPick] = useState<string | null>(null);
  const [access, setAccess] = useState<Collab['access']>('edit');
  const [sheet, setSheet] = useState(false);
  if (!it) return <Navigate to="/trips" replace />;
  const trip = `Voyage à ${it.destination.split(',')[0]}`;
  const friends = communityData.friends.filter((f) => user.friends.includes(f.id));

  if (collab?.status === 'pending') {
    return (
      <>
        <Header title="Invitation envoyée" back={false} />
        <Div className="px-5 pb-4">
          <H2 className="t-section mb-1 text-[15px]">{collab.name}</H2>
          <P className="t-body mb-4 text-muted">{first(collab.name)} pourra {collab.access === 'edit' ? 'modifier' : 'consulter'} l’itinéraire après avoir accepté l’invitation.</P>
          <Field label={trip} value="En attente de réponse" />
        </Div>
        <Div className="flex-1" />
        <Footer><Button data-testid="back-trip" onClick={() => nav('/trip')}>Retour au voyage</Button></Footer>
      </>
    );
  }
  if (collab?.status === 'accepted') {
    return (
      <>
        <Header title="Itinéraire partagé" onBack={() => nav('/trip')} />
        <Div className="px-5 pb-4">
          <H2 className="t-section mb-1 text-[15px]">{trip}</H2>
          <P data-testid="accepted-text" className="t-body mb-4 text-muted">
            {collab.access === 'edit' ? `${first(collab.name)} a accepté l’invitation. Vous pouvez tous les deux modifier l’itinéraire.` : `${first(collab.name)} a accepté l’invitation et peut consulter l’itinéraire.`}
          </P>
          <Div className="flex flex-col gap-2.5">
            <Field label="Organisateur" value={user.name} />
            <Field label={collab.access === 'edit' ? 'Peut modifier' : 'Peut consulter'} value={collab.name} />
          </Div>
        </Div>
        <Div className="flex-1" />
        <Footer><Button data-testid="edit-shared" onClick={() => nav('/modify?day=0&from=trip')}>Modifier le programme</Button></Footer>
      </>
    );
  }
  const chosen = friends.find((f) => f.id === pick);
  return (
    <>
      <Header title="Collaborer" onBack={() => nav('/trip')} />
      <Div className="px-5 pb-4">
        <H2 className="t-section mb-1 text-[15px]">{trip}</H2>
        <P className="t-body mb-4">Choisis qui pourra voir et modifier l’itinéraire avec toi.</P>
        {friends.length === 0
          ? <Empty title="Aucun viber dans ton réseau" text="Ajoute des vibers pour pouvoir les inviter à collaborer."><Button onClick={() => nav('/explore?tab=Utilisateurs')}>Découvrir des vibers</Button></Empty>
          : <Ul className="flex flex-col gap-2">{friends.map((f) => (
              <Li key={f.id}>
                <Btn data-testid={`friend-${f.id}`} aria-pressed={f.id === pick} onClick={() => setPick(f.id)}
                  className={cx('flex w-full items-center gap-3 rounded-lg bg-white p-3 text-left', f.id === pick && 'ring-2 ring-orange')}>
                  <Avatar initials={f.initials} size={40} />
                  <Span className="flex-1"><Span className="t-h3 block text-[15px]">{f.name}</Span><Span className="t-small block text-muted">{f.id === pick ? 'Sélectionné' : f.sub}</Span></Span>
                  {f.id === pick && <Check size={18} className="text-orange" />}
                </Btn>
              </Li>))}</Ul>}
        <Div className="mt-4"><Field label="Accès à l’itinéraire" value={ACCESS.find((a) => a.value === access)!.label} onClick={() => setSheet(true)} /></Div>
      </Div>
      <Div className="flex-1" />
      <Footer><Button data-testid="send-invite" disabled={!chosen} onClick={() => chosen && sendInvite(chosen.id, chosen.name, access)}>Envoyer l’invitation</Button></Footer>
      <PickerSheet open={sheet} onClose={() => setSheet(false)} title="Accès à l’itinéraire" options={ACCESS} value={access} onPick={(v) => setAccess(v as Collab['access'])} />
    </>
  );
}
