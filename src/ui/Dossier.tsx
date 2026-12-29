import back from '../art/atrium-back.svg';
import { CHARACTERS, SHEET } from '../art/art';
import { chapter1 } from '../content/chapter1';
import { ABOUT } from '../content/classes';
import { CLASSES } from '../engine/checks';
import type { Faction } from '../engine/types';
import { useGame } from '../state/GameProvider';

/** The inventory always shows this many places, however much there is to find. */
const SLOTS = 6;
const FACTIONS: [Faction, string][] = [['harmony', 'Harmony'], ['frequency', 'Frequency'], ['witnesses', 'Witnesses']];
const signed = (n: number) => (n < 0 ? `−${-n}` : n > 0 ? `+${n}` : '0');
const opinion = (n: number) => (n === 0 ? 'no opinion yet' : `${n > 0 ? 'well disposed' : 'wary'} (${signed(n)})`);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** The character sheet and inventory: you in the middle, what is known about you around you. */
export function Dossier() {
  const { state } = useGame();
  if (!state) return null;
  const me = ABOUT[state.classId];
  const { url, box } = CHARACTERS[state.classId];
  const carried = state.inventory.flatMap((id) => chapter1.items.find((i) => i.id === id) ?? []);
  return (
    <div className="dossier">
      <img className="backdrop" src={back} alt="" />
      <header className="who">
        <h1>{state.name}</h1>
        <p>{me.name}</p>
      </header>
      <svg className="standing-figure" viewBox={box} aria-hidden="true">
        <filter id="cut-out" filterUnits="userSpaceOnUse" {...SHEET}>
          <feMorphology in="SourceAlpha" operator="dilate" radius="3" result="grown" />
          <feFlood className="edge" />
          <feComposite in2="grown" operator="in" />
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <image href={url} {...SHEET} filter="url(#cut-out)" />
      </svg>
      <section className="hud attributes" aria-labelledby="attributes-title">
        <h2 id="attributes-title">Attributes</h2>
        <ul>
          {Object.entries(CLASSES[state.classId]).map(([name, value]) => (
            <li key={name}>
              <span>{cap(name)}</span><b>{signed(value)}</b>
              <span className="pips" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i < value ? 'on' : undefined} />)}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="side">
        <section className="hud ability" aria-labelledby="ability-title">
          <h2 id="ability-title">Ability</h2>
          <p><strong>{me.ability}</strong>, once a chapter. {me.does}</p>
          <p className="muted">Available from Chapter 2.</p>
        </section>
        <section className="hud standing" aria-labelledby="standing-title">
          <h2 id="standing-title">Where you stand</h2>
          <ul>{FACTIONS.map(([id, name]) => <li key={id}>{name}: {opinion(state.reputation[id])}</li>)}</ul>
        </section>
      </div>
      <section className="inventory" aria-labelledby="inventory-title">
        <h2 id="inventory-title">Inventory</h2>
        <ul>
          {carried.map((item) => <li key={item.id} className="slot"><strong>{item.name}</strong><span>{item.from}</span></li>)}
          {Array.from({ length: Math.max(0, SLOTS - carried.length) }, (_, i) => <li key={i} className="slot empty">Empty</li>)}
        </ul>
      </section>
    </div>
  );
}
