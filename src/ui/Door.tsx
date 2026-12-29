import { stageOf } from '../engine/rumour';
import { useGame } from '../state/GameProvider';
import { Aftermath } from './Aftermath';
import { DoorScene } from './DoorScene';
import { EvidenceTray } from './EvidenceTray';
import { Notice } from './Notice';

/** The end of the chapter: the crowd, and what you choose to put in front of it. */
export function Door({ onBoard }: { onBoard: () => void }) {
  const { state, story } = useGame();
  if (!state?.rumour || !state.notice || !story.door) return null;
  const stage = stageOf(state.rumour);
  // Once the notice is read, the crowd at the door shows what it did.
  const crowd = state.notice.result ? ({ quiet: 1, shut: 3, rush: 4 } as const)[state.notice.result] : stage;
  return (
    <div className="under door" data-stage={stage}>
      <header className="page-head"><h1>Door 12</h1></header>
      <DoorScene you={state.classId} stage={crowd} />
      {state.notice.result ? <><Posted /><Aftermath onBoard={onBoard} /></> : (
        <>
          <p>{story.door.arrive[stage]}</p>
          <p>{state.flags['kai-pulled'] ? story.door.audio.pulled : story.door.audio.playing}</p>
          {/* Unhelped, the stall is only touched once the talk has turned to alarm. */}
          {state.rumour.held.includes('market') ? <p>{story.door.stall.saved}</p> : stage >= 3 && <p>{story.door.stall.emptied}</p>}
          <Notice />
        </>
      )}
      <EvidenceTray onOpen={onBoard} />
    </div>
  );
}

export const HEADINGS = { confirmed: 'Confirmed', contradicted: 'Contradicted', assumed: 'Assumed', unknown: 'Unknown' } as const;

/** The notice as you posted it. */
export function Posted() {
  const { state, story } = useGame();
  const notice = state!.notice!;
  const door = story.door!;
  return (
    <section className="posted" aria-labelledby="posted-title">
      <h2 id="posted-title">Your notice</h2>
      <ul>
        {notice.posted.map((id) => (
          <li key={id}>
            {id === 'insufficient' ? door.insufficient
              : <><strong>{HEADINGS[notice.headings[id]!]}:</strong> {door.statements[id].text}</>}
          </li>
        ))}
      </ul>
      {notice.names !== 'none' && <p>{notice.names === 'ilen' ? 'Under it, one name: Ilen.' : 'Under it, the whole shift list.'}</p>}
    </section>
  );
}
