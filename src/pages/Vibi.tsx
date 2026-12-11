import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowUp, Cloud, FileText, Map as MapIcon, MapPin, Pencil } from 'lucide-react';
import { Button, Header, Photo, TopBar, cx, img } from '../components/ui';
import { askVibi } from '../api/mockApi';
import { useStore } from '../state/store';
import { addDays, fmtLong, fmtRange, parseISO } from '../lib/dates';
import { addTrevi, removeForum, replaceTarget, replaceWith } from '../lib/vibiEdits';
import script from '../mocks/chatbot.json';
import type { Itinerary } from '../types';

interface Msg { from: 'vibi' | 'me'; text: string; extra?: ReactNode }
const fill = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
const city = (it: Itinerary) => it.destination.split(',')[0];
const CHIP_ICONS: Record<string, typeof MapIcon> = { destinations: MapIcon, create: FileText, visa: FileText, edit: Pencil, meteo: Cloud };

/** Cadre commun des conversations : en-tête, messages, saisie. */
function Chat({ onBack, msgs, typing, chips, context, onSend, onChip, placeholder, disabled }: {
  onBack: () => void; msgs: Msg[]; typing: boolean; chips?: { id: string; label: string }[]; context?: ReactNode;
  onSend: (t: string) => void; onChip?: (id: string) => void; placeholder?: string; disabled?: boolean;
}) {
  const [text, setText] = useState('');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs, typing]);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Header onBack={onBack} />
      <div className="flex items-center gap-2 px-5 pb-3">
        <img src={img('vibi-pastille.png')} alt="" className="h-11 w-11 shrink-0 object-contain" />
        <div><h1 className="t-title text-[22px] leading-none">Vibi</h1><p className="t-small mt-1 text-[11px] text-muted">Ton assistant de voyage</p></div>
        <span className="t-small -mt-4 ml-auto flex items-center gap-1.5 text-[10px]"><span className="h-1.5 w-1.5 rounded-full bg-brun" />En ligne</span>
      </div>
      {context}
      {chips && chips.length > 0 && (
        <div className="scroll-area flex shrink-0 gap-2 overflow-x-auto px-5 pb-2">
          {chips.map((c) => { const I = CHIP_ICONS[c.id] ?? MapIcon; return (
            <button key={c.id} data-testid={`chip-${c.id}`} onClick={() => onChip?.(c.id)} disabled={typing} className="flex shrink-0 items-center gap-1.5 rounded-md bg-sable px-3 py-2 text-[12px] font-bold disabled:opacity-60"><I size={13} />{c.label}</button>
          ); })}
        </div>
      )}
      <div className="scroll-area flex flex-1 flex-col gap-3 overflow-y-auto px-5 py-3" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={cx('flex flex-col', m.from === 'me' ? 'items-end' : 'items-start')}>
            {m.from === 'vibi' && <span className="mb-1 flex items-center gap-1"><img src={img('vibi-pastille.png')} alt="" className="h-5 w-5 object-contain" /><span className="t-micro text-[9px] text-muted">VIBI</span></span>}
            <p data-testid={m.from === 'vibi' ? 'vibi-msg' : 'me-msg'} className={cx('t-body max-w-[88%] rounded-lg px-4 py-3 text-[14px]', m.from === 'me' ? 'bg-[#fbe0d3]' : 'bg-sable')}>{m.text}</p>
            {m.extra && <div className="mt-2 w-full max-w-[94%]">{m.extra}</div>}
          </div>
        ))}
        {typing && <div role="status" aria-label="Vibi écrit" className="flex w-16 items-center justify-center gap-1 rounded-lg bg-sable py-3">{[0, 1, 2].map((d) => <span key={d} className="dot h-1.5 w-1.5 rounded-full bg-brun" style={{ animationDelay: `${d * 0.15}s` }} />)}</div>}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); if (text.trim() && !disabled) { onSend(text.trim()); setText(''); } }} className="flex items-center gap-2 border-t border-trait px-5 py-3">
        <input value={text} onChange={(e) => setText(e.target.value)} disabled={disabled} aria-label="Ton message" placeholder={placeholder ?? 'Écris à ton assistant…'} className="t-body min-h-11 min-w-0 flex-1 rounded-lg bg-sable px-4 text-[14px] focus:outline-none disabled:opacity-60" />
        <button type="submit" aria-label="Envoyer" disabled={!text.trim() || disabled} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-orange text-white disabled:opacity-40"><ArrowUp size={20} /></button>
      </form>
    </div>
  );
}

/** Hook : liste de messages avec une réponse de Vibi différée (indicateur « Vibi écrit »). */
function useConversation(first: Msg[]) {
  const [msgs, setMsgs] = useState<Msg[]>(first);
  const [typing, setTyping] = useState(false);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const say = async (me: string | null, reply: Msg | null) => {
    if (me) setMsgs((m) => [...m, { from: 'me', text: me }]);
    if (!reply) return;
    setTyping(true);
    await askVibi();
    if (!alive.current) return;
    setMsgs((m) => [...m, reply]);
    setTyping(false);
  };
  return { msgs, typing, say };
}

/** Création d'un voyage avec Vibi : un message libre produit l'itinéraire de Rome. */
function CreateChat() {
  const nav = useNavigate();
  const { newProposal } = useStore();
  const { msgs, typing, say } = useConversation([{ from: 'vibi', text: script.createWelcome }]);
  const done = msgs.some((m) => m.extra);
  const send = (t: string) => {
    if (typing || done) return;
    const it = newProposal();
    const range = fmtRange(parseISO(it.startDate), parseISO(it.endDate));
    say(t, {
      from: 'vibi', text: script.createReply,
      extra: (
        <div className="overflow-hidden rounded-lg">
          <div className="relative h-[110px]"><Photo src="rome.jpg" className="absolute inset-0 h-full w-full" /></div>
          <div className="bg-brun px-4 py-3 text-white">
            <div className="t-h3 text-[18px]">Rome, Italie</div>
            <div className="t-small text-white/85">{range} · 7 jours · 2 voyageurs</div>
            <p className="t-small mt-1 text-[10px] italic text-white/70">Prototype : les dates sont fixées automatiquement (départ aujourd’hui).</p>
          </div>
          <Button data-testid="see-program" className="mt-2 min-h-10 text-[14px]" onClick={() => nav('/proposal')}>Voir l’itinéraire</Button>
        </div>
      ),
    });
  };
  return (
    <Chat onBack={() => nav('/create')} msgs={msgs} typing={typing} disabled={done || typing} onSend={send}
      context={!done && !typing && msgs.length === 1 ? <div className="px-5 pb-2"><button data-testid="example" onClick={() => send(script.createExample)} className="rounded-lg bg-sable px-3 py-2 text-left text-[12px] text-muted">Exemple : « {script.createExample} »</button></div> : undefined} />
  );
}

/** Conversation libre (sans voyage en cours) : destinations, créer un voyage, visa. */
function GeneralChat() {
  const nav = useNavigate();
  const user = useStore((s) => s.user);
  const { msgs, typing, say } = useConversation([{ from: 'vibi', text: fill(script.welcome, { name: user?.name ?? '' }) }]);
  const chip = (id: string) => {
    const s = script.suggestions.find((x) => x.id === id);
    if (!s) return;
    if ('go' in s && s.go) { nav(s.go); return; }
    if (typing || !('reply' in s)) return;
    const extra = 'cta' in s && s.cta ? <Button data-testid="vibi-cta" className="min-h-12 text-[15px]" onClick={() => nav(s.cta!.to)}>{s.cta.label}</Button> : undefined;
    say((s as { message?: string }).message ?? null, { from: 'vibi', text: (s as { reply: string }).reply, extra });
  };
  const free = (t: string) => {
    if (typing) return;
    const l = t.toLowerCase();
    if (/visa|passeport/.test(l)) return chip('visa');
    if (/nature|march|destination|partir/.test(l)) return chip('destinations');
    say(t, { from: 'vibi', text: script.fallback });
  };
  return <Chat onBack={() => nav('/home')} msgs={msgs} typing={typing} chips={script.suggestions} onChip={chip} onSend={free} />;
}

/** Menu « Demander à Vibi » (voyage en cours). */
function AskMenu({ it }: { it: Itinerary }) {
  const nav = useNavigate();
  return (
    <>
      <TopBar />
      <Header title={script.menu.title} onBack={() => nav('/home')} />
      <div className="px-5">
        <h2 className="t-section text-[17px]">{fill(script.menu.section, { city: city(it) })}</h2>
        <div className="mt-4 flex flex-col gap-3">
          {script.menu.items.map((m) => <button key={m.id} data-testid={`ask-${m.id}`} onClick={() => nav(`/vibi/ask/${m.id}`)} className="rounded-lg bg-sable px-4 py-3 text-center text-[16px] font-bold">{m.label}</button>)}
        </div>
      </div>
    </>
  );
}

/** Conversation guidée : ajouter, retirer, remplacer une activité ou obtenir de l'aide. */
function FlowChat({ it, flow }: { it: Itinerary; flow: 'add' | 'remove' | 'replace' | 'help' }) {
  const nav = useNavigate();
  const user = useStore((s) => s.user);
  const { startVibiEdit, showToast } = useStore();
  const vars = { name: user?.name ?? '', city: city(it) };
  const welcome = fill(flow === 'replace' ? script.intro : script.tripWelcome, vars);
  const { msgs, typing, say } = useConversation([{ from: 'vibi', text: welcome }]);
  const started = useRef(false);
  const target = replaceTarget(it);

  const apply = (next: Itinerary | null, note: string, day: number, fail: string) => {
    if (!next) { showToast(fail); return; }
    startVibiEdit(next, note, day);
    nav('/proposal');
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const F = script.flows;
    if (flow === 'add') {
      const can = addTrevi(it);
      say(F.add.message, { from: 'vibi', text: can ? F.add.reply : F.add.already, extra: can ? <Button data-testid="vibi-cta" className="min-h-12 text-[15px]" onClick={() => apply(can, F.add.note, 0, F.add.already)}>{F.add.cta}</Button> : undefined });
    } else if (flow === 'remove') {
      const can = removeForum(it);
      say(F.remove.message, { from: 'vibi', text: can ? F.remove.reply : F.remove.already, extra: can ? <Button data-testid="vibi-cta" className="min-h-12 text-[15px]" onClick={() => apply(can, F.remove.note, 0, F.remove.already)}>{F.remove.cta}</Button> : undefined });
    } else if (flow === 'help') {
      say(F.help.message, { from: 'vibi', text: F.help.reply, extra: <Button data-testid="vibi-cta" className="min-h-12 text-[15px]" onClick={() => nav('/trip/flight')}>{F.help.cta}</Button> });
    } else if (target) {
      const date = fmtLong(addDays(parseISO(it.startDate), target.day)).split(' ').slice(1, 3).join(' ');
      say(fill(F.replace.message, { title: `« ${target.stop.title} »`, day: String(target.day + 1) }), {
        from: 'vibi', text: fill(F.replace.reply, { date }),
        extra: (
          <ul className="flex flex-col divide-y divide-trait border-t border-trait">
            {F.replace.alternatives.map((a) => (
              <li key={a.title} data-testid="alt" className="flex items-center gap-3 py-2">
                <Photo src={a.image} className="h-12 w-[60px] shrink-0 rounded-md" />
                <span className="min-w-0 flex-1"><span className="t-h3 block text-[14px]">{a.title}</span><span className="t-small block text-[11px] text-muted">{a.sub}</span></span>
                <button data-testid={`pick-${a.title}`} onClick={() => apply(replaceWith(it, target.day, target.stop.id, a), `${target.stop.title} remplacé par ${a.title}`, target.day, 'Impossible de remplacer cette activité.')} className="shrink-0 rounded-md bg-orange px-3 py-2 text-[12px] font-bold text-white">{F.replace.cta}</button>
              </li>
            ))}
          </ul>
        ),
      });
    } else {
      say(null, { from: 'vibi', text: script.fallback });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const chip = (id: string) => {
    const c = script.tripChips.find((x) => x.id === id);
    if (c && !typing) say(c.message, { from: 'vibi', text: c.reply });
  };
  const send = (t: string) => { if (!typing) say(t, { from: 'vibi', text: script.fallback }); };

  const context = flow === 'replace' && target ? (
    <div className="mx-5 mb-3 flex items-center gap-3 rounded-lg bg-brun px-4 py-3 text-white">
      <span className="min-w-0 flex-1"><span className="t-micro block text-[10px] text-white/80">{city(it).toUpperCase()} / JOUR {target.day + 1} SUR {it.days.length}</span><span className="t-h3 mt-0.5 block text-[14px]">{fmtLong(addDays(parseISO(it.startDate), target.day)).split(' ').slice(1, 3).join(' ')} · {script.flows.replace.context}</span></span>
      <MapPin size={18} className="shrink-0 text-white/80" aria-hidden />
    </div>
  ) : undefined;
  return <Chat onBack={() => nav('/vibi')} msgs={msgs} typing={typing} chips={flow === 'replace' ? script.tripChips : undefined} onChip={chip} onSend={send} context={context} />;
}

export function VibiFlow() {
  const { flow = '' } = useParams();
  const it = useStore((s) => s.user?.current_itinerary ?? null);
  if (!it || !['add', 'remove', 'replace', 'help'].includes(flow)) return <Navigate to="/vibi" replace />;
  return <FlowChat key={flow} it={it} flow={flow as 'add' | 'remove' | 'replace' | 'help'} />;
}

/** Vibi : menu « Demander à Vibi » quand un voyage existe, conversation libre sinon ; `create` = créer un voyage avec Vibi. */
export default function Vibi({ mode }: { mode: 'chat' | 'create' }) {
  const it = useStore((s) => s.user?.current_itinerary ?? null);
  if (mode === 'create') return <CreateChat />;
  return it ? <AskMenu it={it} /> : <GeneralChat />;
}
