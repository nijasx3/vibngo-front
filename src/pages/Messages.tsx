import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from '../ui/router';
import { ArrowUp, ChevronRight } from '../ui/icons';
import { Avatar, Button, Empty, Header, cx } from '../components/ui';
import { communityData, personById } from '../api/mockApi';
import { useStore } from '../state/store';
import { Btn, Div, Form, H1, H2, Li, P, ScrollEnd, Span, Ul } from '../ui/prim';
import { Inp } from '../ui/inputs';

/** Liste des conversations privées avec les vibers du réseau. */
export function Messages() {
  const nav = useNavigate();
  const user = useStore((s) => s.user)!;
  const messages = useStore((s) => s.messages);
  const friends = communityData.friends.filter((f) => user.friends.includes(f.id));
  const rows = friends.map((f) => ({ f, list: messages[f.id] ?? [] }))
    .sort((a, b) => Number(b.list.length > 0) - Number(a.list.length > 0));
  return (
    <>
      <Header title="Messages" subtitle="Conversations privées" />
      {rows.length === 0
        ? <Empty title="Aucune conversation" text="Ajoute des vibers pour pouvoir échanger avec eux."><Button onClick={() => nav('/explore?tab=Utilisateurs')}>Découvrir des vibers</Button></Empty>
        : <Ul className="flex flex-col gap-2.5 px-5 pb-6">{rows.map(({ f, list }) => {
            const last = list[list.length - 1];
            const unread = list.some((m) => m.unread);
            return (
              <Li key={f.id}>
                <Btn data-testid={`conv-${f.id}`} onClick={() => nav(`/messages/${f.id}`)} className="flex w-full items-center gap-3 rounded-lg bg-white p-3 text-left shadow-[0_1px_0_rgba(90,46,31,.06)]">
                  <Avatar initials={f.initials} size={40} tone="sable" />
                  <Span className="min-w-0 flex-1">
                    <Span className="t-h3 flex items-center gap-1.5 text-[15px]">{f.name}{unread && <Span data-testid="unread-dot" aria-label="Nouveau message" className="h-2 w-2 rounded-full bg-orange" />}</Span>
                    <Span className={cx('t-small block truncate', unread ? 'font-medium text-encre' : 'text-muted')}>{last ? last.text : 'Démarrer la conversation'}</Span>
                  </Span>
                  {last && <Span className="t-small self-start pt-1 text-[11px] text-muted">{last.time}</Span>}
                  <ChevronRight size={16} />
                </Btn>
              </Li>
            );
          })}</Ul>}
    </>
  );
}

/** Conversation privée (scriptée : le prototype n'a pas de back, l'ami ne répond pas). */
export function Chat() {
  const nav = useNavigate();
  const { id = '' } = useParams();
  const user = useStore((s) => s.user)!;
  const list = useStore((s) => s.messages[id]) ?? [];
  const { sendMessage, markRead } = useStore();
  const person = personById(id);
  const [text, setText] = useState('');
  const firstUnread = useRef<string | null>(list.find((m) => m.unread)?.id ?? null); // repère « Nouveau message » figé à l'ouverture
  useEffect(() => { markRead(id); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!person || !user.friends.includes(id)) return <Navigate to="/messages" replace />;
  const send = (e?: any) => { e.preventDefault(); if (!text.trim()) return; sendMessage(id, text); setText(''); };
  const first = person.name.split(' ')[0];
  return (
    <Div className="flex min-h-0 flex-1 flex-col">
      <Header onBack={() => nav('/messages')} />
      <Div className="flex items-center gap-3 px-5 pb-2">
        <Avatar initials={person.initials} size={44} tone="sable" />
        <Div><H1 className="t-h3 text-[20px]">{person.name}</H1><P className="t-small text-muted">Conversation privée</P></Div>
      </Div>
      <ScrollEnd className="px-5 pb-3" data-testid="thread">
        {list.length === 0
          ? <Div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
              <Avatar initials={person.initials} size={72} tone="sable" />
              <H2 className="t-h3 mt-2 text-[18px]">Dis bonjour à {first}</H2>
              <P className="t-body text-muted">Vous êtes maintenant en contact.</P>
              <P className="t-body text-muted">Envoie ton premier message pour faire connaissance.</P>
            </Div>
          : <>
              <P className="t-small my-3 text-center text-muted">Aujourd’hui</P>
              <Ul className="flex flex-col gap-3">{list.map((m) => (
                <Li key={m.id} data-testid={m.from === 'me' ? 'msg-me' : 'msg-them'} className={cx('flex flex-col gap-1', m.from === 'me' ? 'items-end' : 'items-start')}>
                  {m.id === firstUnread.current && <Span className="t-small mx-auto my-1 font-bold text-muted">Nouveau message</Span>}
                  <Span className={cx('max-w-[78%] rounded-xl px-3.5 py-2.5 text-[14px]', m.from === 'me' ? 'bg-[#f6d9cb]' : 'bg-sable')}>{m.text}</Span>
                  <Span className="t-small text-[10px] text-muted">{m.time}</Span>
                </Li>))}</Ul>
            </>}
      </ScrollEnd>
      <Form onSubmit={send} className="flex items-center gap-2 px-5 pb-3 pt-2">
        <Inp data-testid="chat-input" value={text} maxLength={500} onChange={(e) => setText(e.target.value)} placeholder="Écrire un message…" aria-label="Écrire un message" className="t-body min-h-11 flex-1 rounded-lg bg-sable px-3 focus:outline-none" />
        <Btn type="submit" aria-label="Envoyer" data-testid="chat-send" disabled={!text.trim()} className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange text-white disabled:opacity-40"><ArrowUp size={20} /></Btn>
      </Form>
    </Div>
  );
}
