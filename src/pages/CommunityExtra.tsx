import { useState } from 'react';
import { Navigate, useNavigate, useParams } from '../ui/router';
import { ArrowUp, Bookmark, Heart, Link2, MessageCircle } from '../ui/icons';
import { Avatar, Button, Empty, Field, Footer, Header, PhotoCard, StepBadge, img } from '../components/ui';
import { communityData } from '../api/mockApi';
import { useStore } from '../state/store';
import { tripSub } from '../lib/itinerary';
import { Article, Btn, Div, Form, H2, H3, Img, Li, P, Span, Ul } from '../ui/prim';
import { Inp, Textarea } from '../ui/inputs';

const post = communityData.post;

/** Publication de Marie : détail et commentaires. */
export function PostDetail() {
  const nav = useNavigate();
  const { user, postLiked, postComments, togglePostLike, addPostComment, toggleLike, showToast } = useStore();
  const [text, setText] = useState('');
  const saved = !!user?.like.includes(post.id);
  const initials = (user?.name ?? 'M').slice(0, 2).toUpperCase();
  const all = communityData.postComments.length + postComments.length;
  const send = (e?: any) => { e.preventDefault(); if (!text.trim()) return; addPostComment(text); setText(''); };
  return (
    <>
      <Header title="Publication" />
      <Div className="px-5 pb-4">
        <Btn onClick={() => nav('/viber/marie')} className="flex items-center gap-3 text-left"><Avatar initials={post.initials} size={36} />
          <Span><Span className="t-h3 block text-[15px]">{post.author}</Span><Span className="t-small text-muted">{post.role} · {post.when} · {post.where}</Span></Span></Btn>
        <Div className="mt-3 overflow-hidden rounded-xl"><Img src={img(post.image)} alt="" className="h-[110px] w-full object-cover" /><Div className="bg-brun px-4 py-3 text-white"><Div className="text-[17px] font-bold">{post.title}</Div><Div className="t-small text-white/85">{post.text}</Div></Div></Div>
        <Div className="mt-3 flex items-center gap-4 text-[13px]">
          <Btn data-testid="detail-like" aria-pressed={postLiked} onClick={togglePostLike} className="flex items-center gap-1.5"><Heart size={19} className={postLiked ? 'text-orange' : ''} fill={postLiked ? 'currentColor' : 'none'} />{post.likes + (postLiked ? 1 : 0)}</Btn>
          <Span className="flex items-center gap-1.5"><MessageCircle size={19} />{post.comments}</Span>
          <Btn aria-label="Copier le lien" onClick={() => showToast('Lien copié (simulation)')}><Link2 size={19} /></Btn>
          <Div className="flex-1" />
          <Btn aria-label={saved ? 'Retirer des sauvegardes' : 'Sauvegarder la publication'} aria-pressed={saved} onClick={() => { toggleLike(post.id); showToast(saved ? 'Retiré de tes sauvegardes' : 'Publication sauvegardée'); }}><Bookmark size={19} className={saved ? 'text-orange' : ''} fill={saved ? 'currentColor' : 'none'} /></Btn>
        </Div>
        <H2 className="t-section mt-5">{post.comments + postComments.length} commentaires</H2>
        <Ul data-testid="comments" className="mt-3 flex flex-col gap-4">
          {communityData.postComments.map((c, i) => <Li key={i} className="flex gap-3"><Avatar initials={c.initials} size={32} /><Span className="flex-1"><Span className="flex items-baseline justify-between"><Span className="t-h3 text-[14px]">{c.who}</Span><Span className="t-small text-[10px] text-muted">{c.time}</Span></Span><Span className="t-body block text-[13px]">{c.text}</Span></Span></Li>)}
          {postComments.map((c, i) => <Li key={`me${i}`} data-testid="my-comment" className="flex gap-3"><Avatar initials={initials} size={32} /><Span className="flex-1"><Span className="flex items-baseline justify-between"><Span className="t-h3 text-[14px]">{user?.name}</Span><Span className="t-small text-[10px] text-muted">{c.time}</Span></Span><Span className="t-body block text-[13px]">{c.text}</Span></Span></Li>)}
        </Ul>
        <Span className="sr-only" data-testid="comment-total">{all}</Span>
      </Div>
      <Div className="flex-1" />
      <Footer bare>
      <Form onSubmit={send} className="flex items-center gap-2 bg-fond px-5 pb-3 pt-2">
        <Inp data-testid="comment-input" value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder="Écris un commentaire…" aria-label="Écris un commentaire" className="t-body min-h-11 flex-1 rounded-lg bg-sable px-3 focus:outline-none" />
        <Btn type="submit" aria-label="Envoyer" data-testid="comment-send" disabled={!text.trim()} className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange text-white disabled:opacity-40"><ArrowUp size={20} /></Btn>
      </Form>
      </Footer>
    </>
  );
}

/** Profil d'un viber (Marie Leclerc) : à propos, publications, carnet public. */
export function VibeProfile() {
  const nav = useNavigate();
  const { id = 'marie' } = useParams();
  const vp = (communityData.viberProfiles as Record<string, { name: string; type: string; place: string; level: number; xp: number; friends: number; about: string; publications: string[]; carnet: string | null }>)[id];
  const { user, requested, requestViber, showToast } = useStore();
  if (!vp) return <Navigate to="/community" replace />;
  const initials = vp.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const isFriend = !!user?.friends.includes(id);
  const asked = requested.includes(id);
  const first = vp.name.split(' ')[0];
  return (
    <>
      <Header title={`Profil de ${first}`} />
      <Div className="px-5 pb-4">
        <Div className="flex items-center gap-4 rounded-xl bg-brun p-5 text-white">
          <Div className="h-16 w-16 shrink-0 items-center justify-center rounded-full bg-sable"><Span className="text-[22px] font-bold text-brun">{initials}</Span></Div>
          <Div className="min-w-0 flex-1"><Div className="t-micro text-white/70">Profil voyageur</Div><Div data-testid="vibe-name" className="t-section mt-0.5 text-[24px]">{vp.name}</Div><Div className="t-small text-[13px] text-white/90">{vp.type}</Div><Div className="t-small text-white/70">{vp.place}</Div></Div>
        </Div>
        <Div data-testid="vibe-stats" className="mt-3 rounded-lg bg-sable px-4 py-3"><Span className="t-body font-bold">Niveau {vp.level} · {fmtXp(vp.xp)} XP · {vp.friends} amis</Span></Div>
        <H2 className="t-section mb-2 mt-6">À propos</H2><P className="t-body">{vp.about}</P>
        {vp.publications.length > 0 || vp.carnet ? (
          <>
            <H2 className="t-section mb-3 mt-6">Publications</H2>
            {vp.publications.includes('post') && <PhotoCard src={post.image} title={post.title} sub={post.text} height="h-[100px]" onClick={() => nav('/community/post')} />}
            {vp.carnet && <Div className="mt-4"><Field label="Carnet public" value={vp.carnet} onClick={() => nav(`/viber/${id}/carnet`)} /></Div>}
          </>
        ) : (
          <>
            <H2 className="t-section mb-2 mt-6">Publications publiques</H2>
            <P data-testid="vibe-empty" className="t-body text-muted">Aucune publication ni carnet public pour le moment.</P>
          </>
        )}
      </Div>
      <Div className="flex-1" />
      <Footer>
        <Div className="flex gap-2">
          <Btn data-testid="vibe-add" disabled={isFriend || asked} onClick={() => { requestViber(id); showToast(`Demande envoyée à ${first}`); }} className="min-h-12 flex-1 items-center justify-center rounded-lg bg-sable disabled:opacity-60"><Span className="text-[15px] font-bold">{isFriend ? 'Dans ton réseau' : asked ? 'Demande envoyée' : 'Ajouter'}</Span></Btn>
          <Btn data-testid="vibe-message" onClick={() => (isFriend ? nav(`/messages/${id}`) : showToast(`Ajoute ${first} à ton réseau pour lui écrire.`))} className="min-h-12 flex-1 items-center justify-center rounded-lg bg-brun"><Span className="text-[15px] font-bold text-white">Message</Span></Btn>
        </Div>
      </Footer>
    </>
  );
}
const fmtXp = (n: number) => n.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');

/** Carnet public de Marie (lecture seule). */
export function VibeCarnet() {
  const c = communityData.marieCarnet;
  return (
    <>
      <Header title="Carnet de voyage" />
      <Div className="px-5 pb-6">
        <PhotoCard src="rome.jpg" title={c.title} sub="Carnet public · lecture seule" height="h-[110px]" />
        <Div className="mt-3 flex items-center gap-3"><Span className="t-label">Souvenirs enregistrés</Span>
          <Span className="h-1.5 flex-1 overflow-hidden rounded-full bg-trait"><Span className="block h-full bg-orange" style={{ width: `${(c.souvenirs.length / c.days) * 100}%` }} /></Span>
          <Span className="t-small font-bold">{c.souvenirs.length} / {c.days} jours</Span></Div>
        <Div className="mt-3 flex flex-col gap-2.5">{c.souvenirs.map((s) => (
          <Article key={s.j} data-testid="vibe-souvenir" className="rounded-lg bg-white p-3">
            <Div className="flex items-center gap-2"><StepBadge n={s.j} /><H3 className="t-h3 text-[14px]">{s.date} · {s.title}</H3></Div>
            <Div className="mt-2 flex gap-3"><Img src={img(s.image)} alt="" className="h-[72px] w-[72px] shrink-0 rounded-md object-cover" /><Div><P className="t-small text-[12px] leading-snug">{s.text}</P><Span className="mt-1.5 inline-block rounded bg-sable px-2 py-0.5 text-[10px] font-bold">{s.feeling}</Span></Div></Div>
          </Article>))}</Div>
      </Div>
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
      <Div className="flex flex-col gap-3 px-5 pb-4">
        <PhotoCard src="rome.jpg" title={it.destination} sub={tripSub(it)} height="h-[110px]" />
        <Field label="Légende"><Textarea data-testid="caption" aria-label="Légende" rows={3} maxLength={160} value={caption} onChange={(e) => setCaption(e.target.value)} className="t-body mt-0.5 block w-full resize-none bg-transparent focus:outline-none" /></Field>
      </Div>
      <Div className="flex-1" />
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
      <Div className="px-5 pb-4">
        <H2 className="t-h3 text-[15px]">{name}</H2>
        <P className="t-body mb-3 mt-1">{pub.caption}</P>
        <PhotoCard src="rome.jpg" title={it.destination} sub={tripSub(it)} height="h-[110px]" />
      </Div>
      <Div className="flex-1" />
      <Footer><Button data-testid="back-feed" onClick={() => nav('/community', { replace: true })}>Retour au fil</Button></Footer>
    </>
  );
}
