import { useNavigate } from '../ui/router';
import { Avatar, Button, Empty, Header } from '../components/ui';
import { communityData } from '../api/mockApi';
import { useStore } from '../state/store';
import { Btn, Div, H2, Li, Span, Ul } from '../ui/prim';

export default function Network() {
  const nav = useNavigate();
  const user = useStore((s) => s.user)!;
  const list = communityData.friends.filter((f) => user.friends.includes(f.id));
  return (
    <>
      <Header title="Mon réseau" />
      {list.length === 0
        ? <Empty title="Aucun viber ajouté" text="Découvre des vibers et ajoute-les pour échanger."><Button onClick={() => nav('/explore?tab=Utilisateurs')}>Découvrir des vibers</Button></Empty>
        : <Div className="px-5 pb-6"><H2 className="t-section mb-3">Vibers ajoutés</H2>
            <Ul className="flex flex-col gap-2">{list.map((f) => <Li key={f.id}><Btn data-testid={`friend-${f.id}`} onClick={() => nav(`/messages/${f.id}`)} className="flex w-full items-center gap-3 rounded-lg bg-white p-3 text-left"><Avatar initials={f.initials} size={40} /><Span className="flex-1"><Span className="t-h3 block text-[15px]">{f.name}</Span><Span className="t-small block text-muted">Envoyer un message</Span></Span></Btn></Li>)}</Ul>
            <Div className="mt-5"><Button variant="secondary" onClick={() => nav('/explore?tab=Utilisateurs')}>Découvrir des vibers</Button></Div></Div>}
    </>
  );
}
