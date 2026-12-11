import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Button, Field, Footer, Header, img } from '../components/ui';
import { trophiesData } from '../api/mockApi';
import { useStore } from '../state/store';
import { levelOf, trophyById, trophyImg, TROPHIES } from '../lib/progress';
import type { Finish } from '../types';

export function TrophyIcon({ id, finish, size = 72 }: { id: string; finish: Finish; size?: number }) {
  return <img src={img(trophyImg(id, finish))} alt="" width={size} height={size} style={{ width: size, height: size }} className="object-contain" />;
}

/** Tous les trophées : débloqués en couleur, les autres verrouillés. */
export function AllTrophies() {
  const nav = useNavigate();
  const owned = useStore((s) => s.trophies);
  return (
    <>
      <Header title="Tous les trophées" onBack={() => nav('/profile')} />
      <ul data-testid="trophy-grid" className="grid grid-cols-2 gap-x-3 gap-y-6 px-5 pb-8">
        {TROPHIES.map((t) => {
          const f = owned[t.id] ?? 'locked';
          return (
            <li key={t.id} data-testid={`trophy-${t.id}`} data-finish={f} className="flex flex-col items-center text-center">
              <TrophyIcon id={t.id} finish={f} size={84} />
              <span className="t-h3 mt-1 text-[14px]">{t.name}</span>
              <span className="t-small mt-0.5 text-[11px] text-muted">{t.desc}</span>
              {f !== 'locked' && <span className="mt-1 rounded bg-vert px-2 py-0.5 text-[10px] font-bold">{trophiesData.finishLabel[f]}</span>}
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Écran « Trophée débloqué » (après le premier souvenir). */
export function TrophyUnlocked() {
  const nav = useNavigate();
  const { id = '' } = useParams();
  const t = trophyById(id);
  const finish = useStore((s) => s.trophies[id]);
  const rule = (trophiesData.unlock as Record<string, { text: string; xp: number }>)[id];
  if (!t || !finish || !rule) return <Navigate to="/trophies" replace />;
  return (
    <>
      <Header title="Trophée débloqué" back={false} />
      <div className="flex flex-col items-center px-8 pt-10 text-center">
        <TrophyIcon id={id} finish={finish} size={150} />
        <h2 data-testid="unlocked-name" className="t-section mt-6 text-[20px]">{t.name}</h2>
        <p className="t-body mt-2 text-muted">{rule.text}</p>
        <p data-testid="unlocked-xp" className="t-section mt-5 text-[18px]">+{rule.xp} XP</p>
      </div>
      <div className="flex-1" />
      <Footer>
        <Button variant="secondary" data-testid="back-carnet" onClick={() => nav('/carnet', { replace: true })}>Retour au carnet</Button>
        <Button data-testid="see-progress" onClick={() => nav('/profile')}>Voir ma progression</Button>
      </Footer>
    </>
  );
}

/** Récompenses par niveau. */
export function Rewards() {
  const nav = useNavigate();
  const xp = useStore((s) => s.xp);
  const { level } = levelOf(xp);
  return (
    <>
      <Header title="Récompenses" onBack={() => nav('/profile')} />
      <ul className="flex flex-col gap-2.5 px-5 pb-6">{trophiesData.rewards.map((r) => {
        const open = r.level <= level;
        const label = `${open ? 'Disponible' : 'À débloquer'} · Niveau ${r.level}`;
        const inner = <><span className="t-label block">{label}</span><span className="t-body mt-0.5 block">{r.title}</span></>;
        return <li key={r.id}>{open
          ? <button data-testid={`reward-${r.id}`} onClick={() => nav(`/rewards/${r.id}`)} className="block w-full rounded-lg bg-sable px-4 py-3 text-left">{inner}</button>
          : <div data-testid={`reward-${r.id}`} className="rounded-lg bg-sable px-4 py-3 opacity-70">{inner}</div>}</li>;
      })}</ul>
    </>
  );
}

export function RewardDetail() {
  const nav = useNavigate();
  const { id } = useParams();
  const xp = useStore((s) => s.xp);
  const showToast = useStore((s) => s.showToast);
  const r = trophiesData.rewards.find((x) => x.id === id);
  if (!r || r.level > levelOf(xp).level || !r.code) return <Navigate to="/rewards" replace />;
  return (
    <>
      <Header title="Détail de l’offre" onBack={() => nav('/rewards')} />
      <div className="px-5 pb-4">
        <h2 className="t-section mb-1 text-[16px]">{r.title}</h2>
        <p className="t-small mb-4 text-muted">{r.tag}</p>
        <div className="flex flex-col gap-2.5">
          <Field label="Avantage" value={r.advantage} />
          <Field label="Utilisation" value={r.usage} />
          <Field label="Code d’exemple" value={r.code} />
        </div>
      </div>
      <div className="flex-1" />
      <Footer><Button data-testid="partner" onClick={() => showToast('Site du partenaire : simulation (offre d’exemple)')}>Voir chez le partenaire</Button></Footer>
    </>
  );
}
