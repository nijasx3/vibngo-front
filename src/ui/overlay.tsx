/** Emplacements « portail » : le pied d'écran (boutons d'action) et les feuilles modales sont rendus par Layout. */
import { useId, useLayoutEffect, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { create } from 'zustand';
import { COLORS } from './tw';
import { Div, Btn, H2, TextCtx } from './prim';

interface FooterState { node: ReactNode; bare?: boolean }
interface OverlayState { footer: FooterState | null; sheets: Record<string, ReactNode>; setFooter: (n: FooterState | null) => void; setSheet: (id: string, n: ReactNode | null) => void }
export const useOverlay = create<OverlayState>((set) => ({
  footer: null,
  sheets: {},
  setFooter: (footer) => set({ footer }),
  setSheet: (id, n) => set((s) => {
    const sheets = { ...s.sheets };
    if (n === null) delete sheets[id]; else sheets[id] = n;
    return { sheets };
  }),
}));

/** Cadre commun des boutons d'action collés en bas d'écran. */
export function Footer({ children, bare }: { children: ReactNode; bare?: boolean }) {
  const set = useOverlay((s) => s.setFooter);
  useLayoutEffect(() => { set({ node: children, bare }); });
  useLayoutEffect(() => () => set(null), [set]);
  return null;
}

export function FooterHost() {
  const footer = useOverlay((s) => s.footer);
  if (!footer) return null;
  return <View style={[{ backgroundColor: COLORS.fond }, footer.bare ? null : { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12, gap: 8 }]}>{footer.node}</View>;
}

export function SheetHost() {
  const sheets = useOverlay((s) => s.sheets);
  return <>{Object.entries(sheets).map(([k, n]) => <View key={k} pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 40 }}>{n}</View>)}</>;
}

export function Sheet({ open, onClose, title, children, noClose }: { open: boolean; onClose: () => void; title: string; children: ReactNode; noClose?: boolean }) {
  const id = useId();
  const set = useOverlay((s) => s.setSheet);
  useLayoutEffect(() => {
    set(id, open ? (
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable accessibilityLabel="Fermer" onPress={onClose} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(52,50,50,.4)' }} />
        <View role="dialog" aria-label={title} style={{ maxHeight: '85%', backgroundColor: COLORS.fond, borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: 28 }}>
            <Div className="mb-3 flex items-center justify-between"><H2 className="t-section">{title}</H2>{!noClose && <Btn onClick={onClose} className="text-[13px] font-bold">Fermer</Btn>}</Div>
            {children}
          </ScrollView>
        </View>
      </View>
    ) : null);
  });
  useLayoutEffect(() => () => set(id, null), [set, id]);
  return null;
}
export { TextCtx, Platform };
