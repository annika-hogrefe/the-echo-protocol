import { LOCATIONS, stageOf } from '../engine/rumour';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';
import { EvidenceTray } from './EvidenceTray';

/** Three places, each with its own shape, under how far the rumour has got. */
export function RumourMap({ onBoard }: { onBoard: () => void }) {
  const { state, story, dispatch } = useGame();
  if (!state?.rumour || !story.map) return null;
  const stage = stageOf(state.rumour);
  const { name, line, after } = story.map.stages[stage];
  const { counted, held } = state.rumour;
  // Help given at the floor cannot lower the stage, so it is said to be waiting for the next rise.
  const changed = [
    ...held.map((id) => story.map!.places[id].helped),
    counted.length - held.length < 1 ? (held.length > 0 && story.map.held) : (counted.length > 0 && story.map.grown),
  ].filter(Boolean).join(' ');
  return (
    <div className="under">
      <header className="page-head"><h1>The Undercurrent</h1></header>
      <section className="rumour" data-stage={stage} aria-labelledby="rumour-title">
        <h2 id="rumour-title">The rumour: {name}</h2>
        <p>{after && state.flags[after.flag] ? after.line : line}</p>
        {changed && <p>{changed}</p>}
        <p className="steps" aria-hidden="true">{[1, 2, 3, 4].map((i) => <i key={i} className={i <= stage ? 'on' : undefined} />)}</p>
        <p className="muted">Step {stage} of 4. It moves only when you leave a place.</p>
      </section>
      {counted.length === LOCATIONS.length && (
        <section className="to-door" aria-label="Door 12">
          <p>A crowd is gathering at Door 12. Once you go, the other places are closed to you.</p>
          <Button className="primary" onClick={() => dispatch({ type: 'toDoor' })}>Go to Door 12</Button>
        </section>
      )}
      <ul className="places">
        {LOCATIONS.map((id) => {
          const place = story.map!.places[id];
          return (
            <li key={id} className={`place place-${id}`}>
              <Button onClick={() => dispatch({ type: 'travel', place: id })}>{place.name}</Button>
              <p>{state.rumour!.counted.includes(id) ? place.seen : place.about}</p>
            </li>
          );
        })}
      </ul>
      <EvidenceTray onOpen={onBoard} />
    </div>
  );
}
