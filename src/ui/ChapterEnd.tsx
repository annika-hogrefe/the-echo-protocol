import type { FrontPage } from '../content/types';
import { view } from '../engine/lens';
import type { Lens } from '../engine/types';
import { useGame } from '../state/GameProvider';
import { ErratumSlip } from './board/Errata';
import { ratingName } from './board/labels';
import { Button } from './Button';
import { Footage } from './Footage';

function Sheet({ page, lens, when }: { page: FrontPage; lens: Lens; when: string }) {
  return (
    <article className={`sheet sheet-${when.startsWith('Before') ? 'first' : 'second'}`} data-lens={lens}>
      <p className="when">{when}</p>
      <p className="masthead">{page.masthead}</p>
      <h2 className="headline">{page.headline}</h2>
      <p>{page.standfirst}</p>
      <Footage lens={lens} frozen />
      <dl>
        <dt>What this edition had</dt><dd>{page.has}</dd>
        <dt>What it left out</dt><dd>{page.omits}</dd>
      </dl>
    </article>
  );
}

export function ChapterEnd() {
  const { state, lens, story, saveFailed, dispatch } = useGame();
  if (!state) return null;
  const first = story.frontPages!.mixed;
  const second = view(story.frontPages!, lens);
  const { errata, ratings } = state.board;
  const opened = lens === 'harmony' ? 'ECHO’s bulletin' : lens === 'frequency' ? 'the unsigned relay message' : 'the Witness archive';

  return (
    <div className="ending">
      <header className="page-head"><h1>Two front pages</h1><p>One door. One recording. Your morning, before and after.</p></header>
      <div className="pages">
        <Sheet page={first} lens="mixed" when="Before you chose an account" />
        <Sheet page={second} lens={lens} when="After you chose" />
      </div>
      <section className="changed">
        <h2>What changed your reading</h2>
        <p>You opened {opened} first. Your first page did not have what it brought. {second.has}</p>
        {errata.length > 0
          ? errata.map((e) => <ErratumSlip key={e.claimId} erratum={e} earned={false} />)
          : <p>No erratum was printed this chapter. Your positions are still yours to reconsider.</p>}
        <h2>Where you stand</h2>
        <ul>{story.claims.map((c) => <li key={c.id}>{c.text}: {ratingName(ratings[c.id]?.rating ?? 'unproven')}</li>)}</ul>
        {!saveFailed && <p>Your progress is saved.</p>}
        <div className="row">
          <Button className="primary" onClick={() => dispatch({ type: 'nextChapter' })}>Go down to the Undercurrent</Button>
        </div>
      </section>
    </div>
  );
}
