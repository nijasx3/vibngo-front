import { useLocation, useNavigate } from '../ui/router';
import { useStore } from '../state/store';

/** Écrans de la création d'itinéraire (formulaire, proposition non enregistrée, programme manuel). */
export function inFlow(path: string, search = ''): boolean {
  if (/^\/(create|manual|proposal|prepare)(\/|$)/.test(path) && path !== '/create/vibi') return true;
  if (/^\/(modify|activity)$/.test(path)) return /(proposal|draft)/.test(search);
  if (path === '/transport') return !/from=trip/.test(search);
  return false;
}

/** Navigation qui demande confirmation quand on quitte la création en cours. */
export function useGoto() {
  const nav = useNavigate();
  const { pathname, search } = useLocation();
  const askLeave = useStore((s) => s.askLeave);
  return (to: string) => {
    const [p, q = ''] = to.split('?');
    if (inFlow(pathname, search) && !inFlow(p, q ? `?${q}` : '')) askLeave(to);
    else nav(to);
  };
}

