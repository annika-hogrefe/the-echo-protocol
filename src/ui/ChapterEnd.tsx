import { chapter1 } from '../content/chapter1';
import type { FrontPage } from '../content/types';
import { view } from '../engine/lens';
import type { Lens } from '../engine/types';
import { useGame } from '../state/GameProvider';
import { ErratumSlip } from './board/Errata';
import { ratingName } from './board/labels';
import { Placeholder } from './Placeholder';

function Sheet({ page, lens, when, crop }: { page: FrontPage; lens: Lens; when: string; crop: string }) {
  return (
    <article className={`sheet sheet-${when.startsWith('Before') ? 'first' : 'second'}`} data-lens={lens}>
      <p className="when">{when}</p>
      <p className="masthead">{page.masthead}</p>
      <h2 className="headline">{page.headline}</h2>
      <p>{page.standfirst}</p>
      <Placeholder label={crop} className="sheet-still" />
      <dl>
        <dt>What this edition had</dt><dd>{page.has}</dd>
        <dt>What it left out</dt><dd>{page.omits}</dd>
      </dl>
    </article>
  );
}

export function ChapterEnd() {
  const { state, lens, saveFailed } = useGame();
  if (!state) return null;
  const first = chapter1.frontPages.mixed;
  const second = view(chapter1.frontPages, lens);
  const { errata, ratings } = state.board;
  const opened = lens === 'harmony' ? 'ECHO’s bulletin' : lens === 'frequency' ? 'the unsigned relay message' : 'the Witness archive';

  return (
    <div className="ending">
      <header className="page-head"><h1>Two front pages</h1><p>One door. One recording. Your morning, before and after.</p></header>
      <div className="pages">
        <Sheet page={first} lens="mixed" when="Before you chose an account" crop="the still as it first played" />
        <Sheet page={second} lens={lens} when="After you chose" crop="the same still, reframed" />
      </div>
      <section className="changed">
        <h2>What changed your reading</h2>
        <p>You opened {opened} first. Your first page did not have what it brought. {second.has}</p>
        {errata.length > 0
          ? errata.map((e) => <ErratumSlip key={e.claimId} erratum={e} earned={false} />)
          : <p>No erratum was printed this chapter. Your positions are still yours to reconsider.</p>}
        <h2>Where you stand</h2>
        <ul>{chapter1.claims.map((c) => <li key={c.id}>{c.text}: {ratingName(ratings[c.id]?.rating ?? 'unproven')}</li>)}</ul>
        <p>Chapter 2, in the Undercurrent, is still being made. {!saveFailed && 'Your progress is saved.'}</p>
      </section>
    </div>
  );
}
