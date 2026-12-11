import { useNavigate } from '../ui/router';
import { Sheet, Button } from './ui';
import { useStore } from '../state/store';
import { Div, P } from '../ui/prim';

/** « Quitter la création ? » */
export function LeaveDialog() {
  const nav = useNavigate();
  const { leaveTo, cancelLeave, resetDraft, setProposal, clearVibiEdit } = useStore();
  return (
    <Sheet open={!!leaveTo} onClose={cancelLeave} title="Quitter la création ?" noClose>
      <Div className="flex flex-col gap-2">
        <P className="t-small mb-2">Les modifications non enregistrées seront perdues.</P>
        <Button data-testid="leave-stay" onClick={cancelLeave}>Continuer la création</Button>
        <Button variant="light" stripe={false} data-testid="leave-quit" onClick={() => { const to = leaveTo!; cancelLeave(); resetDraft(); setProposal(null); clearVibiEdit(); nav(to, { replace: true }); }}>Quitter</Button>
      </Div>
    </Sheet>
  );
}
