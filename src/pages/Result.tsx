import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from '../ui/router';
import { Button, Header, img } from '../components/ui';
import { computeProfile } from '../api/mockApi';
import { useStore } from '../state/store';
import type { Profile } from '../types';
import { Div, H1, Img, P } from '../ui/prim';

export default function Result() {
  const nav = useNavigate();
  const { answers, setProfile } = useStore();
  const [profile, setLocal] = useState<Profile | null>(null);
  const valid = answers.length === 12;
  useEffect(() => {
    if (!valid) return;
    let on = true;
    computeProfile(answers).then((p) => { if (on) { setLocal(p); setProfile(p.id); } });
    return () => { on = false; };
  }, [valid]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!valid) return <Navigate to="/intro" replace />;

  if (!profile) {
    return (
      <Div role="status" aria-live="polite" className="flex flex-1 flex-col items-center justify-center gap-4 px-8 pb-10 text-center">
        <Img src={img('vibi-oiseau.png')} alt="" className="h-[150px]" />
        <H1 className="t-h3 text-[20px]">Un instant…</H1>
        <P className="sr-only">Vibi analyse tes réponses pour trouver ton profil voyageur.</P>
      </Div>
    );
  }
  return (
    <Div className="flex flex-1 flex-col pb-6">
      <Header onBack={() => nav('/countries')} />
      <Div className="flex flex-1 flex-col items-center px-5 text-center">
        <P className="t-label text-[12px] font-normal tracking-wide text-muted">TON PROFIL VOYAGEUR</P>
        <H1 data-testid="profile-name" className="t-title mt-2 text-[28px]">{profile.name}</H1>
        <Img src={img(profile.image)} alt="" className="mt-4 h-[210px] w-[280px] object-contain" />
        <Div className="mt-4 w-full rounded-lg bg-sable px-6 py-7"><P className="t-body text-[16px] text-muted">{profile.description}</P></Div>
        <P className="t-body mt-5 max-w-[300px] text-muted">Ton profil est enregistré. Découvre les destinations proposées pour toi.</P>
      </Div>
      <Div className="px-5 pt-4"><Button onClick={() => nav('/destinations')}>Voir les recommandations</Button></Div>
    </Div>
  );
}
