import { useState, type ReactNode } from 'react';
import { Navigate, useNavigate, useSearchParams } from '../ui/router';
import { Bed, Bus, CalendarDays, Car, Check, ChevronDown, ChevronRight, ChevronUp, ImageOff, MapPin, Minus, Plane, Plus, Search, TrainFront, Users, Wallet } from '../ui/icons';
import { Button, Footer, Header, Sheet, TopBar, cx } from '../components/ui';
import { Img, Btn, Div, H2, Label, P, Span } from '../ui/prim';
import { Inp } from '../ui/inputs';
import { useStore } from '../state/store';
import { useGoto } from '../components/goto';
import { CITIES, CURRENCIES, LODGINGS, MODES, STOPOVER_SUGGESTIONS, budgetText, cityLabel, fmtAmount, routeText } from '../lib/cities';
import { emptyDays } from '../lib/itinerary';
import { fmtRange, iso, parseISO, today } from '../lib/dates';
import { placeById } from '../api/mockApi';
import { img } from '../ui/assets';
import type { TransportMode } from '../types';

const MODE_ICON = { Avion: Plane, Bus, Train: TrainFront, Voiture: Car } as const;

function Row({ icon, label, value, right, onClick, testId, accent }: { icon: ReactNode; label: string; value: string; right?: string; onClick?: () => void; testId?: string; accent?: boolean }) {
  return (
    <Btn data-testid={testId} onClick={onClick} className={cx('flex items-center gap-3 border-t border-trait py-2.5', accent && 'bg-sable')}>
      <Div className="w-5 items-center">{icon}</Div>
      <Span className="min-w-0 flex-1 text-left"><Span className="block text-[10px] text-muted">{label}</Span><Span className="block text-[14px] font-medium">{value}</Span></Span>
      {right && <Span className="t-small text-[11px] font-bold">{right}</Span>}
      <ChevronRight size={16} />
    </Btn>
  );
}

/** « Créer un voyage » : liste des critères (destination, dates, budget, trajets, villes, participants, hébergement). */
export function CreateCriteria() {
  const nav = useNavigate();
  const goto = useGoto();
  const { draft, setDraft } = useStore();
  const placeId = useSearchParams()[0].get('place');
  const place = placeId ? placeById(placeId) : undefined;
  const [datesOpen, setDatesOpen] = useState(false);
  const [dates, setDates] = useState({ s: draft.startDate, e: draft.endDate });
  const min = iso(today());
  const valid = dates.s >= min && dates.e >= dates.s;
  const applyDates = () => { setDraft({ startDate: dates.s, endDate: dates.e, days: emptyDays(dates.s, dates.e) }); setDatesOpen(false); };
  const q = place ? `?place=${place.id}` : '';
  const pax = `${draft.adults} adulte${draft.adults > 1 ? 's' : ''} · ${draft.children} enfant${draft.children === 1 ? '' : 's'}`;
  return (
    <>
      <TopBar />
      <Header title="Créer un voyage" subtitle={place ? `Première étape · ${place.name}` : 'Destination, dates et trajet aller-retour'} onBack={() => (place ? nav(`/plan?place=${place.id}`) : goto('/home'))} />
      <Div className="px-5 pb-4">
        <Row accent testId="crit-destination" icon={<MapPin size={18} />} label="Destination" value={draft.destination} onClick={() => nav('/create/city?for=dest')} />
        <Row testId="crit-dates" icon={<CalendarDays size={18} />} label="Dates" value={fmtRange(parseISO(draft.startDate), parseISO(draft.endDate))} onClick={() => { setDates({ s: draft.startDate, e: draft.endDate }); setDatesOpen(true); }} />
        <Row testId="crit-budget" icon={<Wallet size={18} />} label="Budget" value={budgetText(draft)} onClick={() => nav('/create/budget')} />
        <Row testId="crit-depart" icon={<Plane size={18} />} label="Départ" value={draft.departCity} right={draft.modeOut} onClick={() => nav('/create/transport')} />
        <Row testId="crit-return" icon={<Plane size={18} />} label="Retour" value={draft.returnCity} right={draft.modeBack} onClick={() => nav('/create/transport')} />
        {!place && <Row testId="crit-stops" icon={<MapPin size={18} />} label="Villes intermédiaires" value={draft.stopovers.length ? draft.stopovers.join(' · ') : 'Ajouter des villes (facultatif)'} onClick={() => nav('/create/stops')} />}
        {!place && <Row testId="crit-travelers" icon={<Users size={18} />} label="Participants" value={pax} onClick={() => nav('/create/travelers')} />}
        <Row testId="crit-lodging" icon={<Bed size={18} />} label="Hébergement" value={draft.lodging} onClick={() => nav('/create/lodging')} />
        <Div className="border-t border-trait" />
      </Div>
      <Div className="flex-1" />
      <Footer><Button data-testid="continue" onClick={() => nav(place ? `/plan/visit?place=${place.id}&target=draft` : `/create/choice${q}`)}>Continuer</Button></Footer>
      <Sheet open={datesOpen} onClose={() => setDatesOpen(false)} title="Dates du voyage">
        <Div className="flex flex-col gap-2.5">
          <Label className="rounded-lg bg-sable px-4 py-3"><Span className="t-label block">Départ</Span><Inp type="date" min={min} value={dates.s} onChange={(e) => e.target.value && setDates({ s: e.target.value, e: e.target.value > dates.e ? e.target.value : dates.e })} aria-label="Date de départ" className="t-body mt-0.5 block w-full bg-transparent" /></Label>
          <Label className="rounded-lg bg-sable px-4 py-3"><Span className="t-label block">Retour</Span><Inp type="date" min={dates.s || min} value={dates.e} onChange={(e) => e.target.value && setDates({ ...dates, e: e.target.value })} aria-label="Date de retour" className="t-body mt-0.5 block w-full bg-transparent" /></Label>
          <Button disabled={!valid} onClick={applyDates}>Appliquer</Button>
        </Div>
      </Sheet>
    </>
  );
}

/** Sélecteur de ville (destination, départ, retour, villes intermédiaires). */
export function CityPicker() {
  const nav = useNavigate();
  const sp = useSearchParams()[0];
  const target = sp.get('for') ?? 'dest';
  const { draft, setDraft, showToast } = useStore();
  const [q, setQ] = useState('');
  const list = CITIES.filter((c) => cityLabel(c).toLowerCase().includes(q.toLowerCase()));
  const pick = (name: string, label: string) => {
    if (target === 'dest') {
      if (name !== 'Rome') { showToast(`${name} arrive bientôt : le prototype ne propose que Rome.`); return; }
      setDraft({ destination: label, returnCity: draft.returnCity });
    }
    if (target === 'depart') setDraft({ departCity: label, transportOut: routeText(draft.modeOut, label, draft.destination) });
    if (target === 'return') setDraft({ returnCity: label, transportBack: routeText(draft.modeBack, draft.destination, label) });
    if (target.startsWith('stop')) setDraft({ stopovers: draft.stopovers.includes(name) ? draft.stopovers : [...draft.stopovers, name] });
    nav(-1);
  };
  const letters: Record<string, typeof CITIES> = {};
  list.forEach((c) => { const l = c.name[0].normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase(); (letters[l] ||= []).push(c); });
  return (
    <>
      <Header title="Destination" subtitle={target === 'dest' ? 'La ville où tu voyages.' : 'La ville de départ ou de retour de ce trajet'} onBack={() => nav(-1)} />
      <Div className="px-5 pb-6">
        <Label className="flex min-h-11 items-center gap-2 rounded-lg bg-sable px-3"><Search size={18} /><Inp value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une ville…" aria-label="Rechercher une ville" className="t-body flex-1 bg-transparent text-[14px]" /></Label>
        <H2 className="t-section mb-2 mt-5">Toutes les villes</H2>
        {Object.entries(letters).map(([l, cs]) => (
          <Div key={l} className="flex items-start gap-3">
            <Span className="w-5 pt-4 text-[15px] font-bold">{l}</Span>
            <Div className="flex-1">{cs.map((c) => (
              <Btn key={c.name} data-testid={`city-${c.name.toLowerCase()}`} onClick={() => pick(c.name, cityLabel(c))} className="flex items-center gap-3 border-b border-trait py-2">
                {c.image ? <Img src={img(c.image)} alt="" className="h-9 w-9 rounded object-cover" /> : <Div className="h-9 w-9 items-center justify-center rounded bg-sable"><ImageOff size={14} color="#c9b8ac" /></Div>}
                <Span className="flex-1 text-left text-[14px] font-bold">{c.name}</Span><Span className="t-small text-muted">{c.country}</Span><ChevronRight size={14} />
              </Btn>
            ))}</Div>
          </Div>
        ))}
        {list.length === 0 && <P className="t-body mt-4 text-muted">Aucune ville ne correspond à « {q} ».</P>}
      </Div>
    </>
  );
}

function ModePicker({ value, onPick }: { value: TransportMode; onPick: (m: TransportMode) => void }) {
  const [open, setOpen] = useState(false);
  const Icon = MODE_ICON[value];
  return (
    <Div>
      <Btn data-testid="mode-toggle" onClick={() => setOpen(!open)} className="flex items-center gap-3 border-b border-trait px-1 py-2.5">
        <Icon size={18} /><Span className="min-w-0 flex-1 text-left"><Span className="block text-[10px] text-muted">Moyen de transport</Span><Span className="block text-[14px] font-medium">{value}</Span></Span>{open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </Btn>
      {open && <Div className="mt-1 rounded-lg bg-white p-1 shadow-[0_1px_6px_rgba(90,46,31,.12)]">{MODES.map((m) => { const I = MODE_ICON[m]; return (
        <Btn key={m} data-testid={`mode-${m.toLowerCase()}`} onClick={() => { onPick(m); setOpen(false); }} className="flex items-center gap-3 border-b border-trait px-2 py-2"><Div className="h-8 w-8 items-center justify-center rounded bg-sable"><I size={16} /></Div><Span className="text-[13px] font-bold">{m}</Span></Btn>
      ); })}</Div>}
    </Div>
  );
}

/** « Départ et retour » : ville et moyen de transport pour chaque trajet. */
export function CreateTransport() {
  const nav = useNavigate();
  const { draft, setDraft } = useStore();
  const setOut = (m: TransportMode) => setDraft({ modeOut: m, transportOut: routeText(m, draft.departCity, draft.destination) });
  const setBack = (m: TransportMode) => setDraft({ modeBack: m, transportBack: routeText(m, draft.destination, draft.returnCity) });
  return (
    <>
      <Header title="Départ et retour" subtitle="Choisis la ville puis le transport pour chaque trajet." onBack={() => nav(-1)} />
      <Div className="flex flex-col gap-3 px-5 pb-4">
        <H2 className="t-section">Départ</H2>
        <Row testId="depart-city" icon={<MapPin size={18} />} label="Ville de départ" value={draft.departCity} onClick={() => nav('/create/city?for=depart')} accent />
        <ModePicker value={draft.modeOut} onPick={setOut} />
        <H2 className="t-section mt-4">Retour</H2>
        <Row testId="return-city" icon={<MapPin size={18} />} label="Ville de retour" value={draft.returnCity} onClick={() => nav('/create/city?for=return')} accent />
        <ModePicker value={draft.modeBack} onPick={setBack} />
      </Div>
      <Div className="flex-1" />
      <Footer><Button data-testid="validate-transport" onClick={() => nav(-1)}>Valider</Button></Footer>
    </>
  );
}

/** « Budget » : montant maximum, par personne ou pour le groupe. */
export function CreateBudget() {
  const nav = useNavigate();
  const { draft, setDraft } = useStore();
  const [mode, setMode] = useState(draft.budgetMode);
  const [amount, setAmount] = useState(String(draft.budgetMax ?? 1500));
  const [cur, setCur] = useState(draft.currency);
  const [open, setOpen] = useState(false);
  const n = Number(amount.replace(/\D/g, ''));
  const seg = (v: 'person' | 'group', label: string) => (
    <Btn data-testid={`budget-${v}`} aria-pressed={mode === v} onClick={() => setMode(v)} className="flex-1 flex-row items-center justify-between rounded-lg bg-sable px-4 py-3"><Span className="text-[13px] font-bold">{label}</Span>{mode === v && <Check size={16} />}</Btn>
  );
  return (
    <>
      <Header title="Budget" subtitle="Définis le montant maximum que tu souhaites prévoir." onBack={() => nav(-1)} />
      <Div className="px-5 pb-4">
        <P className="t-label mb-2 text-[12px]">Ce budget s’applique</P>
        <Div className="flex gap-2">{seg('person', 'Par personne')}{seg('group', 'Pour le groupe')}</Div>
        <Div className="mt-5 flex items-end gap-3 rounded-lg bg-sable px-4 py-3">
          <Label className="flex-1"><Span className="t-label block text-[10px]">Budget maximum</Span><Inp value={n ? fmtAmount(n) : ''} onChange={(e) => setAmount(e.target.value)} inputMode="numeric" aria-label="Budget maximum" data-testid="budget-amount" placeholder="0" className="mt-0.5 block w-full bg-transparent text-[30px] font-bold" /></Label>
          <Btn data-testid="currency" onClick={() => setOpen(true)} className="flex-row items-center gap-2 rounded-md bg-white px-3 py-2"><Span className="text-[13px]">{cur}</Span><ChevronDown size={14} /></Btn>
        </Div>
        <P className="t-small mt-2 text-muted">Saisis le montant dans la devise choisie.</P>
      </Div>
      <Div className="flex-1" />
      <Footer><Button data-testid="save-budget" disabled={!n} onClick={() => { setDraft({ budgetMode: mode, budgetMax: n, currency: cur }); nav(-1); }}>Enregistrer</Button></Footer>
      <Sheet open={open} onClose={() => setOpen(false)} title="Devise">
        <Div className="flex flex-col gap-2">{CURRENCIES.map((c) => <Btn key={c} onClick={() => { setCur(c); setOpen(false); }} className="flex-row items-center justify-between rounded-lg bg-sable px-4 py-3"><Span className="text-[14px]">{c}</Span>{c === cur && <Check size={16} />}</Btn>)}</Div>
      </Sheet>
    </>
  );
}

/** « Hébergement » : un seul type, avec coche. */
export function CreateLodging() {
  const nav = useNavigate();
  const { draft, setDraft } = useStore();
  const [v, setV] = useState(draft.lodging);
  return (
    <>
      <Header title="Hébergement" subtitle="Quel type d’hébergement souhaites-tu ?" onBack={() => nav(-1)} />
      <Div className="px-5 pb-4">
        {LODGINGS.map(([name, sub]) => (
          <Btn key={name} data-testid={`lodging-${name}`} aria-pressed={v === name} onClick={() => setV(name)} className="flex items-center gap-3 border-b border-trait py-3">
            <Bed size={18} /><Span className="min-w-0 flex-1 text-left"><Span className="block text-[14px] font-bold">{name}</Span><Span className="t-small block text-muted">{sub}</Span></Span>{v === name && <Check size={16} />}
          </Btn>
        ))}
      </Div>
      <Div className="flex-1" />
      <Footer><Button data-testid="validate-lodging" onClick={() => { setDraft({ lodging: v }); nav(-1); }}>Valider</Button></Footer>
    </>
  );
}

/** « Villes intermédiaires » : escales facultatives en plus de la ville d'arrivée. */
export function CreateStops() {
  const nav = useNavigate();
  const { draft, setDraft } = useStore();
  const [sel, setSel] = useState<string[]>(draft.stopovers);
  const toggle = (c: string) => setSel(sel.includes(c) ? sel.filter((x) => x !== c) : [...sel, c]);
  const all = Array.from(new Set([...STOPOVER_SUGGESTIONS, ...sel]));
  return (
    <>
      <Header title="Villes intermédiaires" subtitle="En plus de ta ville d’arrivée" onBack={() => nav(-1)} />
      <Div className="flex flex-col gap-2.5 px-5 pb-4">
        {all.map((c) => (
          <Btn key={c} data-testid={`stop-city-${c.toLowerCase()}`} aria-pressed={sel.includes(c)} onClick={() => toggle(c)} className={cx('flex-row items-center justify-between rounded-lg bg-sable px-4 py-3', sel.includes(c) && 'border-l-[3px] border-orange')}>
            <Span className="text-left"><Span className="block text-[11px] font-bold">{c}</Span><Span className="t-body block">{sel.includes(c) ? 'Ville sélectionnée' : 'Sélectionner cette ville'}</Span></Span>{sel.includes(c) && <Check size={16} />}
          </Btn>
        ))}
        <Btn onClick={() => nav('/create/city?for=stop')} className="flex-row items-center justify-center gap-2 rounded-lg bg-sable py-3"><Plus size={14} /><Span className="text-[13px] font-bold">Ajouter une autre ville</Span></Btn>
      </Div>
      <Div className="flex-1" />
      <Footer><Button data-testid="apply-stops" onClick={() => { setDraft({ stopovers: sel }); nav(-1); }}>Appliquer</Button></Footer>
    </>
  );
}

function Counter({ label, value, onChange, min = 0, max = 9, testId }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; testId: string }) {
  const b = 'h-7 w-9 items-center justify-center rounded bg-brun';
  return (
    <Div className="flex items-center justify-between rounded-lg bg-sable px-4 py-3">
      <Span className="text-[13px] font-bold">{label}</Span>
      <Div className="flex items-center gap-4">
        <Btn data-testid={`${testId}-minus`} aria-label={`Moins de ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)} className={cx(b, 'disabled:opacity-40')}><Minus size={14} color="#fff" /></Btn>
        <Span data-testid={`${testId}-value`} className="w-4 text-center text-[14px]">{value}</Span>
        <Btn data-testid={`${testId}-plus`} aria-label={`Plus de ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)} className={cx(b, 'disabled:opacity-40')}><Plus size={14} color="#fff" /></Btn>
      </Div>
    </Div>
  );
}

/** « Participants » : adultes, enfants et âge de chaque enfant. */
export function CreateTravelers() {
  const nav = useNavigate();
  const { draft, setDraft } = useStore();
  const [adults, setAdults] = useState(draft.adults);
  const [children, setChildren] = useState(draft.children);
  const [ages, setAges] = useState<number[]>(draft.childAges);
  const [pick, setPick] = useState<number | null>(null);
  const age = (i: number) => ages[i] ?? 6;
  const setCount = (n: number) => { setChildren(n); setAges(Array.from({ length: n }, (_, i) => ages[i] ?? 6)); };
  return (
    <>
      <Header title="Participants" subtitle="Indique les adultes et les enfants du voyage." onBack={() => nav(-1)} />
      <Div className="flex flex-col gap-2.5 px-5 pb-4">
        <Counter testId="adults" label="Adultes" value={adults} min={1} onChange={setAdults} />
        <Counter testId="children" label="Enfants" value={children} onChange={setCount} />
        {Array.from({ length: children }, (_, i) => (
          <Btn key={i} data-testid={`child-age-${i + 1}`} onClick={() => setPick(i)} className="rounded-lg bg-sable px-4 py-3 text-left"><Span className="block text-[10px] font-bold">Âge de l’enfant {i + 1}</Span><Span className="t-body block">{age(i)} ans</Span></Btn>
        ))}
      </Div>
      <Div className="flex-1" />
      <Footer><Button data-testid="validate-travelers" onClick={() => { setDraft({ adults, children, childAges: Array.from({ length: children }, (_, i) => age(i)) }); nav(-1); }}>Valider</Button></Footer>
      <Sheet open={pick !== null} onClose={() => setPick(null)} title={`Âge de l’enfant ${(pick ?? 0) + 1}`}>
        <Div className="grid grid-cols-4 gap-2">{Array.from({ length: 18 }, (_, a) => (
          <Btn key={a} onClick={() => { const n = ages.slice(); n[pick!] = a; setAges(n); setPick(null); }} className={cx('h-10 items-center justify-center rounded-md', pick !== null && age(pick) === a ? 'bg-brun' : 'bg-sable')}><Span className={cx('text-[13px]', pick !== null && age(pick) === a && 'font-bold text-white')}>{a} ans</Span></Btn>
        ))}</Div>
      </Sheet>
    </>
  );
}

/** « Créer l'itinéraire » : générer avec ou sans Vibi (plus de conversation). */
export function CreateChoice() {
  const nav = useNavigate();
  const { draft, showToast } = useStore();
  const place = useSearchParams()[0].get('place');
  const noDays = draft.days.length === 0;
  if (noDays) return <Navigate to="/create" replace />;
  return (
    <>
      <TopBar />
      <Header title="Créer l’itinéraire" subtitle="Tes critères sont renseignés. Choisis la suite." onBack={() => nav(-1)} />
      <Div className="flex flex-col gap-2 px-5 pb-6">
        <Button data-testid="create-with-vibi" onClick={() => nav('/prepare?from=create')}>Générer avec Vibi</Button>
        <P className="t-small mb-5 mt-1">Vibi prépare un itinéraire à partir de tes critères.</P>
        <Button variant="light" stripe={false} data-testid="create-without-vibi" onClick={() => { void showToast; nav(place ? `/plan/visit?place=${place}&target=draft` : '/manual/program'); }}>Générer sans Vibi</Button>
        <P className="t-small mt-1">Ajoute tes activités et tes créneaux libres.</P>
      </Div>
    </>
  );
}
