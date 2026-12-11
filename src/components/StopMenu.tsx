import { useNavigate } from '../ui/router';
import { Sheet } from './ui';
import { useSource, type Src } from '../state/source';
import { replaceStop } from '../lib/itinerary';
import { useStore } from '../state/store';
import type { Itinerary, Stop } from '../types';
import { Btn, Div, Span } from '../ui/prim';

export interface MenuTarget { day: number; stop: Stop }

/** Menu d'une étape (bouton ⋮) : changer l'activité, la reporter (autre jour) ou la retarder (autre heure). */
export default function StopMenu({ src, target, onClose }: { src: Src; target: MenuTarget | null; onClose: () => void }) {
  const nav = useNavigate();
  const info = useSource(src);
  const showToast = useStore((s) => s.showToast);
  const row = 'min-h-11 items-center justify-center rounded-lg bg-sable px-4';
  const go = (focus: 'day' | 'time') => {
    if (!target) return;
    onClose();
    nav(`/activity?src=${encodeURIComponent(src)}&day=${target.day}&id=${target.stop.id}&focus=${focus}`);
  };
  const change = () => {
    if (!target || !info) return;
    const ok = info.apply((x) => replaceStop(x as unknown as Itinerary, target.day, target.stop.id), 'Aucune alternative disponible.');
    if (ok) showToast('Activité remplacée');
    onClose();
  };
  return (
    <Sheet open={!!target} onClose={onClose} title={target?.stop.title ?? ''}>
      <Div className="flex flex-col gap-2">
        <Btn data-testid="menu-change" onClick={change} className={row}><Span className="text-[14px] font-bold">Changer l’activité</Span></Btn>
        <Btn data-testid="menu-postpone" onClick={() => go('day')} className={row}><Span className="text-[14px] font-bold">Reporter · changer le jour</Span></Btn>
        <Btn data-testid="menu-delay" onClick={() => go('time')} className={row}><Span className="text-[14px] font-bold">Retarder · changer l’heure</Span></Btn>
      </Div>
    </Sheet>
  );
}

