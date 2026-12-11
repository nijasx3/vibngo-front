import type { ReactNode } from 'react';
import { useNavigate } from '../ui/router';
import { useGoto } from './goto';
import { useStore } from '../state/store';
import { buildNotifications } from '../lib/notifications';
import { ArrowLeft, Bell, Check, ChevronRight, ImageOff, Star } from '../ui/icons';
import { Btn, Div, H1, H2, Img, P, Span, type WebProps } from '../ui/prim';

export { cx, img } from '../ui/assets';
import { cx, img } from '../ui/assets';
export { Footer, Sheet } from '../ui/overlay';
import { Sheet } from '../ui/overlay';

export function Logo({ className }: { className?: string }) {
  return (
    <Span aria-label="Vibngo" className={cx('font-sans text-[22px] font-bold leading-none tracking-tight text-encre', className)}>
      Vibn<Span className="text-orange">go</Span>
    </Span>
  );
}

/** Barre supérieure : logo, Messages, puce Vibi, cloche. Les écrans « bientôt » pointent vers /soon. */
function GLink({ to, ...p }: WebProps & { to: string }) {
  const goto = useGoto();
  return <Btn role="link" {...p} onClick={() => goto(to)} />;
}

export function TopBar({ bare = false }: { bare?: boolean }) {
  const s = useStore();
  if (bare) return <Div className="px-5 pb-1 pt-4"><Logo /></Div>;
  const unreadMsg = Object.values(s.messages).some((l) => l.some((m) => m.unread));
  const unreadNotif = s.user ? buildNotifications({ trip: s.user.current_itinerary, params: s.user.parameters, request: s.friendRequest, messages: s.messages, collab: s.collab, read: s.readNotifs }).some((n) => n.unread) : false;
  return (
    <Div className="flex items-center gap-2 px-5 pb-1 pt-4">
      <GLink to="/home" aria-label="Accueil"><Logo /></GLink>
      <Div className="flex-1" />
      <GLink to="/messages" className="relative text-[15px] font-medium text-brun">Messages{unreadMsg && <Span data-testid="msg-dot" aria-label="Nouveau message" className="absolute -right-2 top-0 h-2 w-2 rounded-full bg-orange" />}</GLink>
      <GLink to="/vibi" aria-label="Ouvrir Vibi, ton assistant" className="flex h-9 items-center gap-2 rounded-lg bg-sable pl-1 pr-3 text-[13px] font-medium">
        <Span className="h-7 w-7 overflow-hidden rounded-full bg-white"><Img src={img('vibi-pastille.png')} alt="" className="h-full w-full object-cover" /></Span>Vibi
      </GLink>
      <GLink to="/notifications" aria-label={unreadNotif ? 'Notifications (non lues)' : 'Notifications'} className="relative p-1">
        <Bell size={20} strokeWidth={1.8} />
        {unreadNotif && <Span data-testid="bell-dot" className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-orange" />}
      </GLink>
    </Div>
  );
}

export function Header({ title, subtitle, back = true, onBack, right, lead }: { title?: string; subtitle?: string; back?: boolean; onBack?: () => void; right?: ReactNode; lead?: string }) {
  const nav = useNavigate();
  return (
    <Div className="px-5 pb-3 pt-2">
      <Div className="flex items-center gap-2">
        {back && <Btn aria-label="Retour" onClick={onBack ?? (() => nav(-1))} className="-ml-1 flex h-9 w-9 items-center justify-center rounded-full"><ArrowLeft size={22} strokeWidth={1.8} /></Btn>}
        {lead && <Span className="t-micro text-muted">{lead}</Span>}
        <Div className="flex-1" />
        {right}
      </Div>
      {title && <H1 className="t-title mt-1">{title}</H1>}
      {subtitle && <P className="t-small mt-1 text-muted">{subtitle}</P>}
    </Div>
  );
}

type BtnProps = WebProps & { variant?: 'primary' | 'secondary' | 'orange' | 'light'; stripe?: boolean };
export function Button({ variant = 'primary', stripe = true, className, children, ...p }: BtnProps) {
  const base = 'relative flex min-h-12 w-full items-center justify-center rounded-lg px-4 text-[16px] font-bold disabled:opacity-40';
  const v = {
    primary: 'bg-brun text-white',
    secondary: 'bg-sable text-brun border border-brun/60',
    orange: 'bg-orange text-white',
    light: 'bg-sable text-brun',
  }[variant];
  const bar = stripe && (variant === 'primary' || variant === 'secondary');
  return <Btn className={cx(base, v, className)} {...p}>{bar && <Div pointerEvents="none" className="absolute inset-y-0 left-0 w-1 rounded-l-lg bg-orange" />}{children}</Btn>;
}

/** Carte « libellé + valeur » (champ de formulaire ou ligne sélectionnable). */
export function Field({ label, value, onClick, placeholder, accent, children }: { label: string; value?: string; onClick?: () => void; placeholder?: string; accent?: boolean; children?: ReactNode }) {
  const inner = (
    <>
      <Span className="t-label block">{label}</Span>
      {children ?? <Span className={cx('t-body mt-0.5 block', !value && 'text-muted')}>{value || placeholder}</Span>}
    </>
  );
  const cls = cx('relative block w-full rounded-lg bg-sable px-4 py-3 text-left', accent && 'border-l-[3px] border-orange');
  return onClick ? (
    <Btn onClick={onClick} className={cls}>{inner}<Div className="absolute inset-y-0 right-3 justify-center"><ChevronRight size={16} /></Div></Btn>
  ) : <Div className={cls}>{inner}</Div>;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Btn role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cx('relative h-7 w-12 shrink-0 rounded-full transition-colors', checked ? 'bg-orange' : 'bg-brun')}>
      <Span className={cx('absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
    </Btn>
  );
}

export function Tabs({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <Div role="tablist" className="flex border-b border-trait px-5">
      {items.map((t) => (
        <Btn key={t} role="tab" aria-selected={t === value} onClick={() => onChange(t)}
          className={cx('relative flex-1 pb-2.5 pt-2 text-[14px]', t === value ? 'font-bold' : 'font-normal text-muted')}>
          {t}{t === value && <Span className="absolute inset-x-1 -bottom-px h-0.5 bg-orange" />}
        </Btn>
      ))}
    </Div>
  );
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return <Btn onClick={onClick} aria-pressed={active} className={cx('rounded-md px-3 py-1.5 text-[12px] font-medium', active ? 'bg-brun text-white' : 'bg-sable text-brun')}>{children}</Btn>;
}

export function StepBadge({ n }: { n: number }) {
  return <Span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-rouille text-[12px] font-bold text-white">{n}</Span>;
}

export function Stars({ value, size = 13 }: { value: number; size?: number }) {
  return (
    <Span className="inline-flex gap-0.5 text-orange" aria-label={`${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} fill={i <= value ? 'currentColor' : 'none'} strokeWidth={1.6} />)}
    </Span>
  );
}

export function SectionTitle({ children, action, onAction, sub }: { children: ReactNode; action?: string; onAction?: () => void; sub?: string }) {
  return (
    <Div className="mb-3">
      <Div className="flex items-baseline justify-between">
        <H2 className="t-section">{children}</H2>
        {action && <Btn onClick={onAction} className="text-[12px] font-bold">{action}</Btn>}
      </Div>
      {sub && <P className="t-small mt-0.5 text-muted">{sub}</P>}
    </Div>
  );
}

export function Photo({ src, alt = '', className }: { src?: string | null; alt?: string; className?: string }) {
  return src
    ? <Img src={/^(https?:|file:|data:|blob:)/.test(src) ? src : img(src)} alt={alt} loading="lazy" className={cx('object-cover', className)} />
    : <Div aria-hidden className={cx('flex items-center justify-center bg-sable', className)}><ImageOff size={18} color="#c9b8ac" /></Div>;
}

export function Avatar({ initials, size = 40, tone = 'rose' }: { initials: string; size?: number; tone?: 'rose' | 'sable' }) {
  return (
    <Div style={{ width: size, height: size }} aria-hidden
      className={cx('shrink-0 items-center justify-center rounded-full', tone === 'rose' ? 'bg-[#e9a79c]' : 'bg-sable')}>
      <Span style={{ fontSize: size * 0.36, lineHeight: size * 0.5 }} className={cx('font-medium', tone === 'rose' ? 'text-white' : 'text-brun')}>{initials}</Span>
    </Div>
  );
}

/** Carte photo avec bandeau brun en bas (destination, voyage). */
export function PhotoCard({ src, title, sub, label, height = 'h-44', right, onClick }: { src?: string | null; title: string; sub?: string; label?: string; height?: string; right?: ReactNode; onClick?: () => void }) {
  const Tag = onClick ? Btn : Div;
  return (
    <Tag onClick={onClick} className="w-full overflow-hidden rounded-xl text-left">
      <Photo src={src} className={cx('w-full', height)} />
      <Div className="flex items-center justify-between bg-brun px-4 py-3 text-white">
        <Div>
          {label && <Div className="t-micro text-white/70">{label}</Div>}
          <Div className="text-[24px] font-bold leading-tight">{title}</Div>
          {sub && <Div className="t-small text-white/85">{sub}</Div>}
        </Div>
        {right}
      </Div>
    </Tag>
  );
}

export function ListRow({ src, title, sub, onClick, right, testId }: { src?: string | null; title: string; sub?: string; onClick?: () => void; right?: ReactNode; testId?: string }) {
  return (
    <Div data-testid={testId} className="flex items-center gap-3 rounded-lg bg-white p-2 shadow-[0_1px_0_rgba(90,46,31,.06)]">
      <Btn onClick={onClick} className="flex flex-1 items-center gap-3 text-left">
        {src !== undefined && <Photo src={src} className="h-12 w-12 shrink-0 rounded-md" />}
        <Span className="min-w-0 flex-1"><Span className="t-h3 block truncate text-[15px]">{title}</Span>{sub && <Span className="t-small block text-muted">{sub}</Span>}</Span>
      </Btn>
      {right ?? (onClick && <ChevronRight size={18} className="mr-1" />)}
    </Div>
  );
}

/** Choix dans une liste (transport, budget…) présenté dans une feuille. */
export function PickerSheet({ open, onClose, title, options, value, onPick }: { open: boolean; onClose: () => void; title: string; options: { label: string; value: string }[]; value: string; onPick: (v: string) => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <Div className="flex flex-col gap-2">
        {options.map((o) => (
          <Btn key={o.value} onClick={() => { onPick(o.value); onClose(); }} className="flex items-center justify-between rounded-lg bg-sable px-4 py-3 text-left text-[14px]">
            <Span>{o.label}</Span>{o.value === value && <Check size={16} className="text-orange" />}
          </Btn>
        ))}
      </Div>
    </Sheet>
  );
}

export function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <Div className="flex flex-col items-center gap-2 px-8 py-12 text-center">
      <H2 className="t-h3">{title}</H2>
      <P className="t-body max-w-[260px] text-muted">{text}</P>
      {children && <Div className="mt-3 w-full">{children}</Div>}
    </Div>
  );
}
