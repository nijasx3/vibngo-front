import { useState } from 'react';
import { useNavigate, useSearchParams } from '../ui/router';
import { Button, Field, Header, Logo } from '../components/ui';
import { useStore } from '../state/store';
import { Div, Form } from '../ui/prim';
import { Inp } from '../ui/inputs';

/** Un seul champ (pseudo) : le prototype n'a ni comptes ni mots de passe. */
export default function Signup() {
  const nav = useNavigate();
  const login = useSearchParams()[0].get('mode') === 'login';
  const signup = useStore((s) => s.signup);
  const [name, setName] = useState('');
  const submit = (e?: any) => {
    e.preventDefault();
    if (!name.trim()) return;
    signup(name);
    nav('/intro');
  };
  return (
    <Form onSubmit={submit} className="flex flex-1 flex-col pb-6">
      <Div className="px-5 pt-4"><Logo /></Div>
      <Header title={login ? 'Se connecter' : 'Créer un compte'} subtitle={login ? 'Retrouve tes voyages et tes recommandations.' : 'Crée ton compte pour découvrir ton profil voyageur.'} onBack={() => nav('/')} />
      <Div className="px-5">
        <Field label="Pseudo">
          <Inp autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={30} placeholder="Ton pseudo" aria-label="Pseudo" autoComplete="nickname"
            className="t-body mt-0.5 block w-full bg-transparent text-[15px] focus:outline-none" />
        </Field>
      </Div>
      <Div className="flex-1" />
      <Div className="px-5">
        <Button type="submit" disabled={!name.trim()}>{login ? 'Se connecter' : 'Créer mon compte'}</Button>
      </Div>
    </Form>
  );
}
