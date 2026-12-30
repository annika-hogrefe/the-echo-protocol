import type { Chapter, Check, Choice } from '../content/types';
import { hasAdvantage, supportingOrigins } from '../engine/board';
import { CLASSES, rollCheck, type CheckSpec } from '../engine/checks';
import { useEffect, useRef } from 'react';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';
import { Core } from './Core';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const signed = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);

export const checkOf = (story: Chapter, choiceId: string): { choice: Choice; check: Check } | null => {
  const choice = Object.values(story.nodes).flatMap((n) => n.choices).find((c) => c.id === choiceId);
  return choice?.check ? { choice, check: choice.check } : null;
};

/** Looks and behaves the same in every lens. */
export function CheckPanel({ choiceId, onCancel }: { choiceId: string; onCancel: () => void }) {
  const { state, story, dispatch } = useGame();
  const found = checkOf(story, choiceId);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [choiceId]);
  const way = useRef<HTMLDivElement>(null);
  const rolled = state?.lastCheck?.choiceId === choiceId ? state.lastCheck.result.total : null;
  // The way on stays in view, however small the screen.
  useEffect(() => { if (rolled !== null) way.current?.scrollIntoView({ block: 'nearest' }); }, [rolled]);
  if (!state || !found) return null;
  const { choice, check } = found;
  const attrs = CLASSES[state.classId];
  const result = state.lastCheck?.choiceId === choiceId ? state.lastCheck.result : null;

  const bonus = check.claimId ? (Math.min(2, supportingOrigins(state.board, check.claimId, story.evidence)) as 0 | 1 | 2) : 0;
  const spec: CheckSpec = result?.spec ?? {
    attribute: check.attribute, dc: check.dc, evidenceBonus: bonus,
    advantage: check.claimId ? hasAdvantage(state.board, check.claimId, story.evidence) : false,
  };
  const outcome = result?.success ? check.onSuccess : check.onFailure;

  return (
    <div className="dice" data-testid="dice">
      <h2 ref={heading} tabIndex={-1}>{cap(spec.attribute)} {spec.dc}</h2>
      <p>
        {cap(spec.attribute)} {signed(attrs[spec.attribute])}
        {spec.evidenceBonus > 0 && <>, +{spec.evidenceBonus} from your board</>}
        {spec.advantage && <>. Advantage: two independent origins, roll twice and keep the higher.</>}
      </p>
      {/* The core only shows what was already rolled; the words below say the same at once. */}
      <div className="dice-row" key={result ? `${result.total}-${state.lastCheck!.rerolled}` : 'waiting'} aria-hidden="true">
        {result
          ? result.dice.map((n, i) => <Core key={i} id={`core-${i}`} value={n} kept={result.dice.length > 1 && i === result.dice.indexOf(result.kept)} />)
          : <Core id="core-0" />}
      </div>
      <div role="status">
        {result && (
          <div className="outcome" key={`${result.total}-${state.lastCheck!.rerolled}`}>
            <p className="total">{result.kept} {result.modifier < 0 ? '−' : '+'} {Math.abs(result.modifier)} = {result.total}</p>
            <p><strong className={result.success ? 'won' : 'lost'}>{result.success ? 'Success' : 'Not enough'}</strong> against {spec.dc}.
              {result.dice.length > 1 && <> Dice: {result.dice.join(' and ')}.</>}</p>
            {state.lastCheck!.again && (
              <p>Second Look: the new roll was {state.lastCheck!.again.total}.{' '}
                {state.lastCheck!.again.total > state.lastCheck!.first!.total
                  ? 'It is higher, so it is kept.'
                  : `Your first roll, ${state.lastCheck!.first!.total}, stands.`}</p>
            )}
            {result.natural && <p>{result.natural === 'twenty' ? check.twenty : check.one}</p>}
          </div>
        )}
      </div>
      {!result ? (
        <div className="row">
          <Button className="primary" data-sound="roll" onClick={() => dispatch({ type: 'resolveCheck', choiceId: choice.id, result: rollCheck(spec, attrs, Math.random) })}>Roll</Button>
          <Button className="quiet" onClick={onCancel}>Not now</Button>
        </div>
      ) : (
        <div className="row" ref={way}>
          <Button className="primary" onClick={() => { onCancel(); dispatch({ type: 'choose', choiceId: `${choice.id}:outcome`, effects: outcome.effects, next: outcome.next ?? null }); }}>Continue</Button>
          {!state.lastCheck!.rerolled && state.secondLooks > 0 && (
            <Button className="quiet" data-sound="roll" onClick={() => dispatch({ type: 'secondLook', result: rollCheck(result.spec, attrs, Math.random) })}>Use a Second Look</Button>
          )}
        </div>
      )}
    </div>
  );
}
