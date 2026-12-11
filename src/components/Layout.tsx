import { useEffect, useRef } from 'react';
import { Platform, ScrollView, View, useWindowDimensions, KeyboardAvoidingView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Navigate, Outlet, useLocation, useNavigate, useHardwareBack } from '../ui/router';
import { House, Plus, Search, User, Users } from '../ui/icons';
import { Btn, Div, Span } from '../ui/prim';
import { FooterHost, SheetHost } from '../ui/overlay';
import { COLORS } from '../ui/tw';
import { cx } from './ui';
import { LeaveDialog } from './Leave';
import { useGoto } from './goto';
import { useStore } from '../state/store';

const PUBLIC = ['/', '/signup'];
const HIDE_NAV = ['/', '/signup', '/intro', '/quiz', '/countries', '/result', '/destinations'];
/** Écrans qui gèrent eux-mêmes leur défilement (conversations) : pas de ScrollView englobant. */
const NO_SCROLL = (p: string) => p === '/vibi' || p.startsWith('/vibi/') || p === '/create/vibi' || p.startsWith('/messages/');
const SECTIONS: { to: string; label: string; match: string[] }[] = [
  { to: '/home', label: 'Accueil', match: ['/home', '/discover', '/vibi'] },
  { to: '/explore', label: 'Explorer', match: ['/explore', '/place', '/destination', '/event', '/events'] },
  { to: '/create', label: 'Créer', match: ['/create', '/proposal', '/modify', '/transport', '/manual', '/trip-saved', '/plan', '/prepare'] },
  { to: '/community', label: 'Communauté', match: ['/community', '/viber'] },
  { to: '/profile', label: 'Profil', match: ['/profile', '/settings', '/saved', '/network', '/trips', '/trip', '/upcoming', '/carnet', '/leg', '/trophies', '/trophy', '/rewards'] },
];
const ICONS = [House, Search, Plus, Users, User];

function NavBar({ pathname }: { pathname: string }) {
  const goto = useGoto();
  const insets = useSafeAreaInsets();
  const current = pathname.startsWith('/vibi/') ? 2 : SECTIONS.findIndex((s) => s.match.some((m) => pathname === m || pathname.startsWith(m + '/')));
  return (
    <Nav aria-label="Navigation principale" style={{ paddingBottom: Math.max(insets.bottom, 10) }} className="relative z-30 flex shrink-0 border-t border-trait bg-fond">
      {SECTIONS.map((s, i) => {
        const Icon = ICONS[i];
        const active = i === current;
        return (
          <Btn key={s.to} role="link" aria-label={s.label} aria-current={active ? 'page' : undefined} onClick={() => goto(s.to)} className="relative min-w-0 flex-1 items-center gap-0.5 pb-1 pt-2.5">
            {active && <Div className="absolute inset-x-3 top-0 h-0.5 bg-orange" />}
            {i === 2
              ? <Div className="h-6 w-6 items-center justify-center rounded-md bg-orange"><Icon size={16} strokeWidth={2.6} color="#fff" /></Div>
              : <Icon size={22} strokeWidth={1.7} />}
            <Span className={cx('max-w-full text-[10.5px]', active ? 'font-bold' : 'font-normal')}>{s.label}</Span>
          </Btn>
        );
      })}
    </Nav>
  );
}
import { Nav } from '../ui/prim';

function Toast() {
  const { toast, hideToast } = useStore();
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(hideToast, 2600);
    return () => clearTimeout(t);
  }, [toast, hideToast]);
  if (!toast) return null;
  return <Div role="status" pointerEvents="none" className="absolute inset-x-4 top-4 z-50 rounded-lg bg-brun px-4 py-3 shadow-xl"><Span className="text-center text-[13px] font-medium text-white">{toast}</Span></Div>;
}

/** Cadre mobile : plein écran sur téléphone, « device » 393×852 centré quand l'app tourne dans un navigateur de bureau. */
export default function Layout() {
  useHardwareBack();
  const nav = useNavigate();
  // Point d'entrée de test (Playwright) : permet d'ouvrir directement un écran. Sans effet pour l'utilisateur.
  if (Platform.OS === 'web' && typeof window !== 'undefined') (window as any).__go = (to: string) => nav(to);
  const { pathname } = useLocation();
  const user = useStore((s) => s.user);
  const scroller = useRef<any>(null);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const framed = Platform.OS === 'web' && width > 520;
  const showNav = !HIDE_NAV.includes(pathname);

  useEffect(() => { scroller.current?.scrollTo({ y: 0, animated: false }); }, [pathname]);

  // Gardes d'accès : sans utilisateur (ex. après un rafraîchissement), retour à l'accueil du parcours.
  if (!user && !PUBLIC.includes(pathname)) return <Navigate to="/" replace />;

  const frame = framed
    ? { width: 393, height: Math.min(852, height - 48), borderRadius: 44, borderWidth: 6, borderColor: COLORS.encre, overflow: 'hidden' as const }
    : { flex: 1, width: '100%' as const, paddingTop: Platform.OS === 'web' ? 0 : insets.top };

  return (
    <View style={{ flex: 1, backgroundColor: framed ? COLORS.sable : COLORS.fond, alignItems: 'center', justifyContent: 'center' }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[{ backgroundColor: COLORS.fond }, frame]} testID="phone-frame">
        <Toast />
        {NO_SCROLL(pathname)
          ? <View style={{ flex: 1 }}><Outlet /></View>
          : <ScrollView ref={scroller} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}><Outlet /></ScrollView>}
        <FooterHost />
        {showNav && <NavBar pathname={pathname} />}
        <LeaveDialog />
        <SheetHost />
      </KeyboardAvoidingView>
    </View>
  );
}
