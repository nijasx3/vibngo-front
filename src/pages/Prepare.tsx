import { useEffect } from 'react';
import { useNavigate, useSearchParams } from '../ui/router';
import { Header, img } from '../components/ui';
import { prepareItinerary } from '../api/mockApi';
import { useStore } from '../state/store';
import { Div, H1, H2, Img, P, Span } from '../ui/prim';

/** Écran de chargement : Vibi prépare l'itinéraire de Rome. */
export default function Prepare() {
  const nav = useNavigate();
  const fromCreate = useSearchParams()[0].get('from') === 'create';
  const newProposal = useStore((s) => s.newProposal);
  const fromDraft = useStore((s) => s.newProposalFromDraft);
  useEffect(() => {
    let on = true;
    prepareItinerary().then(() => { if (on) { if (fromCreate) fromDraft(); else newProposal(); nav('/proposal', { replace: true }); } });
    return () => { on = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Div className="flex min-h-0 flex-1 flex-col">
      <Header onBack={() => nav(fromCreate ? '/create/choice' : '/create')} />
      <Div className="flex items-center gap-2 px-5 pb-3">
        <Img src={img('vibi-pastille.png')} alt="" className="h-11 w-11 shrink-0 object-contain" />
        <Div><H2 className="t-title text-[22px] leading-none">Vibi</H2><P className="t-small mt-1 text-[11px] text-muted">Ton assistant de voyage</P></Div>
        <Span className="t-small -mt-4 ml-auto flex items-center gap-1.5 text-[10px]"><Span className="h-1.5 w-1.5 rounded-full bg-brun" />En ligne</Span>
      </Div>
      <Div role="status" aria-live="polite" className="flex flex-1 flex-col items-center justify-center gap-4 px-10 pb-16 text-center">
        <Img src={img('vibi-oiseau.png')} alt="" className="h-[150px]" />
        <H1 className="t-h3 text-[20px]">Vibi prépare ton itinéraire</H1>
        <P className="t-body max-w-[250px] text-[13px] text-muted">Je sélectionne les activités et organise les trajets selon tes envies.</P>
      </Div>
    </Div>
  );
}
