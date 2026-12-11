import { useContext, useState } from 'react';
import { Platform, TextInput } from 'react-native';
import { COLORS, parse } from './tw';
import { Btn, Div, FormCtx, Span, TextCtx, a11y, textStyle, type Ctx, type WebProps } from './prim';
import { Sheet } from './overlay';
import { Check as CheckIcon, ChevronLeft, ChevronRight } from './icons';

export interface InpProps extends WebProps {
  value?: string | number;
  placeholder?: string;
  maxLength?: number;
  autoFocus?: boolean;
  inputMode?: string;
  rows?: number;
  onChange?: (e: { target: { value: string; checked?: boolean }; currentTarget?: any }) => void;
  checked?: boolean;
  min?: string;
  max?: string;
  multiline?: boolean;
  accept?: string;
}
export function Inp(props: InpProps & { ref?: any }) {
  const { ref, className, style, value, placeholder, maxLength, autoFocus, inputMode, rows, onChange, type = 'text', multiline, ...rest } = props;
  const form = useContext(FormCtx);
  const ctx = useContext(TextCtx);
  const p = parse(className);
  if (type === 'file' || props.hidden) return null;
  if (type === 'checkbox') return <CheckBox {...props} />;
  if (type === 'date') return <DateField {...props} />;
  if (type === 'time') return <TimeField {...props} />;
  const merged: Ctx = { ...ctx, ...p.text };
  const st = textStyle(merged);
  delete (st as any).flexShrink;
  const numeric = inputMode === 'numeric' || type === 'number';
  const multi = multiline || rows !== undefined;
  const v: any = { ...p.view };
  if (multi) { v.minHeight = Math.max(v.minHeight ?? 0, (rows ?? 3) * (st.lineHeight ?? 20) + (v.paddingVertical ?? v.paddingTop ?? 0) * 2); v.textAlignVertical = 'top'; }
  const web = Platform.OS === 'web' ? { outlineStyle: 'none' as any } : {};
  return (
    <TextInput ref={ref} value={value === undefined ? undefined : String(value)} placeholder={placeholder} placeholderTextColor={COLORS.muted} maxLength={maxLength} autoFocus={autoFocus}
      keyboardType={numeric ? 'number-pad' : 'default'} multiline={multi} numberOfLines={rows} secureTextEntry={type === 'password'} returnKeyType={multi ? 'default' : type === 'search' ? 'search' : 'done'}
      blurOnSubmit={!multi} onSubmitEditing={multi ? undefined : () => form?.()}
      onChangeText={(t) => onChange?.({ target: { value: t }, currentTarget: { value: t } })}
      style={[{ flexShrink: 1 }, v, st, web as any, style as any]} {...a11y(rest)} />
  );
}
export function Textarea(props: InpProps) { return <Inp {...props} multiline />; }


function CheckBox({ checked, onChange, className, ...rest }: InpProps) {
  return (
    <Btn role="checkbox" aria-checked={!!checked} onClick={() => onChange?.({ target: { value: '', checked: !checked } })} className={`h-5 w-5 shrink-0 items-center justify-center rounded border-2 ${checked ? 'border-brun bg-brun' : 'border-brun bg-white'} ${className ?? ''}`} {...rest}>
      {checked && <CheckIcon size={14} color="#fff" strokeWidth={3} />}
    </Btn>
  );
}

/* Sélecteurs de date et d'heure maison : identiques sur web, iOS et Android (pas de module natif à installer). */
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseIso = (s?: string) => { const m = s?.match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };

function FieldShell({ className, label, shown, placeholder, onOpen, ...rest }: any) {
  const p = parse(className);
  const ctx = useContext(TextCtx);
  void p; void ctx;
  return (
    <Btn onClick={onOpen} aria-label={label} className={className} {...rest}>
      <Span className={`text-left ${shown ? '' : 'text-muted'}`}>{shown || placeholder}</Span>
    </Btn>
  );
}

function DateField({ value, onChange, min, max, className, placeholder, ...rest }: InpProps) {
  const [open, setOpen] = useState(false);
  const cur = parseIso(String(value ?? ''));
  const [view, setView] = useState<Date>(() => cur ?? parseIso(min) ?? new Date());
  const lo = parseIso(min); const hi = parseIso(max);
  const first = new Date(view.getFullYear(), view.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const shown = cur ? cur.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  return (
    <>
      <FieldShell className={className} label={rest['aria-label'] ?? 'Date'} shown={shown} placeholder={placeholder ?? 'jj/mm/aaaa'} onOpen={() => { if (cur) setView(cur); setOpen(true); }} data-testid={rest['data-testid']} />
      <Sheet open={open} onClose={() => setOpen(false)} title="Choisir une date">
        <Div className="mb-2 flex items-center justify-between">
          <Btn aria-label="Mois précédent" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))} className="h-9 w-9 items-center justify-center"><ChevronLeft size={20} /></Btn>
          <Span className="t-h3">{MONTHS[view.getMonth()]} {view.getFullYear()}</Span>
          <Btn aria-label="Mois suivant" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))} className="h-9 w-9 items-center justify-center"><ChevronRight size={20} /></Btn>
        </Div>
        <Div className="mb-1 grid grid-cols-7">{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <Span key={i} className="t-micro text-center text-muted">{d}</Span>)}</Div>
        <Div className="grid grid-cols-7 gap-y-1">
          {cells.map((d, i) => {
            if (!d) return <Div key={i} className="h-10" />;
            const dt = new Date(view.getFullYear(), view.getMonth(), d);
            const out = (lo && dt < lo) || (hi && dt > hi);
            const sel = cur && iso(dt) === iso(cur);
            return (
              <Btn key={i} disabled={!!out} data-testid={`date-${iso(dt)}`} aria-label={dt.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} onClick={() => { onChange?.({ target: { value: iso(dt) } }); setOpen(false); }}
                className={`h-10 items-center justify-center rounded-md ${sel ? 'bg-brun' : ''} ${out ? 'opacity-30' : ''}`}>
                <Span className={`text-[14px] ${sel ? 'font-bold text-white' : ''}`}>{d}</Span>
              </Btn>
            );
          })}
        </Div>
      </Sheet>
    </>
  );
}

function TimeField({ value, onChange, className, placeholder, ...rest }: InpProps) {
  const [open, setOpen] = useState(false);
  const m = String(value ?? '').match(/^(\d{1,2}):(\d{2})/);
  const h = m ? +m[1] : 9; const mi = m ? +m[2] : 0;
  const set = (hh: number, mm: number) => onChange?.({ target: { value: `${pad(hh)}:${pad(mm)}` } });
  return (
    <>
      <FieldShell className={className} label={rest['aria-label'] ?? 'Heure'} shown={m ? `${pad(h)}:${pad(mi)}` : ''} placeholder={placeholder ?? '--:--'} onOpen={() => setOpen(true)} data-testid={rest['data-testid']} />
      <Sheet open={open} onClose={() => setOpen(false)} title="Choisir une heure">
        <Div className="flex gap-4">
          <Div className="flex-1"><Span className="t-micro mb-2 text-muted">Heures</Span>
            <Div className="grid grid-cols-4 gap-2">{Array.from({ length: 24 }, (_, i) => <Btn key={i} aria-label={`${pad(i)} h`} onClick={() => set(i, mi)} className={`h-9 items-center justify-center rounded-md ${m && i === h ? 'bg-brun' : 'bg-sable'}`}><Span className={`text-[13px] ${m && i === h ? 'font-bold text-white' : ''}`}>{pad(i)}</Span></Btn>)}</Div>
          </Div>
        </Div>
        <Span className="t-micro mb-2 mt-4 text-muted">Minutes</Span>
        <Div className="grid grid-cols-6 gap-2">{Array.from({ length: 12 }, (_, i) => i * 5).map((i) => <Btn key={i} aria-label={`${pad(i)} min`} onClick={() => set(h, i)} className={`h-9 items-center justify-center rounded-md ${m && i === mi ? 'bg-brun' : 'bg-sable'}`}><Span className={`text-[13px] ${m && i === mi ? 'font-bold text-white' : ''}`}>{pad(i)}</Span></Btn>)}</Div>
        <Btn onClick={() => setOpen(false)} className="mt-4 min-h-12 items-center justify-center rounded-lg bg-brun"><Span className="text-[16px] font-bold text-white">OK</Span></Btn>
      </Sheet>
    </>
  );
}
