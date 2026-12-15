import { EquipmentClassGuide } from './EquipmentClassGuide';
import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import type { Pack, PackHost, PackDef } from '../../shared/av-console/pack';
import { download } from '../../shared/av-console/pack';
import { CATALOG, DEFAULT_VIEWS, ENTRIES, HEAD_IDS, LIBRARY, factsFor, initialSelection, packageBase, packageManifest, packageOf, restState } from './model';
import type { Entry, ModelPackage } from './model';
import { CARDS } from './splash';
const Viewer = lazy(() => import('./Viewer'));
const PACKAGE = '/equipment-lab/data/models/cartoni.maxima30.reference/';
/* One line of size evidence: the maker's figure and the model's, each with its label, so every package reads the same way. */
function Facts({ entry }: { entry: Entry }) {
  const facts = factsFor(entry); if (!facts) return null;
  return <p className="lab-facts"><span>Published: {facts.published ? <>{facts.published}{facts.mass ? `, ${facts.mass}` : ''} <em data-evidence={facts.publishedStatus}>{facts.publishedStatus}</em></> : <em data-evidence="Unknown">Unknown</em>}</span>{facts.model && <span>Model: {facts.model}{facts.modelStatus && <> <em data-evidence={facts.modelStatus}>{facts.modelStatus}</em></>}</span>}</p>;
}
function External({ href, children }: { href: string; children: React.ReactNode }) { return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>; }
const availability = (entry: Entry) => entry.geometryConfidence === 'generic' ? 'Generic context' : entry.inventoryId === 'C02' ? '3D reference available here' : packageOf(entry) ? '3D model available here' : 'Existing interactive model';
function ExistingViewer({ entry }: { entry: Entry }) {
  const image = CARDS.find(card => card.entry.inventoryId === entry.inventoryId)?.image;
  return <div className="lab-copy" data-web2-scroll tabIndex={0}>
    {image && <figure className="lab-preview"><img src={image.src} alt={`Render of the ${entry.name}`} style={{ objectPosition: image.pos }} width={720} height={411} /></figure>}
    <p>{entry.role}</p>
    {entry.notes ? <p>{entry.notes}</p> : null}
    <p>{entry.geometryConfidence === 'generic' ? 'This is a generic context model. Exact hardware identity and dimensions are not established.' : 'Inspect this model in its existing viewer while its shared library adapter is migrated.'}</p>
    <a className="lab-open" href={entry.viewUrl} target="_blank" rel="noopener noreferrer">Open model viewer<span>Opens in a new tab</span></a>
  </div>;
}
function Library({ selected, choose }: { selected: Entry; choose: (entry: Entry) => void }) {
  const [query, setQuery] = useState(''), [group, setGroup] = useState('All equipment');
  const list = useRef<HTMLDivElement>(null);
  const rows = ENTRIES.filter(entry => (group === 'All equipment' || group === entry.collection) && `${entry.name} ${entry.role} ${entry.inventoryId}`.toLowerCase().includes(query.trim().toLowerCase()));
  useLayoutEffect(() => {
    const root = list.current;
    const card = root?.querySelector<HTMLElement>('.lab-card[aria-pressed=true]');
    if (!root || !card || root.clientHeight < 40) return;
    const listBox = root.getBoundingClientRect();
    const cardBox = card.getBoundingClientRect();
    if (cardBox.height < 8) return;
    if (cardBox.top < listBox.top) root.scrollTop -= listBox.top - cardBox.top;
    else if (cardBox.bottom > listBox.bottom) root.scrollTop += cardBox.bottom - listBox.bottom;
  }, [selected.inventoryId, query, group]);
  return <section className="lab-library"><div className="lab-filter"><label>Find equipment<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Name, manufacturer or assembly" /></label><label>Collection<select value={group} onChange={event => setGroup(event.target.value)}>{['All equipment', ...new Set(ENTRIES.map(entry => entry.collection))].map(name => <option key={name}>{name}</option>)}</select></label><p role="status">{rows.length} of {ENTRIES.length} entries</p></div><div className="lab-list" ref={list} data-web2-scroll tabIndex={0} aria-label="Equipment results"><EquipmentClassGuide />{rows.length ? rows.map(entry => <button className="lab-card" key={entry.inventoryId} aria-pressed={entry.inventoryId === selected.inventoryId} onClick={() => choose(entry)}><small>{entry.collection} · {entry.inventoryId}</small><strong>{entry.name}</strong><span>{availability(entry)}</span></button>) : <p>No matching equipment. Try a shorter name or another collection.</p>}</div></section>;
}
/* The item list of one package, grouped by assembly when the package names its groups. */
function Options({ pack }: { pack: ModelPackage }) {
  if (!pack.groups) return <>{pack.controls.map(control => <option key={control.id} value={control.id}>{control.label}</option>)}</>;
  return <>{Object.entries(pack.groups).map(([assembly, label]) => <optgroup key={assembly} label={label}>{pack.controls.filter(control => control.assembly === assembly).map(control => <option key={control.id} value={control.id}>{control.label}</option>)}</optgroup>)}</>;
}
export function useEquipmentLabPack(host: PackHost): Pack {
  const [selection, setSelection] = useState(initialSelection), [status, setStatus] = useState('Choose equipment to inspect. Model selection does not operate hardware.');
  const [problem, setProblem] = useState(false);
  const [views, setViews] = useState(DEFAULT_VIEWS);
  const { entry, component } = selection;
  const pack = packageOf(entry), selectedControl = pack ? pack.controls.find(control => control.id === component) || pack.controls[0] : undefined;
  const notify = (text: string, error = false) => { setStatus(text); setProblem(error); host.notify(text, error); };
  /* `wanted` is a state someone asked for by name. Without it the chosen item decides: one that is hidden while the
     equipment is closed opens the state that shows it, any other item leaves the model as it stands, and a change of
     equipment starts at rest. */
  function choose(selectedEntry: Entry, control?: string, wanted?: string) {
    /* A new row of a shared package opens on its own main part. A part picked from the list follows that part's row. */
    let next = selectedEntry;
    const requested = control !== undefined ? control : next === entry ? component : '';
    let target = packageOf(next);
    if (target && requested) {
      const ownerId = target.controls.find(item => item.id === requested)?.entry;
      if (ownerId && ownerId !== next.inventoryId) {
        const owner = ENTRIES.find(row => row.inventoryId === ownerId);
        if (owner && packageOf(owner)?.id === target.id) { next = owner; target = packageOf(owner); }
      }
    }
    const id = target ? requested && target.ids.includes(requested) ? requested : target.first : '';
    const known = (name?: string) => Boolean(name && target?.states?.some(item => item.id === name));
    const home = target?.controls.find(item => item.id === id)?.state;
    const state = !target?.states ? '' : known(wanted) ? wanted! : known(home) ? home! : next === entry ? selection.state : restState(target);
    setSelection({ entry: next, component: id, state, issue: '' });
    const url = new URL(location.href); url.searchParams.set('equipment', next.inventoryId); if (target) url.searchParams.set('component', id); else url.searchParams.delete('component');
    if (state && state !== restState(target)) url.searchParams.set('state', state); else url.searchParams.delete('state');
    history.replaceState(history.state, '', url);
    const moved = state !== (next === entry ? selection.state : restState(target)) ? ` Showing ${target!.states!.find(item => item.id === state)!.label.toLowerCase()}.` : '';
    notify(`${next.name} selected. ${next.geometryConfidence === 'generic' ? 'Generic context model.' : 'Illustrative geometry; physical accuracy remains separately evidenced.'}${moved}`);
  }
  const shown = pack?.states?.find(item => item.id === selection.state);
  function Inspector() {
    return <section className={pack && selectedControl ? 'lab-inspector has-viewer' : 'lab-inspector'} data-web2-scroll><div className="lab-heading"><small>{entry.collection} · {entry.inventoryId}</small><h2>{entry.name}</h2><Facts entry={entry} />{selection.issue && <p role="alert">{selection.issue}</p>}</div>{pack && selectedControl ? <><Suspense fallback={<p className="lab-wait" role="status">Preparing 3D viewer…</p>}><Viewer key={pack.id} pack={pack} base={packageBase(entry)} manifest={packageManifest(entry)} name={entry.name} selected={component} onSelect={id => choose(entry, id)} state={selection.state} onState={id => choose(entry, component, id)} /></Suspense><div className="lab-control"><label>{pack.noun === 'part' ? 'Part' : 'Control'}<select value={component} onChange={event => choose(entry, event.target.value)}><Options pack={pack} /></select></label><p>{selectedControl.purpose}</p>{shown && <p className="lab-state-note"><strong>{shown.label}.</strong> {shown.note}</p>}{selectedControl.basis && <p className="lab-basis">Placement {selectedControl.position}. {selectedControl.basis}</p>}</div></> : <ExistingViewer entry={entry} />}</section>;
  }
  function Practice() {
    return <section className="lab-copy" data-web2-scroll tabIndex={0}><small>{entry.inventoryId} · LOCAL PRACTICE</small><h2>{entry.name}</h2>{entry.inventoryId === 'C02' && selectedControl ? <><p>Use the full camera rig for the existing balance walkthrough. Its Panasonic body is generic, and the balance behavior is illustrative.</p><h3>{selectedControl.label}</h3><p>{selectedControl.action}</p><External href={entry.viewUrl.replace(/#.*$/, '#' + component)}>Open camera rig practice</External><p>No payload weight, center of gravity or counterbalance number is prescribed for an unknown camera build.</p></> : pack && selectedControl && pack.procedures?.length ? <><p>{entry.role}</p><p className="lab-caution">These steps summarise the maker's operating instructions so that you can find each part. Work from the instructions themselves. Showing a step moves the model only and sends no hardware commands.</p>{pack.procedures.map(procedure => { const source = pack.procedureSources?.[procedure.source], walkthrough = pack.walkthroughs?.[procedure.id]; return <section className="lab-procedure" key={procedure.id} aria-labelledby={`lab-procedure-${procedure.id}`}><h3 id={`lab-procedure-${procedure.id}`}>{procedure.label}</h3>{source && <p><External href={source.url}>{source.label}</External>, {procedure.pages}.</p>}{walkthrough && <figure className="lab-walkthrough"><video controls preload="none" playsInline poster={walkthrough.poster} aria-label={`${procedure.label}: walkthrough video`}><source src={walkthrough.src} type="video/mp4" /><a href={walkthrough.src} download>Download the walkthrough video</a></video><figcaption>A silent {walkthrough.length} walkthrough of the steps below, shown on this approximate model. <a href={walkthrough.src} download>Download the video</a></figcaption></figure>}<h4>Before you start</h4><ul>{procedure.before.map(line => <li key={line}>{line}</li>)}</ul><h4>Steps</h4><ol className="lab-steps">{procedure.steps.map((step, index) => { const current = component === step.part && selection.state === step.state; return <li key={index} aria-current={current ? 'step' : undefined}><p>{step.text}</p><button aria-pressed={current} onClick={() => { choose(entry, step.part, step.state); host.show('inspector'); }}>Show: {pack.controls.find(control => control.id === step.part)?.label}</button></li>; })}</ol><h4>Afterwards</h4><ul>{procedure.after.map(line => <li key={line}>{line}</li>)}</ul></section>; })}<h3>{selectedControl.label}</h3><p>{selectedControl.action}</p></> : pack && selectedControl ? <><p>{entry.role}</p><p>This model has no practice mode. It is for inspection, and opening or selecting it sends no hardware commands.</p><h3>{selectedControl.label}</h3><p>{selectedControl.action}</p></> : <><p>{entry.role}</p><p>Supported practice remains with the equipment's existing viewer. Opening or selecting equipment sends no hardware commands.</p><External href={entry.viewUrl}>Open existing model</External></>}</section>;
  }
  function Reference() {
    const base = packageBase(entry), reference = pack?.reference;
    return <section className="lab-copy" data-web2-scroll tabIndex={0}><small>{entry.collection} · {entry.inventoryId}</small><h2>{entry.name}</h2><dl><dt>Model scope</dt><dd>{entry.geometryConfidence === 'generic' ? 'Generic context, exact model unknown' : 'Approximate inspection geometry'}</dd><dt>Source</dt><dd>{entry.source.repository}</dd><dt>Source revision</dt><dd><code>{entry.source.revision.slice(0,12)}</code></dd></dl>{entry.inventoryId === 'C02' ? <><p>The original Ion reference package passed 58 checks with 2 not applicable. Its physical dimensions, fit and real counterbalance remain unverified.</p><ul><li><a href={PACKAGE + 'cartoni.maxima30.inspection.glb'} download>Download Cartoni GLB</a></li><li><a href={PACKAGE + 'cartoni.maxima30.definition.json'} download>Download control definition</a></li><li><a href={PACKAGE + 'checklist.html'} target="_blank" rel="noopener noreferrer">Read reference checklist</a></li><li><External href="https://www.cartoni.com/wp-content/uploads/ProductDocuments/FluidHeads/Cartoni_FluidHeads_HM3100_Maxima30_UserManual.pdf">Cartoni Maxima 30 manual</External></li></ul><p>All {HEAD_IDS.length} existing head control IDs are preserved.</p></> : pack && reference ? <><p>{reference.scope}</p><ul>{reference.files.map(file => <li key={file.name}><a href={base + file.name} download>{file.label}</a></li>)}<li><a href={base + 'README.md'} target="_blank" rel="noopener noreferrer">Read package notes</a></li>{Object.entries(pack.walkthroughs || {}).map(([id, walkthrough]) => <li key={id}><a href={walkthrough.src} download>Download walkthrough video: {pack.procedures?.find(procedure => procedure.id === id)?.label}</a></li>)}{reference.sources.map(source => <li key={source.url}><External href={source.url}>{source.label}</External></li>)}</ul><h3>Not established</h3><ul>{reference.unknowns.map(line => <li key={line}>{line}</li>)}</ul><p>All {pack.ids.length} {pack.noun} IDs are stable.</p>{pack.states && <p>The model has {pack.states.length} states. A state moves drawn parts to show service access; it operates nothing.</p>}</> : <><p>The model is registered in the shared library. Its native adapter and individual qualification remain part of the migration.</p><External href={entry.viewUrl}>Open model and its sources</External></>}<p>The library holds {ENTRIES.length} equipment and accessory entries. Several share one procedural assembly.</p></section>;
  }
  return {
    id: 'equipment-lab', label: 'Equipment Lab', title: entry.name, summary: `${ENTRIES.length} entries · shared equipment reference`, dirty: false, blocked: false,
    save: () => notify('Equipment reference is read only. Selection is included in the page link.'), exportDoc: () => download('equipment-lab-catalog.json', JSON.stringify(CATALOG,null,2)),
    status, problem, notify, recovery: { offer: null, restore: () => {}, discard: () => {}, errors: [] },
    render: type => ({ body: <div className="equipment-lab-native">{type === 'library' ? <Library selected={entry} choose={next => { choose(next); host.show('inspector'); }} /> : type === 'inspector' ? Inspector() : type === 'practice' ? Practice() : Reference()}</div> }),
    quick: LIBRARY.map(panel => ({ type: panel.type, label: ({library:'Library',inspector:'Inspect',practice:'Practice',reference:'Reference'} as Record<string,string>)[panel.type] })), library: LIBRARY, views, storeViews: next => { setViews(next); notify('Arrangement retained for this visit. Use the AV workspace to save it across visits.'); },
  };
}
export const equipmentLabPack: PackDef = { id: 'equipment-lab', label: 'Equipment Lab', consoleId: 'equipment-lab', library: LIBRARY, defaultViews: DEFAULT_VIEWS, use: useEquipmentLabPack };
