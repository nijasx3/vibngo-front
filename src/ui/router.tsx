/**
 * Mini-routeur en mémoire (pile d'historique) — même API que react-router (useNavigate, useParams, useSearchParams,
 * <Routes>/<Route>/<Outlet>, <Navigate>, <Link>, <NavLink>) mais sans dépendance au DOM ni à `URL`, donc identique sur
 * iOS, Android et web. Un rafraîchissement repart de « / » (comportement voulu du prototype : refresh = déconnexion).
 */
import { Children, createContext, isValidElement, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { BackHandler } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { Btn } from './prim';

interface Entry { path: string; search: string; key: number }
interface Nav { entries: Entry[]; index: number }

export class SearchParams {
  private m: [string, string][];
  constructor(search = '') {
    this.m = [];
    const s = search.replace(/^\?/, '');
    if (s) for (const kv of s.split('&')) { const [k, v = ''] = kv.split('='); this.m.push([decodeURIComponent(k), decodeURIComponent(v.replace(/\+/g, ' '))]); }
  }
  get(k: string) { return this.m.find(([a]) => a === k)?.[1] ?? null; }
  getAll(k: string) { return this.m.filter(([a]) => a === k).map(([, v]) => v); }
  has(k: string) { return this.m.some(([a]) => a === k); }
  set(k: string, v: string) { this.m = this.m.filter(([a]) => a !== k); this.m.push([k, v]); }
  delete(k: string) { this.m = this.m.filter(([a]) => a !== k); }
  toString() { return this.m.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&'); }
}

const split = (to: string): { path: string; search: string } => {
  const i = to.indexOf('?');
  return i < 0 ? { path: to || '/', search: '' } : { path: to.slice(0, i) || '/', search: to.slice(i) };
};

interface Ctx { nav: Nav; go: (to: string | number, o?: { replace?: boolean }) => void }
const RouterCtx = createContext<Ctx | null>(null);
const ParamsCtx = createContext<Record<string, string>>({});
const OutletCtx = createContext<ReactNode>(null);

export function MemoryRouter({ initial = '/', children }: { initial?: string; children: ReactNode }) {
  const [nav, setNav] = useState<Nav>(() => ({ entries: [{ ...split(initial), key: 0 }], index: 0 }));
  const counter = useRef(1);
  const go = useCallback((to: string | number, o?: { replace?: boolean }) => {
    setNav((n) => {
      if (typeof to === 'number') {
        const index = Math.max(0, Math.min(n.entries.length - 1, n.index + to));
        return { ...n, index };
      }
      const e = { ...split(to), key: counter.current++ };
      if (o?.replace) { const entries = n.entries.slice(); entries[n.index] = e; return { entries, index: n.index }; }
      const entries = n.entries.slice(0, n.index + 1).concat(e);
      return { entries, index: entries.length - 1 };
    });
  }, []);
  const value = useMemo(() => ({ nav, go }), [nav, go]);
  return <RouterCtx.Provider value={value}>{children}</RouterCtx.Provider>;
}

const useRouter = () => { const c = useContext(RouterCtx); if (!c) throw new Error('Router manquant'); return c; };

export function useLocation() {
  const { nav } = useRouter();
  const e = nav.entries[nav.index];
  return { pathname: e.path, search: e.search, key: String(e.key), canGoBack: nav.index > 0 };
}

export function useNavigate() {
  const { go } = useRouter();
  return useCallback((to: string | number, o?: { replace?: boolean }) => go(to, o), [go]);
}

export const useParams = <T extends Record<string, string | undefined> = Record<string, string | undefined>>() => useContext(ParamsCtx) as T;

export function useSearchParams(): [SearchParams, (next: string | Record<string, string> | SearchParams, o?: { replace?: boolean }) => void] {
  const { search, pathname } = useLocation();
  const { go } = useRouter();
  const sp = useMemo(() => new SearchParams(search), [search]);
  const set = useCallback((next: any, o?: { replace?: boolean }) => {
    const q = typeof next === 'string' ? next : next instanceof SearchParams ? next.toString() : new URLSearchParamsLike(next).toString();
    go(pathname + (q ? `?${q.replace(/^\?/, '')}` : ''), { replace: o?.replace ?? true });
  }, [go, pathname]);
  return [sp, set];
}
class URLSearchParamsLike {
  constructor(private o: Record<string, string>) {}
  toString() { return Object.entries(this.o).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&'); }
}

/* ───────── Routes ───────── */
export interface RouteProps { path?: string; element?: ReactElement; children?: ReactNode }
export function Route(_: RouteProps): null { return null; }

interface Compiled { path?: string; element?: ReactElement; kids: Compiled[] }
function compile(children: ReactNode): Compiled[] {
  const out: Compiled[] = [];
  Children.forEach(children, (c) => {
    if (!isValidElement(c)) return;
    const p = c.props as RouteProps;
    out.push({ path: p.path, element: p.element, kids: compile(p.children) });
  });
  return out;
}

function matchPath(pattern: string, path: string): Record<string, string> | null {
  if (pattern === '*') return {};
  const a = pattern.split('/').filter(Boolean);
  const b = path.split('/').filter(Boolean);
  if (a.length !== b.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

function resolve(routes: Compiled[], path: string): { chain: ReactElement[]; params: Record<string, string> } | null {
  for (const r of routes) {
    if (r.path === undefined) {
      const inner = resolve(r.kids, path);
      if (inner) return { chain: [r.element!, ...inner.chain], params: inner.params };
    } else {
      const m = matchPath(r.path, path);
      if (m && r.path !== '*') return { chain: [r.element!], params: m };
    }
  }
  // joker en dernier recours
  for (const r of routes) if (r.path === '*') return { chain: [r.element!], params: {} };
  for (const r of routes) if (r.path === undefined) { const inner = resolve(r.kids, path); if (inner) return { chain: [r.element!, ...inner.chain], params: inner.params }; }
  return null;
}

export function Routes({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const routes = useMemo(() => compile(children), [children]);
  const hit = resolve(routes, pathname);
  if (!hit) return null;
  let node: ReactNode = null;
  for (let i = hit.chain.length - 1; i >= 0; i--) {
    const inner = node;
    node = <OutletCtx.Provider value={inner}>{hit.chain[i]}</OutletCtx.Provider>;
  }
  return <ParamsCtx.Provider value={hit.params}>{node}</ParamsCtx.Provider>;
}

export const Outlet = () => <>{useContext(OutletCtx)}</>;

export function Navigate({ to, replace }: { to: string; replace?: boolean }) {
  const nav = useNavigate();
  useEffect(() => { nav(to, { replace: replace ?? true }); }, [to, replace, nav]);
  return null;
}

/* ───────── Liens ───────── */
interface LinkProps { to: string; className?: string; style?: StyleProp<ViewStyle>; children?: ReactNode; 'aria-label'?: string; 'aria-current'?: 'page' | undefined; replace?: boolean; 'data-testid'?: string }
export function Link({ to, replace, ...rest }: LinkProps) {
  const nav = useNavigate();
  return <Btn role="link" {...(rest as any)} onClick={() => nav(to, { replace })} />;
}
export const NavLink = Link;

/** Retour matériel Android : revient d'un écran dans l'historique ; à la racine, laisse le système quitter. */
export function useHardwareBack() {
  const { nav, go } = useRouter();
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (nav.index > 0) { go(-1); return true; }
      return false;
    });
    return () => sub.remove();
  }, [nav.index, go]);
}
