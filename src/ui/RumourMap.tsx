import { LOCATIONS, stageOf, type LocationId } from '../engine/rumour';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';
import { EvidenceTray } from './EvidenceTray';
import { Placeholder } from './Placeholder';

const BUILT: LocationId[] = ['market'];

/** Three places, each with its own shape, under how far the rumour has got. */
export function RumourMap({ onBoard }: { onBoard: () => void }) {
  const { state, story, dispatch } = useGame();
  if (!state?.rumour || !story.map) return null;
  const stage = stageOf(state.rumour);
  const { name, line } = story.map.stages[stage];
  return (
    <div className="under">
      <header className="page-head"><h1>The Undercurrent</h1></header>
      <section className="rumour" data-stage={stage} aria-labelledby="rumour-title">
        <h2 id="rumour-title">The rumour: {name}</h2>
        <p>{line}</p>
        <p className="steps" aria-hidden="true">{[1, 2, 3, 4].map((i) => <i key={i} className={i <= stage ? 'on' : undefined} />)}</p>
        <p className="muted">Step {stage} of 4. It moves only when you leave a place.</p>
      </section>
      <ul className="places">
        {LOCATIONS.map((id) => {
          const place = story.map!.places[id];
          return (
            <li key={id} className={`place place-${id}`}>
              {BUILT.includes(id) ? (
                <>
                  <Button onClick={() => dispatch({ type: 'travel', place: id })}>{place.name}</Button>
                  <p>{state.rumour!.counted.includes(id) ? place.seen : place.about}</p>
                </>
              ) : <Placeholder label={place.name} />}
            </li>
          );
        })}
      </ul>
      <EvidenceTray onOpen={onBoard} />
    </div>
  );
}
