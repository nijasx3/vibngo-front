/**
 * Primitives « façon web » : Div, Span, P, H1…, Btn, Img, Inp… acceptent className (Tailwind), data-testid, aria-*,
 * onClick et onChange, et se rendent avec View / Text / Pressable / Image / TextInput de React Native.
 */
import { Children, Fragment, createContext, isValidElement, useContext, useMemo, useRef, type ReactElement, type ReactNode } from 'react';
import { Image, Platform, Pressable, ScrollView, Text, TextInput, View, type ImageSourcePropType, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { COLORS, hasText, parse, type Parsed, type TextProps } from './tw';

/* ───────── Contexte typographique (héritage CSS émulé) ───────── */
type Ctx = TextProps & { lines?: number; mono?: boolean };
export type { Ctx };
const BASE: Ctx = { color: COLORS.brun, fontSize: 16, lhr: 1.5, fontWeight: '400' };
export const TextCtx = createContext<Ctx>(BASE);

const FAMILIES: Record<number, string> = { 300: 'SpaceGrotesk_300Light', 400: 'SpaceGrotesk_400Regular', 500: 'SpaceGrotesk_500Medium', 600: 'SpaceGrotesk_600SemiBold', 700: 'SpaceGrotesk_700Bold' };
function weightNum(w: any): number {
  if (w === 'bold') return 700;
  if (w === 'normal' || w === undefined) return 400;
  const n = Number(w);
  return n >= 800 ? 700 : n <= 350 ? (n < 250 ? 300 : 300) : n;
}
export function textStyle(c: Ctx, extra?: { lhr?: number }): TextStyle {
  const w = weightNum(c.fontWeight);
  const fontSize = c.fontSize ?? 16;
  const lineHeight = c.lineHeight ?? (c.lhr ? c.lhr * fontSize : undefined);
  const fam = c.mono ? (w >= 600 ? 'SpaceMono_700Bold' : 'SpaceMono_400Regular') : FAMILIES[w] ?? FAMILIES[400];
  const st: any = { color: c.color, fontSize, fontFamily: fam, flexShrink: 1 };
  if (lineHeight) st.lineHeight = lineHeight;
  if (c.lsr !== undefined) st.letterSpacing = c.lsr * fontSize; else if (c.letterSpacing !== undefined) st.letterSpacing = c.letterSpacing;
  if (c.textAlign) st.textAlign = c.textAlign;
  if (c.textTransform) st.textTransform = c.textTransform;
  if (c.fontStyle) st.fontStyle = c.fontStyle;
  if (c.textDecorationLine) st.textDecorationLine = c.textDecorationLine;
  void extra;
  return st;
}

/* ───────── Types communs ───────── */
export interface WebProps {
  className?: string;
  style?: any;
  children?: ReactNode;
  onClick?: (e?: any) => void;
  disabled?: boolean;
  id?: string;
  role?: string;
  title?: string;
  hidden?: boolean;
  'data-testid'?: string;
  'aria-label'?: string;
  'aria-selected'?: boolean;
  'aria-pressed'?: boolean;
  'aria-checked'?: boolean;
  'aria-current'?: string;
  'aria-hidden'?: boolean;
  'aria-live'?: string;
  'aria-modal'?: boolean;
  'aria-disabled'?: boolean;
  'aria-expanded'?: boolean;
  type?: string;
  [k: string]: any;
}

const stubEvent = { preventDefault() {}, stopPropagation() {} };

export function a11y(p: WebProps) {
  const o: Record<string, any> = {};
  if (p['data-testid']) o.testID = p['data-testid'];
  if (p['aria-label']) { o['aria-label'] = p['aria-label']; o.accessibilityLabel = p['aria-label']; }
  if (p.role) o.role = p.role;
  for (const k of ['aria-selected', 'aria-checked', 'aria-pressed', 'aria-current', 'aria-hidden', 'aria-live', 'aria-modal', 'aria-expanded', 'aria-disabled'] as const) if (p[k] !== undefined) o[k] = p[k];
  if (p['aria-pressed'] !== undefined || p['aria-selected'] !== undefined || p['aria-checked'] !== undefined) o.accessibilityState = { selected: p['aria-selected'], checked: p['aria-checked'], disabled: p.disabled };
  return o;
}

/* ───────── Enfants : texte nu → <Text>, grille, séparateurs ───────── */
const TEXT_TYPES = new Set<any>();
const INLINE = new Set<any>();
const isTextual = (c: any) => {
  if (!isValidElement(c)) return false;
  const t = (c as ReactElement).type;
  if (t === Fragment) return true;
  if (t === Span) return !spanIsBox((c as ReactElement).props as WebProps);
  return TEXT_TYPES.has(t);
};
function hasBoxChild(children: ReactNode): boolean {
  let box = false;
  Children.forEach(children, (c) => {
    if (box || c === null || c === undefined || typeof c === 'boolean' || typeof c === 'string' || typeof c === 'number') return;
    if (Array.isArray(c)) { if (hasBoxChild(c)) box = true; return; }
    if (isValidElement(c)) {
      if ((c as ReactElement).type === Fragment) { if (hasBoxChild((c as any).props.children)) box = true; return; }
      if (!isTextual(c)) box = true;
    }
  });
  return box;
}

/** Vrai si les enfants ne sont que du texte « en ligne » (chaînes, span, b, br) avec au moins un élément : on les fait couler dans un seul <Text>. */
function isInlineFlow(children: ReactNode): boolean {
  let el = false; let ok = true;
  const walk = (c: ReactNode) => {
    if (!ok || c === null || c === undefined || typeof c === 'boolean' || typeof c === 'string' || typeof c === 'number') return;
    if (Array.isArray(c)) { c.forEach(walk); return; }
    if (isValidElement(c)) {
      if ((c as ReactElement).type === Fragment) { walk((c as any).props.children); return; }
      const t = (c as ReactElement).type;
      if (t === Span ? !spanIsBox((c as ReactElement).props as WebProps) : INLINE.has(t)) { el = true; return; }
    }
    ok = false;
  };
  walk(children);
  return ok && el;
}

function Run({ text }: { text: string }) {
  const ctx = useContext(TextCtx);
  return <Text style={textStyle(ctx)} numberOfLines={ctx.lines}>{text}</Text>;
}

function wrapStrings(children: ReactNode, keyPrefix = 'r'): ReactNode[] {
  const out: ReactNode[] = [];
  let buf = '';
  let n = 0;
  const flush = () => { if (buf.trim() !== '' || buf.includes(' ')) out.push(<Run key={`${keyPrefix}${n++}`} text={buf} />); buf = ''; };
  const walk = (c: ReactNode) => {
    if (c === null || c === undefined || typeof c === 'boolean') return;
    if (typeof c === 'string' || typeof c === 'number') { buf += String(c); return; }
    if (Array.isArray(c)) { c.forEach(walk); return; }
    if (isValidElement(c) && (c as ReactElement).type === Fragment) { walk((c as any).props.children); return; }
    if (isValidElement(c) && isTextual(c)) { flush(); out.push(c); return; }
    flush(); out.push(c);
  };
  walk(children);
  flush();
  return out;
}

function Separator({ dir, color }: { dir: 'x' | 'y'; color: string }) {
  return <View style={dir === 'x' ? { width: 1, alignSelf: 'stretch', backgroundColor: color } : { height: 1, alignSelf: 'stretch', backgroundColor: color }} />;
}

function renderKids(children: ReactNode, p: Parsed): ReactNode {
  let kids: ReactNode[] = wrapStrings(children);
  if (p.cols) {
    const flat = Children.toArray(kids);
    const rows: ReactNode[][] = [];
    for (let i = 0; i < flat.length; i += p.cols) rows.push(flat.slice(i, i + p.cols));
    const gx = p.gapX ?? p.gap ?? 0;
    const gy = p.gapY ?? p.gap ?? 0;
    kids = rows.map((r, ri) => (
      <View key={ri} style={{ flexDirection: 'row', gap: gx, marginTop: ri ? gy : 0, alignItems: 'stretch' }}>
        {r.map((c, ci) => <Fragment key={ci}>{p.divide && ci > 0 && <Separator dir="x" color={p.divide.color} />}<View style={{ flex: 1, flexBasis: 0, minWidth: 0 }}>{c}</View></Fragment>)}
        {Array.from({ length: p.cols! - r.length }).map((_, i) => <View key={`pad${i}`} style={{ flex: 1, flexBasis: 0 }} />)}
      </View>
    ));
  } else if (p.divide) {
    const flat = Children.toArray(kids);
    kids = flat.flatMap((c, i) => (i ? [<Separator key={`s${i}`} dir={p.divide!.dir} color={p.divide!.color} />, c] : [c]));
  }
  return kids;
}

/* ───────── Boîte générique ───────── */
const PAD_KEYS = ['padding', 'paddingHorizontal', 'paddingVertical', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight', 'paddingStart', 'paddingEnd', 'gap', 'rowGap', 'columnGap', 'flexDirection', 'flexWrap', 'alignItems', 'justifyContent'];

function Box(props: WebProps & { press?: boolean; ref?: any }) {
  const { ref, className, style, children, onClick, disabled, press, ...rest } = props;
  const p = parse(className, !!disabled);
  const ctx = useContext(TextCtx);
  if (!press && !onClick && !p.scrollX && !p.scrollY && !p.cols && !p.divide && (p.view as any).flexDirection === undefined && (p.view as any).alignItems === undefined && (p.view as any).justifyContent === undefined && (p.view as any).width === undefined && (p.view as any).height === undefined && !style && isInlineFlow(children)) return <TextBase {...props} />;
  const childCtx = useMemo<Ctx>(() => (hasText(p.text) || p.lines || press ? { ...ctx, ...p.text, ...(p.lines ? { lines: p.lines } : {}), ...(p.mono ? { mono: true } : {}), ...(press && !p.text.textAlign && !ctx.textAlign ? { textAlign: 'center' as const } : {}) } : ctx), [ctx, p, press]);
  const base: ViewStyle = { flexShrink: 1, ...(press ? { justifyContent: 'center' as const } : null), ...p.view };
  const content = <TextCtx.Provider value={childCtx}>{renderKids(children, p)}</TextCtx.Provider>;
  const common = a11y({ ...rest, disabled });

  if (p.scrollX || p.scrollY) {
    const inner: any = {};
    const outer: any = { ...base };
    for (const k of PAD_KEYS) if ((outer as any)[k] !== undefined) { inner[k] = (outer as any)[k]; delete (outer as any)[k]; }
    if (p.scrollX && !inner.flexDirection) inner.flexDirection = 'row';
    delete outer.flexDirection;
    if (p.scrollY) inner.flexGrow = 1;
    const sv = (
      <ScrollView horizontal={!!p.scrollX} showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} nestedScrollEnabled keyboardShouldPersistTaps="handled"
        style={[p.scrollX ? { flexGrow: 0 } : { flexShrink: 1 }, outer, style as any]} contentContainerStyle={inner} {...common}>
        {content}
      </ScrollView>
    );
    return sv;
  }
  if (onClick || press) {
    return (
      <Pressable ref={ref as any} disabled={disabled} onPress={(e) => onClick?.({ ...stubEvent, ...(e as any) })} role={(rest.role ?? 'button') as any} {...common}
        style={({ pressed }) => [base, style as any, pressed && !disabled ? { opacity: 0.85 } : null]}>
        {content}
      </Pressable>
    );
  }
  return <View ref={ref} style={[base, style as any]} {...common}>{content}</View>;
}

export const Div = Box;
export const Section = Box;
export const Article = Box;
export const Nav = Box;
export const Main = Box;
export const Ul = Box;
export const Ol = Box;
export const Li = Box;
export const Label = Box;
export function Btn(props: WebProps) {
  const form = useContext(FormCtx);
  const { onClick, type, ...r } = props;
  const click = (e?: any) => { if (onClick) onClick(e); else if (type === 'submit') form?.(); };
  return <Box {...r} onClick={click} press />;
}

/* ───────── Formulaires ───────── */
export const FormCtx = createContext<null | (() => void)>(null);
export function Form({ onSubmit, children, ...r }: WebProps & { onSubmit?: (e: any) => void }) {
  return <FormCtx.Provider value={() => onSubmit?.({ preventDefault() {}, stopPropagation() {} })}><Box {...r}>{children}</Box></FormCtx.Provider>;
}

/* ───────── Texte ───────── */
function TextBase(props: WebProps & { weight?: number; textual?: boolean }) {
  const { className, style, children, onClick, weight, ...rest } = props;
  const ctx = useContext(TextCtx);
  const p = parse(className);
  if (hasBoxChild(children)) return <Box {...props} />;
  const merged: Ctx = { ...ctx, ...p.text, ...(weight ? { fontWeight: String(weight) } : {}), ...(p.mono ? { mono: true } : {}) };
  const st = textStyle(merged);
  const kids = Children.toArray(children).flatMap((c) => (isValidElement(c) && (c as ReactElement).type === Fragment ? Children.toArray((c as any).props.children) : [c]));
  const inner = (
    <TextCtx.Provider value={merged}>{kids}</TextCtx.Provider>
  );
  const lines = p.lines ?? ctx.lines;
  return (
    <Text style={[st, p.view as any, style as any]} numberOfLines={lines} onPress={onClick ? () => onClick(stubEvent) : undefined} {...a11y(rest)}>
      {inner}
    </Text>
  );
}
const mk = (weight?: number) => (props: WebProps) => <TextBase {...props} weight={weight} />;
export const P = mk();
export const B = mk(700);
export const H1 = mk(700);
export const H2 = mk(700);
export const H3 = mk(700);
export const Strong = mk(700);
export const Br = () => <Text>{'\n'}</Text>;

/** span : texte en ligne, ou boîte quand la classe demande une mise en page (flex, block, dimensions…). */
const LAYOUT_KEYS = ['display', 'flexDirection', 'flex', 'flexGrow', 'flexBasis', 'width', 'height', 'minWidth', 'minHeight', 'maxWidth', 'maxHeight', 'alignItems', 'justifyContent', 'position', 'overflow', 'gap', 'alignSelf', 'aspectRatio'];
function spanIsBox(props: WebProps) {
  const p = parse(props.className, !!props.disabled);
  return !!(p.box || p.scrollX || p.scrollY || p.divide || LAYOUT_KEYS.some((k) => (p.view as any)[k] !== undefined) || hasBoxChild(props.children) || props.onClick);
}
export function Span(props: WebProps) {
  return spanIsBox(props) ? <Box {...props} /> : <TextBase {...props} />;
}
TEXT_TYPES.add(P); TEXT_TYPES.add(B); TEXT_TYPES.add(H1); TEXT_TYPES.add(H2); TEXT_TYPES.add(H3); TEXT_TYPES.add(Strong); TEXT_TYPES.add(Br); TEXT_TYPES.add(Run);
INLINE.add(B); INLINE.add(Strong); INLINE.add(Br);
// Span peut se rendre en boîte : il n'est « textuel » que sans classes de mise en page — décidé à l'exécution par hasBoxChild/Box.

/* ───────── Images ───────── */
export function Img({ src, className, style, alt, ...rest }: WebProps & { src?: ImageSourcePropType | string | null; alt?: string }) {
  const p = parse(className);
  const source: ImageSourcePropType | undefined = typeof src === 'string' ? { uri: src } : (src as any) ?? undefined;
  const v: any = { ...p.view };
  if ((v.width === undefined) !== (v.height === undefined) && typeof src === 'number') {
    const a = Image.resolveAssetSource(src);
    if (a?.width && a?.height) { v.aspectRatio = a.width / a.height; v.maxWidth = '100%'; }
  }
  if (v.flexShrink === undefined) v.flexShrink = 0;
  if (!source) return <View style={[v, style as any]} />;
  return <Image source={source} resizeMode={p.resize ?? (v.aspectRatio ? 'contain' : 'stretch')} style={[v, style as any]} accessibilityLabel={alt || undefined} accessible={!!alt} {...a11y(rest)} />;
}

export function ScrollEnd({ children, className, ...rest }: WebProps) {
  const ref = useRef<any>(null);
  const p = parse(className);
  const inner: any = {};
  const outer: any = { flex: 1, ...p.view };
  for (const k of PAD_KEYS) if (outer[k] !== undefined) { inner[k] = outer[k]; delete outer[k]; }
  const ctx = useContext(TextCtx);
  return (
    <ScrollView ref={ref} style={outer} contentContainerStyle={inner} onContentSizeChange={() => ref.current?.scrollToEnd({ animated: false })} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} {...a11y(rest)}>
      <TextCtx.Provider value={hasText(p.text) ? { ...ctx, ...p.text } : ctx}>{renderKids(children, p)}</TextCtx.Provider>
    </ScrollView>
  );
}
