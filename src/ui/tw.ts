/**
 * Pont Tailwind → React Native.
 * Les écrans sont écrits avec les mêmes classes que la version web ; `cls()` les traduit en styles RN (via twrnc)
 * en gérant les différences de modèle de mise en page (flex = ligne, grille, débordement, polices par graisse…).
 */
import { create } from 'twrnc';
import type { ViewStyle } from 'react-native';

export const COLORS = {
  fond: '#fbf9f7',
  sable: '#f1e9e2',
  brun: '#5a2e1f',
  orange: '#e86c3c',
  'orange-dark': '#cf5a2b',
  rouille: '#b54822',
  encre: '#343232',
  muted: '#7a6358',
  trait: '#e8dfd7',
  vert: '#dbe7d6',
};

const tw = create({ theme: { extend: { colors: COLORS } } });

/** Échelle typographique (équivalent des classes .t-* du CSS web). */
const TYPE: Record<string, TextProps> = {
  't-title': { fontSize: 26, lhr: 1.1, fontWeight: '700', lsr: -0.01 },
  't-hero': { fontSize: 32, lhr: 1.05, fontWeight: '700', lsr: -0.015 },
  't-section': { fontSize: 20, lhr: 1.15, fontWeight: '700' },
  't-h3': { fontSize: 16, lhr: 1.25, fontWeight: '700' },
  't-label': { fontSize: 11, lhr: 1.3, fontWeight: '700' },
  't-body': { fontSize: 13, lhr: 1.45, fontWeight: '400' },
  't-small': { fontSize: 11, lhr: 1.4, fontWeight: '400' },
  't-micro': { fontSize: 10, lhr: 1.3, fontWeight: '500', lsr: 0.04, textTransform: 'uppercase' },
};

const TEXT_KEYS = ['lhr', 'lsr', 'color', 'fontSize', 'lineHeight', 'fontWeight', 'fontFamily', 'letterSpacing', 'textAlign', 'textTransform', 'fontStyle', 'textDecorationLine'] as const;
export type TextProps = Partial<Record<(typeof TEXT_KEYS)[number], any>>;

export interface Parsed {
  /** style de la vue (sans propriétés typographiques) */
  view: ViewStyle;
  /** propriétés typographiques héritées par les textes descendants */
  text: TextProps;
  lines?: number;
  box?: boolean;
  cols?: number;
  gap?: number;
  gapX?: number;
  gapY?: number;
  divide?: { dir: 'x' | 'y'; color: string };
  scrollX?: boolean;
  scrollY?: boolean;
  resize?: 'cover' | 'contain' | 'stretch';
  mono?: boolean;
  hidden?: boolean;
}

const DROP = /^(transition|duration|ease|delay|animate|fade-up|spin|dot$|scroll-area|cursor-|select-|outline|resize|whitespace|break-|snap-|will-change|touch-|appearance|align-|inline$|inline-block$|block$|bg-gradient|from-|via-|to-(?!\[)|backdrop|grayscale|object-(?!cover|contain|fill)|list-|placeholder|sr-only)/;
const VARIANT = /^(hover|focus|focus-visible|focus-within|active|group-hover|peer|sm|md|lg|before|after|first|last|odd|even|motion-reduce|motion-safe|dark|aria-[a-z]+|data-[a-z]+):/;

const LH: Record<string, number> = { none: 1, tight: 1.25, snug: 1.375, normal: 1.5, relaxed: 1.625, loose: 2 };
const TRACK: Record<string, number> = { tighter: -0.05, tight: -0.025, normal: 0, wide: 0.025, wider: 0.05, widest: 0.1 };

const cache = new Map<string, Parsed>();
export const unknownTokens = new Set<string>();

function toStyle(str: string): Record<string, any> {
  if (!str) return {};
  const origWarn = console.warn;
  console.warn = (m: any, ...r: any[]) => {
    if (typeof m === 'string' && m.includes('unknown or invalid utility')) unknownTokens.add(m.replace(/`/g, '').replace(' unknown or invalid utility', ''));
    else origWarn(m, ...r);
  };
  try { return tw.style(str) as Record<string, any>; } finally { console.warn = origWarn; }
}

export function parse(className = '', disabled = false): Parsed {
  const key = className + (disabled ? '|d' : '');
  const hit = cache.get(key);
  if (hit) return hit;

  const out: Parsed = { view: {}, text: {} };
  const keep: string[] = [];
  const extra: Record<string, any> = {};
  let typeStyle: TextProps = {};
  const raw = className.split(/\s+/).filter(Boolean);
  const set = new Set(raw);

  for (let tok of raw) {
    if (tok.startsWith('disabled:')) { if (!disabled) continue; tok = tok.slice(9); }
    if (VARIANT.test(tok)) continue;
    if (TYPE[tok]) { typeStyle = { ...typeStyle, ...TYPE[tok] }; continue; }
    if (tok === 'block' || tok === 'inline-block') { out.box = true; continue; }
    if (tok === 'flex' || tok === 'inline-flex') { out.box = true; if (!set.has('flex-col') && !set.has('flex-col-reverse') && !set.has('flex-row-reverse')) keep.push('flex-row'); else keep.push('flex'); continue; }
    if (tok === 'grid') { out.box = true; continue; }
    let m: RegExpMatchArray | null;
    if ((m = tok.match(/^grid-cols-(\d+)$/))) { out.cols = +m[1]; continue; }
    if (tok === 'truncate') { out.lines = 1; keep.push('overflow-hidden'); continue; }
    if ((m = tok.match(/^line-clamp-(\d+)$/))) { out.lines = +m[1]; continue; }
    if ((m = tok.match(/^leading-(\w+)$/)) && LH[m[1]]) { extra.__lhr = LH[m[1]]; continue; }
    if ((m = tok.match(/^tracking-(\w+)$/)) && m[1] in TRACK) { extra.__lsr = TRACK[m[1]]; continue; }
    if (tok === 'font-mono') { out.mono = true; continue; }
    if (tok === 'font-sans') continue;
    if (tok === 'object-cover') { out.resize = 'cover'; continue; }
    if (tok === 'object-contain') { out.resize = 'contain'; continue; }
    if (tok === 'object-fill') { out.resize = 'stretch'; continue; }
    if (tok === 'overflow-x-auto' || tok === 'overflow-x-scroll') { out.scrollX = true; continue; }
    if (tok === 'overflow-y-auto' || tok === 'overflow-y-scroll' || tok === 'overflow-auto') { out.scrollY = true; continue; }
    if (tok === 'overflow-x-hidden' || tok === 'overflow-y-hidden') { keep.push('overflow-hidden'); continue; }
    if (tok === 'sticky' || tok === 'fixed') { keep.push('absolute'); continue; }
    if (tok === 'hidden' || tok === 'sr-only') { out.hidden = true; continue; }
    if (tok === 'pointer-events-none') { extra.pointerEvents = 'none'; continue; }
    if ((m = tok.match(/^divide-(x|y)$/))) { out.divide = { dir: m[1] as 'x' | 'y', color: out.divide?.color ?? COLORS.trait }; continue; }
    if ((m = tok.match(/^divide-(.+)$/)) && !/^(x|y)-/.test(m[1])) { const c = toStyle('bg-' + m[1]).backgroundColor; out.divide = { dir: out.divide?.dir ?? 'x', color: c ?? COLORS.trait }; continue; }
    if ((m = tok.match(/^ring-(\d+)$/))) { extra.__ring = +m[1]; continue; }
    if ((m = tok.match(/^ring-(.+)$/))) { extra.__ringColor = toStyle('bg-' + m[1]).backgroundColor; continue; }
    if ((m = tok.match(/^shadow-\[(.+)\]$/))) { extra.boxShadow = m[1].replace(/_/g, ' '); continue; }
    if ((m = tok.match(/^gap-x-(.+)$/))) { out.gapX = toStyle('gap-' + m[1]).gap; keep.push(tok); continue; }
    if ((m = tok.match(/^gap-y-(.+)$/))) { out.gapY = toStyle('gap-' + m[1]).gap; keep.push(tok); continue; }
    if ((m = tok.match(/^gap-(.+)$/))) { out.gap = toStyle(tok).gap; keep.push(tok); continue; }
    if (DROP.test(tok)) continue;
    keep.push(tok);
  }
  const style = toStyle(keep.join(' ')) as any;
  if (extra.__ring) {
    style.boxShadow = `0 0 0 ${extra.__ring}px ${extra.__ringColor ?? COLORS.orange}`;
    delete extra.__ring; delete extra.__ringColor;
  }
  for (const k of Object.keys(extra)) if (!k.startsWith('__')) style[k] = extra[k];
  // Tailwind v4 : une bordure sans couleur explicite prend la couleur du texte.
  const hasW = Object.keys(style).some((k) => /^border(Top|Bottom|Left|Right)?Width$/.test(k));
  const hasC = Object.keys(style).some((k) => /^border(Top|Bottom|Left|Right)?Color$/.test(k));
  if (hasW && !hasC) style.borderColor = COLORS.brun;
  const t: any = { ...typeStyle };
  for (const k of TEXT_KEYS) if (style[k] !== undefined) { t[k] = style[k]; delete style[k]; }
  if (style.textShadow) delete style.textShadow;
  if (extra.__lhr) { t.lhr = extra.__lhr; delete style.__lhr; }
  if (extra.__lsr) { t.lsr = extra.__lsr; delete style.__lsr; }
  if (t.lineHeight !== undefined) delete t.lhr;
  out.view = style;
  out.text = t;
  if (out.hidden) out.view = { ...out.view, display: 'none' };
  cache.set(key, out);
  return out;
}

export const hasText = (p: TextProps) => Object.keys(p).length > 0;
