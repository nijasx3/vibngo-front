import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowUp, Bookmark, Heart, Link2, MessageCircle } from 'lucide-react';
import { Avatar, Button, Empty, Field, Footer, Header, PhotoCard, StepBadge, img } from '../components/ui';
import { communityData } from '../api/mockApi';
import { useStore } from '../state/store';
import { tripSub } from '../lib/itinerary';

const post = communityData.post;

/** Publication de Marie : détail et commentaires. */
export function PostDetail() {
  const nav = useNavigate();
  const { user, postLiked, postComments, togglePostLike, addPostComment, toggleLike, showToast } = useStore();
  const [text, setText] = useState('');
  const saved = !!user?.like.includes(post.id);
  const initials = (user?.name ?? 'M').slice(0, 2).toUpperCase();
  const all = communityData.postComments.length + postComments.length;
  const send = (e: React.FormEvent) => { e.preventDefault(); if (!text.trim()) return; addPostComment(text); setText(''); };
  return (
    <>
      <Header title="Publication" />
      <div className="px-5 pb-4">
        <button onClick={() => nav('/viber/marie')} className="flex items-center gap-3 text-left"><Avatar initials={post.initials} size={36} />
          <span><span className="t-h3 block text-[15px]">{post.author}</span><span className="t-small text-muted">{post.role} · {post.when} · {post.where}</span></span></button>
        <div className="mt-3 overflow-hidden rounded-xl"><img src={img(post.image)} alt="" className="h-[110px] w-full object-cover" /><div className="bg-brun px-4 py-3 text-white"><div className="text-[17px] font-bold">{post.title}</div><div className="t-small text-white/85">{post.text}</div></div></div>
        <div className="mt-3 flex items-center gap-4 text-[13px]">
          <button data-testid="detail-like" aria-pressed={postLiked} onClick={togglePostLike} className="flex items-center gap-1.5"><Heart size={19} className={postLiked ? 'text-orange' : ''} fill={postLiked ? 'currentColor' : 'none'} />{post.likes + (postLiked ? 1 : 0)}</button>
          <span className="flex items-center gap-1.5"><MessageCircle size={19} />{post.comments}</span>
          <button aria-label="Copier le lien" onClick={() => showToast('Lien copié (simulation)')}><Link2 size={19} /></button>
          <div className="flex-1" />
          <button aria-label={saved ? 'Retirer des sauvegardes' : 'Sauvegarder la publication'} aria-pressed={saved} onClick={() => { toggleLike(post.id); showToast(saved ? 'Retiré de tes sauvegardes' : 'Publication sauvegardée'); }}><Bookmark size={19} className={saved ? 'text-orange' : ''} fill={saved ? 'currentColor' : 'none'} /></button>
        </div>
        <h2 className="t-section mt-5">{post.comments + postComments.length} commentaires</h2>
        <ul data-testid="comments" className="mt-3 flex flex-col gap-4">
          {communityData.postComments.map((c, i) => <li key={i} className="flex gap-3"><Avatar initials={c.initials} size={32} /><span className="flex-1"><span className="flex items-baseline justify-between"><span className="t-h3 text-[14px]">{c.who}</span><span className="t-small text-[10px] text-muted">{c.time}</span></span><span className="t-body block text-[13px]">{c.text}</span></span></li>)}
          {postComments.map((c, i) => <li key={`me${i}`} data-testid="my-comment" className="flex gap-3"><Avatar initials={initials} size={32} /><span className="flex-1"><span className="flex items-baseline justify-between"><span className="t-h3 text-[14px]">{user?.name}</span><span className="t-small text-[10px] text-muted">{c.time}</span></span><span className="t-body block text-[13px]">{c.text}</span></span></li>)}
        </ul>
        <span className="sr-only" data-testid="comment-total">{all}</span>
      </div>
      <div className="flex-1" />
      <form onSubmit={send} className="sticky bottom-0 flex items-center gap-2 bg-fond px-5 pb-3 pt-2">
        <input data-testid="comment-input" value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder="Écris un commentaire…" aria-label="Écris un commentaire" className="t-body min-h-11 flex-1 rounded-lg bg-sable px-3 focus:outline-none" />
        <button type="submit" aria-label="Envoyer" data-testid="comment-send" disabled={!text.trim()} className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange text-white disabled:opacity-40"><ArrowUp size={20} /></button>
      </form>
    </>
  );
}

/** Profil d'un viber (Marie Leclerc) : à propos, publications, carnet public. */
export function VibeProfile() {
  const nav = useNavigate();
  const m = communityData.marie;
  return (
    <>
      <Header title="Profil de Marie" />
      <div className="px-5 pb-6">
        <div className="rounded-xl bg-brun p-5 text-white"><div className="t-micro text-white/70">Profil voyageur</div><div data-testid="vibe-name" className="t-section mt-0.5 text-[24px]">{m.name}</div><div className="t-small text-[13px] text-white/90">{m.type}</div><div className="t-small mt-0.5 text-[11px] text-white/70">{m.city}</div></div>
        <h2 className="t-section mb-2 mt-6">À propos</h2><p className="t-body">{m.about}</p>
        <h2 className="t-section mb-3 mt-6">Publications</h2>
        <PhotoCard src={post.image} title={post.title} sub={post.text} height="h-[100px]" onClick={() => nav('/community/post')} />
        <div className="mt-4"><Field label="Carnet public" value={m.carnetLabel} onClick={() => nav('/viber/marie/carnet')} /></div>
      </div>
    </>
  );
}

/** Carnet public de Marie (lecture seule). */
export function VibeCarnet() {
  const c = communityData.marieCarnet;
  return (
    <>
      <Header title="Carnet de voyage" />
      <div className="px-5 pb-6">
        <PhotoCard src="rome.jpg" title={c.title} sub="Carnet public · lecture seule" height="h-[110px]" />
        <div className="mt-3 flex items-center gap-3"><span className="t-label">Souvenirs enregistrés</span>
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-trait"><span className="block h-full bg-orange" style={{ width: `${(c.souvenirs.length / c.days) * 100}%` }} /></span>
          <span className="t-small font-bold">{c.souvenirs.length} / {c.days} jours</span></div>
        <div className="mt-3 flex flex-col gap-2.5">{c.souvenirs.map((s) => (
          <article key={s.j} data-testid="vibe-souvenir" className="rounded-lg bg-white p-3">
            <div className="flex items-center gap-2"><StepBadge n={s.j} /><h3 className="t-h3 text-[14px]">{s.date} · {s.title}</h3></div>
            <div className="mt-2 flex gap-3"><img src={img(s.image)} alt="" className="h-[72px] w-[72px] shrink-0 rounded-md object-cover" /><div><p className="t-small text-[12px] leading-snug">{s.text}</p><span className="mt-1.5 inline-block rounded bg-sable px-2 py-0.5 text-[10px] font-bold">{s.feeling}</span></div></div>
          </article>))}</div>
      </div>
    </>
  );
}

/** Publier un itinéraire dans le fil de la Communauté. */
export function PublishItinerary() {
  const nav = useNavigate();
  const it = useStore((s) => s.user!.current_itinerary);
  const publish = useStore((s) => s.publishItinerary);
  const [caption, setCaption] = useState(communityData.publishCaption);
  if (!it) return (
    <>
      <Header title="Publier un itinéraire" />
      <Empty title="Aucun voyage à publier" text="Enregistre d’abord un itinéraire pour le partager avec la communauté."><Button onClick={() => nav('/create')}>Créer un itinéraire</Button></Empty>
    </>
  );
  return (
    <>
      <Header title="Publier un itinéraire" />
      <div className="flex flex-col gap-3 px-5 pb-4">
        <PhotoCard src="rome.jpg" title={it.destination} sub={tripSub(it)} height="h-[110px]" />
        <Field label="Légende"><textarea data-testid="caption" aria-label="Légende" rows={3} maxLength={160} value={caption} onChange={(e) => setCaption(e.target.value)} className="t-body mt-0.5 block w-full resize-none bg-transparent focus:outline-none" /></Field>
      </div>
      <div className="flex-1" />
      <Footer><Button data-testid="publish" disabled={!caption.trim()} onClick={() => { publish(caption); nav('/community/published', { replace: true }); }}>Publier</Button></Footer>
    </>
  );
}

export function Published() {
  const nav = useNavigate();
  const it = useStore((s) => s.user!.current_itinerary);
  const pub = useStore((s) => s.published);
  const name = useStore((s) => s.user!.name);
  if (!it || !pub) return <Navigate to="/community" replace />;
  return (
    <>
      <Header title="Itinéraire publié" back={false} />
      <div className="px-5 pb-4">
        <h2 className="t-h3 text-[15px]">{name}</h2>
        <p className="t-body mb-3 mt-1">{pub.caption}</p>
        <PhotoCard src="rome.jpg" title={it.destination} sub={tripSub(it)} height="h-[110px]" />
      </div>
      <div className="flex-1" />
      <Footer><Button data-testid="back-feed" onClick={() => nav('/community', { replace: true })}>Retour au fil</Button></Footer>
    </>
  );
}
