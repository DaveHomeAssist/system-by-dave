import { useState } from 'react';
import guide from '../classes/equipment-classes.v1.json';
import { ENTRIES } from './model';
import './class-guide.css';

export function EquipmentClassGuide() {
  const [selected, setSelected] = useState(guide.classes[0].id);
  const entry = guide.classes.find(item => item.id === selected)!;
  const examples = ENTRIES.filter(item => entry.examples.includes(item.inventoryId));
  return <details className="equipment-class-guide">
    <summary>Browse by equipment class</summary>
    <div>
      <label>Equipment class
        <select value={selected} onChange={event => setSelected(event.target.value)}>
          {guide.classes.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <p>{entry.description}</p>
      <ul>{entry.checks.map(check => <li key={check}>{check}</li>)}</ul>
      {examples.length ? <nav aria-label="Catalog examples">
        {examples.map(item => <a key={item.inventoryId} href={`/equipment-lab/?equipment=${encodeURIComponent(item.inventoryId)}`}>{item.name}</a>)}
      </nav> : <p>No catalog example for this class yet.</p>}
    </div>
  </details>;
}
