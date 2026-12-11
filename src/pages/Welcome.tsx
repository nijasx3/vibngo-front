import { useNavigate } from '../ui/router';
import { Button, Logo, img } from '../components/ui';
import { Btn, Div, H1, Img, P } from '../ui/prim';

export default function Welcome() {
  const nav = useNavigate();
  return (
    <Div className="flex min-h-0 flex-1 flex-col px-5 pb-6 pt-4">
      <Logo className="shrink-0" />
      <Div className="relative mt-5 min-h-[110px] flex-1 overflow-hidden rounded-xl">
        <Img src={img('welcome.jpg')} alt="Un avion dans un ciel bleu" className="absolute inset-0 h-full w-full object-cover" />
      </Div>
      <Div className="mb-5 mt-5 shrink-0 text-center">
        <H1 className="t-title text-[28px]">Bienvenue sur Vibngo</H1>
        <P className="t-body mx-auto mt-3 max-w-[290px] text-[15px] text-muted">Découvre des destinations qui te ressemblent et prépare ton prochain voyage.</P>
      </Div>
      <Button className="shrink-0" onClick={() => nav('/signup')}>Créer un compte</Button>
      <Btn onClick={() => nav('/signup?mode=login')} className="mt-4 shrink-0 text-center text-[14px] font-bold">Se connecter</Btn>
    </Div>
  );
}
