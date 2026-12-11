import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header, img } from '../components/ui';
import { prepareItinerary } from '../api/mockApi';
import { useStore } from '../state/store';

/** Écran de chargement : Vibi prépare l'itinéraire de Rome. */
export default function Prepare() {
  const nav = useNavigate();
  const newProposal = useStore((s) => s.newProposal);
  useEffect(() => {
    let on = true;
    prepareItinerary().then(() => { if (on) { newProposal(); nav('/proposal', { replace: true }); } });
    return () => { on = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header onBack={() => nav('/create')} />
      <div className="flex items-center gap-2 px-5 pb-3">
        <img src={img('vibi-pastille.png')} alt="" className="h-11 w-11 shrink-0 object-contain" />
        <div><h2 className="t-title text-[22px] leading-none">Vibi</h2><p className="t-small mt-1 text-[11px] text-muted">Ton assistant de voyage</p></div>
        <span className="t-small -mt-4 ml-auto flex items-center gap-1.5 text-[10px]"><span className="h-1.5 w-1.5 rounded-full bg-brun" />En ligne</span>
      </div>
      <div role="status" aria-live="polite" className="flex flex-1 flex-col items-center justify-center gap-4 px-10 pb-16 text-center">
        <img src={img('vibi-oiseau.png')} alt="" className="h-[150px]" />
        <h1 className="t-h3 text-[20px]">Vibi prépare ton itinéraire</h1>
        <p className="t-body max-w-[250px] text-[13px] text-muted">Je sélectionne les activités et organise les trajets selon tes envies.</p>
      </div>
    </div>
  );
}
