import { useState } from 'react';
import { pickPhoto } from '../ui/media';
import { Navigate, useNavigate, useParams } from '../ui/router';
import { Download, Pencil, Plus } from '../ui/icons';
import { Button, Field, Footer, Header, PhotoCard, PickerSheet, Sheet, StepBadge, cx } from '../components/ui';
import { tripTemplate } from '../api/mockApi';
import { useStore } from '../state/store';
import { diffDays, fmtDayShort, fmtDayMonth, iso, parseISO, today } from '../lib/dates';
import { tripSub } from '../lib/itinerary';
import type { Itinerary, Souvenir } from '../types';
import { Article, Btn, Div, H2, H3, Img, P, Span } from '../ui/prim';
import { Inp, Textarea } from '../ui/inputs';

const FEELINGS = tripTemplate.feelings as string[];
const MAX_PHOTOS = 3;
const jOf = (it: Itinerary, s: Souvenir) => diffDays(parseISO(s.date), parseISO(it.startDate)) + 1;

function SouvenirCard({ it, s, onEdit }: { it: Itinerary; s: Souvenir; onEdit?: () => void }) {
  return (
    <Article data-testid="souvenir" className="rounded-lg bg-sable p-3">
      <Div className="flex items-center gap-2">
        <Span className="rounded-[4px] bg-rouille px-1.5 py-0.5 text-[11px] font-bold text-white">J{jOf(it, s)}</Span>
        <H3 className="t-h3 flex-1 text-[14px]">{fmtDayShort(parseISO(s.date))} · {s.title}</H3>
        {onEdit && <Btn aria-label={`Modifier le souvenir ${s.title}`} data-testid="edit-souvenir" onClick={onEdit} className="p-1"><Pencil size={16} /></Btn>}
      </Div>
      <Div className="mt-2 flex gap-3">
        {s.photos[0] && <Img src={s.photos[0]} alt="" className="h-[72px] w-[72px] shrink-0 rounded-md object-cover" />}
        <Div className="min-w-0 flex-1">
          {s.text && <P className="t-small text-[12px] leading-snug">{s.text}</P>}
          {s.feeling && <Span className="mt-1.5 inline-block rounded bg-white px-2 py-0.5 text-[10px] font-bold">{s.feeling}</Span>}
          {s.photos.length > 1 && <Span className="t-small ml-2 text-[10px] text-muted">+{s.photos.length - 1} photo{s.photos.length > 2 ? 's' : ''}</Span>}
        </Div>
      </Div>
    </Article>
  );
}

/** Carnet de voyage : souvenirs jour par jour. */
export function Carnet() {
  const nav = useNavigate();
  const it = useStore((s) => s.user!.current_itinerary);
  const souvenirs = useStore((s) => s.souvenirs);
  const pub = useStore((s) => s.carnetPublic);
  if (!it) return <Navigate to="/trips" replace />;
  const days = new Set(souvenirs.map((s) => s.date)).size;
  const total = it.days.length;
  return (
    <>
      <Header title="Carnet de voyage" onBack={() => nav('/trip')}
        right={souvenirs.length > 0 ? <Btn aria-label="Aperçu et export PDF" data-testid="preview" onClick={() => nav('/carnet/preview')} className="p-2"><Download size={20} /></Btn> : undefined} />
      <Div className="px-5 pb-4">
        <PhotoCard src="rome.jpg" title={it.title} sub={tripSub(it)} height="h-[110px]" />
        {souvenirs.length === 0 ? (
          <Div className="px-2 py-10 text-center">
            <H2 className="t-h3 text-[16px]">Aucun souvenir pour le moment</H2>
            <P className="t-body mx-auto mt-2 max-w-[270px] text-muted">Ajoute une photo et quelques mots pour garder une trace de ton voyage.</P>
          </Div>
        ) : (
          <Div className="mt-3 flex flex-col gap-3">
            <Field label="Visibilité du carnet" value={pub ? 'Public' : 'Privé'} onClick={() => nav('/carnet/visibility')} />
            <Button variant="light" stripe={false} data-testid="add-souvenir-inline" onClick={() => nav('/carnet/new')}><Plus size={16} className="mr-1.5" />Ajouter un souvenir</Button>
            <Div className="flex items-center gap-3"><Span className="t-label">Souvenirs enregistrés</Span>
              <Span className="h-1.5 flex-1 overflow-hidden rounded-full bg-trait"><Span className="block h-full bg-orange" style={{ width: `${Math.min(100, (days / total) * 100)}%` }} /></Span>
              <Span data-testid="progress" className="t-small font-bold">{days} / {total} jours</Span></Div>
            <Div className="flex flex-col gap-2.5">{souvenirs.map((s) => <SouvenirCard key={s.id} it={it} s={s} onEdit={() => nav(`/carnet/edit/${s.id}`)} />)}</Div>
          </Div>
        )}
      </Div>
      <Div className="flex-1" />
      {souvenirs.length === 0 && <Footer><Button data-testid="add-souvenir" onClick={() => nav('/carnet/new')}>Ajouter un souvenir</Button></Footer>}
    </>
  );
}

/** Ajout / modification d’un souvenir (photos : 0 à 3, choisies depuis l’appareil). */
export function SouvenirForm() {
  const nav = useNavigate();
  const { id } = useParams();
  const it = useStore((s) => s.user!.current_itinerary);
  const existing = useStore((s) => s.souvenirs.find((x) => x.id === id));
  const { addSouvenir, updateSouvenir, removeSouvenir, showToast, unlockTrophy } = useStore();
  const firstEver = useStore((s) => s.souvenirs.length === 0 && !s.trophies.carnettiste);
  const clamp = (d: string) => (it ? (d < it.startDate ? it.startDate : d > it.endDate ? it.endDate : d) : d);
  const [date, setDate] = useState(() => existing?.date ?? clamp(iso(today())));
  const [title, setTitle] = useState(existing?.title ?? '');
  const [text, setText] = useState(existing?.text ?? '');
  const [feeling, setFeeling] = useState(existing?.feeling ?? '');
  const [photos, setPhotos] = useState<string[]>(existing?.photos ?? []);
  const [sheet, setSheet] = useState<null | 'date' | 'feeling'>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  if (!it || (id && !existing)) return <Navigate to="/carnet" replace />;
  const valid = title.trim().length > 0 && (text.trim().length > 0 || photos.length > 0) && date >= it.startDate && date <= it.endDate;

  if (viewing !== null && photos[viewing]) {
    return (
      <>
        <Header title="Photo du souvenir" onBack={() => setViewing(null)} />
        <Div className="px-5 pb-4"><Img src={photos[viewing]} alt="Photo du souvenir" data-testid="photo-view" className="max-h-[520px] w-full rounded-xl object-cover" /></Div>
        <Div className="flex-1" />
        <Footer><Button data-testid="delete-photo" onClick={() => { setPhotos(photos.filter((_, i) => i !== viewing)); setViewing(null); }}>Supprimer</Button></Footer>
      </>
    );
  }
  const addPhoto = async () => { if (photos.length >= MAX_PHOTOS) return; const uri = await pickPhoto(); if (uri) setPhotos([...photos, uri]); };
  const save = () => {
    const data = { date, title: title.trim(), text: text.trim(), feeling, photos };
    if (existing) { updateSouvenir(existing.id, data); showToast('Souvenir modifié'); nav('/carnet', { replace: true }); return; }
    addSouvenir(data);
    if (unlockTrophy('carnettiste')) { nav('/trophy/carnettiste', { replace: true }); return; }
    showToast('Souvenir enregistré');
    nav('/carnet', { replace: true });
  };
  const input = 't-body mt-0.5 block w-full bg-transparent placeholder:text-muted focus:outline-none';
  const d = parseISO(date);
  return (
    <>
      <Header title={existing ? 'Modifier le souvenir' : firstEver ? 'Premier souvenir' : 'Ajouter un souvenir'} subtitle={it.destination} onBack={() => nav('/carnet')} />
      <Div className="flex flex-col gap-2.5 px-5 pb-4">
        <Field label="Date" value={`${fmtDayMonth(d)} ${d.getFullYear()}`} onClick={() => setSheet('date')} />
        <Field label="Titre"><Inp aria-label="Titre" data-testid="s-title" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder="Donne un titre à ton souvenir" className={input} /></Field>
        <Field label="Souvenir"><Textarea aria-label="Souvenir" data-testid="s-text" value={text} maxLength={400} rows={3} onChange={(e) => setText(e.target.value)} placeholder="Raconte un moment de ta journée…" className={cx(input, 'resize-none')} /></Field>
        <Field label="Ressenti" value={feeling} placeholder="Choisir un ressenti" onClick={() => setSheet('feeling')} />
        <Div className="mt-2 flex items-baseline justify-between"><H2 className="t-section">Photos</H2><Span data-testid="photo-count" className="t-small text-muted">{photos.length} / {MAX_PHOTOS} photos</Span></Div>
        <Div className="flex gap-2">
          {photos.map((p, i) => <Btn key={p} aria-label={`Voir la photo ${i + 1}`} data-testid="photo-thumb" onClick={() => setViewing(i)} className="h-[52px] w-[52px] shrink-0 overflow-hidden rounded-md"><Img src={p} alt="" className="h-full w-full object-cover" /></Btn>)}
          <Btn data-testid="add-photo" disabled={photos.length >= MAX_PHOTOS} onClick={addPhoto} className="flex h-[52px] items-center gap-1.5 rounded-md bg-sable px-3 text-[12px] font-medium disabled:opacity-40"><Plus size={14} />Ajouter une photo</Btn>
        </Div>
      </Div>
      <Div className="flex-1" />
      <Footer>
        <Button data-testid="save-souvenir" disabled={!valid} onClick={save}>Enregistrer</Button>
        {existing && <Button variant="light" stripe={false} data-testid="remove-souvenir" onClick={() => { removeSouvenir(existing.id); showToast('Souvenir supprimé'); nav('/carnet', { replace: true }); }}>Supprimer le souvenir</Button>}
      </Footer>
      <Sheet open={sheet === 'date'} onClose={() => setSheet(null)} title="Date du souvenir">
        <Inp type="date" aria-label="Date du souvenir" min={it.startDate} max={it.endDate} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="t-body w-full rounded-lg bg-sable px-4 py-3 focus:outline-none" />
        <P className="t-small mt-2 text-muted">Pendant ton voyage : du {fmtDayMonth(parseISO(it.startDate))} au {fmtDayMonth(parseISO(it.endDate))}.</P>
        <Div className="mt-3"><Button onClick={() => setSheet(null)}>Valider</Button></Div>
      </Sheet>
      <PickerSheet open={sheet === 'feeling'} onClose={() => setSheet(null)} title="Ressenti" options={FEELINGS.map((f) => ({ label: f, value: f }))} value={feeling} onPick={setFeeling} />
    </>
  );
}

/** Aperçu du carnet avant export PDF. */
export function CarnetPreview() {
  const nav = useNavigate();
  const it = useStore((s) => s.user!.current_itinerary);
  const souvenirs = useStore((s) => s.souvenirs);
  const showToast = useStore((s) => s.showToast);
  if (!it || souvenirs.length === 0) return <Navigate to="/carnet" replace />;
  return (
    <>
      <Header title="Aperçu du carnet" subtitle={`Document PDF · ${souvenirs.length} souvenir${souvenirs.length > 1 ? 's' : ''}`} onBack={() => nav('/carnet')} />
      <Div className="mx-5 mb-4 rounded-xl bg-white p-3 shadow-[0_1px_6px_rgba(90,46,31,.12)]">
        <PhotoCard src="rome.jpg" title={it.title} sub={tripSub(it)} height="h-[100px]" />
        <H2 className="t-section mb-2 mt-4">Souvenirs de voyage</H2>
        <Div className="flex flex-col gap-3">
          {souvenirs.map((s) => (
            <Div key={s.id} data-testid="preview-souvenir" className="flex gap-2.5">
              {s.photos[0] ? <Img src={s.photos[0]} alt="" className="h-[64px] w-[64px] shrink-0 rounded-md object-cover" /> : <StepBadge n={jOf(it, s)} />}
              <Div className="min-w-0 flex-1"><Div className="t-h3 text-[13px]"><Span className="mr-1.5 rounded-[4px] bg-rouille px-1 py-0.5 text-[10px] text-white">J{jOf(it, s)}</Span>{fmtDayShort(parseISO(s.date))} · {s.title}</Div>
                {s.text && <P className="t-small mt-0.5 text-[11px]">{s.text}</P>}{s.feeling && <Span className="mt-1 inline-block rounded bg-sable px-1.5 py-0.5 text-[10px] font-bold">{s.feeling}</Span>}</Div>
            </Div>))}
        </Div>
      </Div>
      <Div className="flex-1" />
      <Footer><Button data-testid="export-pdf" onClick={() => showToast('Carnet exporté en PDF (simulation)')}>Exporter en PDF</Button></Footer>
    </>
  );
}

/** Visibilité du carnet : privé (par défaut) ou public. */
export function CarnetVisibility() {
  const nav = useNavigate();
  const pub = useStore((s) => s.carnetPublic);
  const { setCarnetPublic, showToast } = useStore();
  const opt = (value: boolean, label: string, text: string) => (
    <Btn data-testid={value ? 'vis-public' : 'vis-private'} aria-pressed={pub === value} onClick={() => { setCarnetPublic(value); showToast(`Carnet ${value ? 'public' : 'privé'}`); nav('/carnet', { replace: true }); }}
      className={cx('block w-full rounded-lg bg-sable px-4 py-3 text-left', pub === value && 'border-l-[3px] border-orange')}>
      <Span className="t-label block">{label}</Span><Span className="t-body mt-0.5 block">{text}</Span>
    </Btn>
  );
  return (
    <>
      <Header title="Visibilité du carnet" subtitle="Choisis qui peut le consulter." onBack={() => nav('/carnet')} />
      <Div className="flex flex-col gap-2.5 px-5 pb-4">
        {opt(false, 'Privé', 'Visible uniquement par toi')}
        {opt(true, 'Public', 'Visible sur ton profil par les vibers')}
      </Div>
    </>
  );
}
