import { chapter1 } from '../../content/chapter1';
import type { Erratum } from '../../engine/board';
import { view } from '../../engine/lens';
import { useGame } from '../../state/GameProvider';
import { ratingName } from './labels';

export function ErratumSlip({ erratum, earned = true }: { erratum: Erratum; earned?: boolean }) {
  const { lens } = useGame();
  const claim = chapter1.claims.find((c) => c.id === erratum.claimId)!;
  const evidence = chapter1.evidence.find((e) => e.id === erratum.promptedBy)!;
  return (
    <article className="erratum">
      <h2>Erratum</h2>
      <p>I held that “{claim.text}” was {ratingName(erratum.from)}.</p>
      <p>{view(evidence.title, lens)} changed that. I now call it {ratingName(erratum.to)}.</p>
      {earned && <p><strong>Second Look earned: reroll one check.</strong></p>}
    </article>
  );
}

export function Errata() {
  const { state } = useGame();
  if (!state) return null;
  return (
    <div className="errata">
      <header className="page-head"><h1>Errata</h1><p>Where you changed your mind, and why.</p></header>
      {[...state.board.errata].reverse().map((e) => <ErratumSlip key={e.claimId} erratum={e} earned={false} />)}
    </div>
  );
}
