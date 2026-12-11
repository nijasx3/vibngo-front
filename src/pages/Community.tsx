import { useState } from 'react';
import { useNavigate } from '../ui/router';
import { Bookmark, Heart, Link2, MessageCircle, Plus, Star } from '../ui/icons';
import { Avatar, Stars, TopBar, cx, img } from '../components/ui';
import { communityData } from '../api/mockApi';
import { useStore } from '../state/store';
import { addDays, fmtDayMonth, today } from '../lib/dates';
import { Article, Btn, Div, Form, H1, H2, Img, Li, P, Span, Ul } from '../ui/prim';
import { Inp } from '../ui/inputs';

export default function Community() {
  const { user, activities, maybe, joinInvitation, leaveInvitation, setMaybe, toggleLike, showToast, postLiked: likedPost, togglePostLike, published, postComments } = useStore();
  const nav = useNavigate();
  const inv = communityData.invitation;
  const post = communityData.post;
  const joined = activities.some((a) => a.id === inv.id);
  const seats = inv.seats - (joined ? 1 : 0);
  const [comments, setComments] = useState<{ who: string; text: string }[]>([communityData.invitation.comment]);
  const [draft, setDraft] = useState('');
  const saved = !!user?.like.includes(post.id);
  const initials = (user?.name ?? 'M').slice(0, 2).toUpperCase();

  const addComment = (e?: any) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setComments((c) => [...c, { who: initials, text: draft.trim() }]);
    setDraft('');
  };

  return (
    <>
      <TopBar />
      <Div className="px-5 pb-2 pt-2"><H1 className="t-title text-[28px]">Communauté</H1></Div>
      <Div className="scroll-area flex shrink-0 gap-4 overflow-x-auto px-5 pb-3">
        {communityData.stories.map((s) => (
          <Div key={s.id} className="shrink-0 items-center gap-1">
            {s.id === 'me'
              ? <Btn aria-label="Ajouter une story" onClick={() => showToast('Stories : bientôt disponible')} className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-orange text-orange"><Plus size={22} /></Btn>
              : <Btn data-testid={`story-${s.id}`} aria-label={`Profil de ${s.name}`} onClick={() => nav(`/viber/${s.id}`)} className="items-center"><Avatar initials={s.name.slice(0, 1) + (s.id === 'lucas' ? 'M' : '')} size={56} tone="sable" /></Btn>}
            <Span className="t-small">{s.name}</Span>
          </Div>
        ))}
      </Div>
      <Div className="flex items-baseline justify-between px-5 pt-2"><H2 className="t-small text-[13px] font-bold">Fil de voyage</H2><Btn data-testid="publish-open" onClick={() => nav('/community/publish')} className="text-[13px] font-bold">Publier</Btn></Div>

      <Div className="flex flex-col gap-5 px-5 pb-6 pt-3">
        {published && user?.current_itinerary && <Article data-testid="my-post" className="rounded-lg bg-sable p-4">
          <Div className="flex items-center gap-3"><Avatar initials={initials} size={36} /><Div><Div className="t-h3 text-[15px]">{user.name}</Div><Div className="t-small text-muted">À l’instant</Div></Div></Div>
          <P className="t-body mt-2">{published.caption}</P>
          <Div className="mt-2 rounded-lg bg-brun px-4 py-3 text-white"><Div className="text-[17px] font-bold">{user.current_itinerary.destination}</Div></Div></Article>}
        <Article>
          <Btn data-testid="author-marie" aria-label="Profil de Marie" onClick={() => nav('/viber/marie')} className="flex items-center gap-3 text-left"><Avatar initials={post.initials} size={36} /><Div><Div className="t-h3 text-[15px]">{post.author}</Div><Div className="t-small text-muted">{post.role} · {post.when} · {post.where}</Div></Div></Btn>
          <Btn onClick={() => nav('/community/post')} aria-label="Ouvrir la publication" className="mt-3 block w-full overflow-hidden rounded-xl text-left"><Img src={img(post.image)} alt="" className="h-[80px] w-full object-cover" /><Div className="bg-brun px-4 py-3 text-white"><Div className="text-[17px] font-bold">{post.title}</Div><Div className="t-small text-white/85">{post.text}</Div></Div></Btn>
          <Div className="mt-3 flex items-center gap-4 text-[13px]">
            <Btn onClick={togglePostLike} aria-pressed={likedPost} className="flex items-center gap-1.5"><Heart size={19} className={likedPost ? 'text-orange' : ''} fill={likedPost ? 'currentColor' : 'none'} />{post.likes + (likedPost ? 1 : 0)}</Btn>
            <Btn onClick={() => nav('/community/post')} aria-label="Voir les commentaires" className="flex items-center gap-1.5"><MessageCircle size={19} />{post.comments + postComments.length}</Btn>
            <Btn aria-label="Copier le lien" onClick={() => showToast('Lien copié (simulation)')}><Link2 size={19} /></Btn>
            <Div className="flex-1" />
            <Btn aria-label={saved ? 'Retirer des sauvegardes' : 'Sauvegarder la publication'} aria-pressed={saved} onClick={() => { toggleLike(post.id); showToast(saved ? 'Retiré de tes sauvegardes' : 'Publication sauvegardée'); }}><Bookmark size={19} className={saved ? 'text-orange' : ''} fill={saved ? 'currentColor' : 'none'} /></Btn>
          </Div>
        </Article>

        <Article data-testid="invitation">
          <Btn data-testid="author-tom" aria-label="Profil de Tom" onClick={() => nav('/viber/tom')} className="flex items-center gap-3 text-left"><Avatar initials={inv.initials} size={36} tone="sable" /><Div><Div className="t-h3 text-[15px]">{inv.author}</Div><Div className="t-small text-muted">{inv.role} · {inv.when}</Div></Div></Btn>
          <Div className="mt-3 rounded-lg border-l-[3px] border-orange bg-sable p-4">
            <Div className="t-micro text-muted">Invitation / <Span data-testid="seats">{seats}</Span> places dispo</Div>
            <H2 className="t-section mt-1 text-[22px]">{inv.name}</H2>
            <P className="t-h3 mt-1 text-[14px]">{inv.city} · {fmtDayMonth(addDays(today(), inv.dayOffset))} · {inv.time}</P>
            <P className="t-small mt-1 italic text-muted">« {inv.message} »</P>
            {joined
              ? <Div className="mt-3"><Div data-testid="joined" className="rounded-md bg-vert py-2.5 text-center text-[13px] font-bold">Inscrit · {activities.find((a) => a.id === inv.id)?.subscriptions} participants</Div>
                <Btn onClick={leaveInvitation} className="mt-2 w-full text-center text-[12px] font-bold underline">Se désinscrire</Btn></Div>
              : <Div className="mt-3 grid grid-cols-2 gap-2">
                  <Btn data-testid="join" onClick={() => { joinInvitation(); showToast('Tu participes à « ' + inv.name + ' »'); }} className="min-h-10 rounded-md bg-orange text-[13px] font-bold text-white">Je participe</Btn>
                  <Btn onClick={() => { setMaybe(!maybe); showToast(maybe ? 'Réponse retirée' : 'Noté : peut-être'); }} aria-pressed={maybe} className={cx('min-h-10 rounded-md text-[13px] font-bold', maybe ? 'bg-brun text-white' : 'bg-white')}>Peut-être</Btn>
                </Div>}
          </Div>
          <Ul className="mt-2 flex flex-col gap-1.5">{comments.map((c, i) => <Li key={i} className="flex items-center gap-2"><Avatar initials={c.who} size={24} /><Span className="t-small flex-1 rounded-md bg-sable px-3 py-1.5">{c.text}</Span></Li>)}</Ul>
          <Form onSubmit={addComment} className="mt-2"><Inp value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ajouter un commentaire…" aria-label="Ajouter un commentaire" className="t-small w-full rounded-md bg-sable px-3 py-2.5 focus:outline-none" /></Form>
        </Article>

        <Article className="rounded-lg bg-white p-4 shadow-[0_1px_0_rgba(90,46,31,.08)]">
          <Btn data-testid="author-sarah" aria-label="Profil de Sarah" onClick={() => nav('/viber/sarah')} className="flex items-center gap-3 text-left"><Avatar initials={communityData.review.initials} size={32} /><Div className="t-h3 text-[15px]">{communityData.review.author} a noté une activité</Div></Btn>
          <Div className="mt-2 flex items-center gap-1"><Stars value={communityData.review.stars} /></Div>
          <P className="t-body mt-1">{communityData.review.text}</P>
          <P className="t-small mt-1 flex items-center gap-1 text-muted"><Star size={11} />{communityData.review.tag}</P>
        </Article>
      </Div>
    </>
  );
}
