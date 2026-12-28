import { useState, type FormEvent } from 'react';
import back from '../art/atrium-back.svg';
import front from '../art/atrium-front.svg';
import { CLASSES } from '../engine/checks';
import type { ClassId } from '../engine/types';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';
import { Figure } from './Figure';
import { Letters } from './Letters';
import { Lights } from './Lights';
import { SoundButton } from './SoundButton';

const ABOUT: Record<ClassId, [string, string]> = {
  auditor: ['Auditor', 'Chain of Custody: reveal who altered an item.'],
  mediator: ['Mediator', 'Common Ground: reopen a failed conversation.'],
  splicer: ['Splicer', 'Strip Filter: see an item’s raw, still incomplete, data.'],
  drifter: ['Drifter', 'Word on the Deck: get a second, unofficial account.'],
};

export function Cover({ canResume, onResume, onNew }: { canResume: boolean; onResume: () => void; onNew: () => void }) {
  const { saved } = useGame();
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="cover">
      <svg className="cover-art" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        <image href={back} width="1600" height="900" />
        <image href={front} width="1600" height="900" />
        <Lights />
      </svg>
      <p className="readout">NOVA-9 station system</p>
      <h1 aria-label="The Echo Protocol"><Letters text="The Echo Protocol" /></h1>
      <p className="lede">NOVA-9, 2489. A recording of something that officially never happened is on every screen.</p>
      <p>This story involves loss of life, including children, grief and misinformation. Nothing graphic is shown.</p>
      {saved.status === 'corrupt' && !canResume && <p role="alert">Your saved game can’t be read. Starting a new game will replace it.</p>}
      {confirming ? (
        <div className="row">
          <p>A new game replaces your saved one.</p>
          <Button className="primary" onClick={onNew}>Replace it</Button>
          <Button onClick={() => setConfirming(false)}>Keep my save</Button>
        </div>
      ) : (
        <div className="row">
          {canResume && <Button className="primary" onClick={onResume}>Continue</Button>}
          <Button className={canResume ? undefined : 'primary'} onClick={() => (canResume ? setConfirming(true) : onNew())}>New game</Button>
        </div>
      )}
      <SoundButton />
    </div>
  );
}

export function CreateCharacter({ onStart }: { onStart: (name: string, classId: ClassId) => void }) {
  const [name, setName] = useState('');
  const [classId, setClassId] = useState<ClassId>('auditor');
  const [missing, setMissing] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim()) onStart(name.trim(), classId); else setMissing(true);
  };
  return (
    <form className="create" onSubmit={submit}>
      <h1>Who is looking?</h1>
      <label>Your name{' '}<input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></label>
      {missing && !name.trim() && <p role="alert">Enter a name to begin.</p>}
      <fieldset>
        <legend>How you investigate</legend>
        {(Object.keys(ABOUT) as ClassId[]).map((id) => (
          <label key={id} className={`role${classId === id ? ' selected' : ''}`}>
            <Figure who={id} size={96} />
            <input type="radio" name="class" checked={classId === id} onChange={() => setClassId(id)} />
            <strong>{ABOUT[id][0]}</strong>
            <span className="stats">
              {Object.entries(CLASSES[id]).map(([k, v]) => <span key={k}>{k} <b>{v > 0 ? `+${v}` : v < 0 ? `−${-v}` : 0}</b></span>)}
            </span>
            <span>{ABOUT[id][1]} Available from Chapter 2.</span>
          </label>
        ))}
      </fieldset>
      <Button type="submit" className="primary">Begin</Button>
    </form>
  );
}
