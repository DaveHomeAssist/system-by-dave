import catalog from '../../../equipment-lab/data/catalog.json';
import definition from '../../../equipment-lab/data/models/cartoni.maxima30.reference/cartoni.maxima30.definition.json';
// Named imports keep the projector's long surface and material lists out of the bundle.
import { native as projector, componentMap as projectorMap, dimensions as projectorDims, evidence as projectorEvidence } from '../../../equipment-lab/data/models/barco.udm4k22.inspection/barco.udm4k22.definition.json';
import { files as projectorFiles } from '../../../equipment-lab/data/models/barco.udm4k22.inspection/barco.udm4k22.manifest.json';
import { native as lampProjector, componentMap as lampProjectorMap, dimensions as lampProjectorDims, evidence as lampProjectorEvidence, rig as lampProjectorRig } from '../../../equipment-lab/data/models/panasonic.ptdw830.inspection/panasonic.ptdw830.definition.json';
import { files as lampProjectorFiles } from '../../../equipment-lab/data/models/panasonic.ptdw830.inspection/panasonic.ptdw830.manifest.json';
import { native as laserProjector, componentMap as laserProjectorMap, dimensions as laserProjectorDims, evidence as laserProjectorEvidence } from '../../../equipment-lab/data/models/panasonic.ptrz970.inspection/panasonic.ptrz970.definition.json';
import { files as laserProjectorFiles } from '../../../equipment-lab/data/models/panasonic.ptrz970.inspection/panasonic.ptrz970.manifest.json';
import { native as xa66, componentMap as xa66Map, dimensions as xa66Dims } from '../../../equipment-lab/data/models/fujinon.xa66.inspection/fujinon.xa66.definition.json';
import { native as cameraBody, componentMap as cameraBodyMap, dimensions as cameraBodyDims } from '../../../equipment-lab/data/models/generic.camerabody.inspection/generic.camerabody.definition.json';
import { native as studioFinder, componentMap as studioFinderMap, dimensions as studioFinderDims } from '../../../equipment-lab/data/models/generic.studiofinder.inspection/generic.studiofinder.definition.json';
import { native as lensCradle, componentMap as lensCradleMap, dimensions as lensCradleDims } from '../../../equipment-lab/data/models/generic.lenscradle.inspection/generic.lenscradle.definition.json';
import { native as tripod, componentMap as tripodMap, dimensions as tripodDims } from '../../../equipment-lab/data/models/generic.tripod.inspection/generic.tripod.definition.json';
import { native as panBars, componentMap as panBarsMap, dimensions as panBarsDims } from '../../../equipment-lab/data/models/cartoni.panbars.inspection/cartoni.panbars.definition.json';
import { native as ion, componentMap as ionMap, dimensions as ionDims } from '../../../equipment-lab/data/models/etc.ion.inspection/etc.ion.definition.json';
import { native as wing, componentMap as wingMap, dimensions as wingDims } from '../../../equipment-lab/data/models/etc.fadewing2x20.inspection/etc.fadewing2x20.definition.json';
import { native as smartFade, componentMap as smartFadeMap, dimensions as smartFadeDims } from '../../../equipment-lab/data/models/etc.smartfade1248.inspection/etc.smartfade1248.definition.json';
import { native as atem, componentMap as atemMap, dimensions as atemDims } from '../../../equipment-lab/data/models/blackmagic.atemtvshd8iso.inspection/blackmagic.atemtvshd8iso.definition.json';
import { native as ccu, componentMap as ccuMap, dimensions as ccuDims } from '../../../equipment-lab/data/models/blackmagic.atemcameracontrolpanel.inspection/blackmagic.atemcameracontrolpanel.definition.json';
import { native as p240, componentMap as p240Map, dimensions as p240Dims } from '../../../equipment-lab/data/models/birddog.p240.inspection/birddog.p240.definition.json';
import { native as superJoy, componentMap as superJoyMap, dimensions as superJoyDims } from '../../../equipment-lab/data/models/ptzoptics.superjoyg1.inspection/ptzoptics.superjoyg1.definition.json';
import { native as rig, componentMap as rigMap, dimensions as rigDims } from '../../../equipment-lab/data/models/fmp.camerarig.inspection/fmp.camerarig.definition.json';
import type { PanelDef, View } from '../../shared/av-console/layout';
export const CATALOG = catalog;
export const ENTRIES = catalog.entries;
export type Entry = typeof ENTRIES[number];
export const CONTROLS = definition.native.components;
export const HEAD_IDS = Object.keys(definition.componentMap);

/* `state` names the model state that shows an item which is hidden while the equipment is closed. */
export interface Control { id: string; label: string; purpose: string; action?: string | null; assembly?: string; position?: string; basis?: string; state?: string; entry?: string }
export interface ViewPreset { id: string; label: string; direction: number[]; up?: number[] }
/* A service joint: a hinge turns its nodes about `axis` through `pivot` by degrees; a slide moves them along `axis` by millimetres. */
export interface Joint { kind: string; label: string; axis: number[]; pivot?: number[]; units: string; range: number[]; rest: number }
/* A named set of joint values, with the view that shows it. The first state is the one the package is exported in. */
export interface ModelState { id: string; label: string; note: string; view: string; joints: Record<string, number> }
export interface Step { text: string; part: string; state: string }
export interface Procedure { id: string; label: string; source: string; pages: string; summary: string; before: string[]; steps: Step[]; after: string[] }
/* A silent video of one procedure's steps on this model, with its poster frame and its length as the caption reads it. */
export interface Walkthrough { src: string; poster: string; length: string }
/* A native model package: what the inspector needs beside the catalog row. The control list is
   bundled so it stays available when WebGL or the package itself cannot load. */
export interface ModelPackage {
  id: string;
  /* Short name for status text, and the word for one selectable item. */
  label: string;
  noun: 'control' | 'part';
  ids: string[];
  controls: Control[];
  /* The item a bare link opens on, and how the unknown-link notice names it. */
  first: string;
  firstName: string;
  views: ViewPreset[];
  /* Orbit limits in metres. */
  distance: [number, number];
  /* The view a bare link opens on, when it is not the first. */
  firstView?: string;
  /* Service joints, the states that set them, and the maker's procedures that walk through them. A package without them never moves. */
  joints?: Record<string, Joint>;
  states?: ModelState[];
  procedures?: Procedure[];
  procedureSources?: Record<string, { label: string; url: string }>;
  /* Walkthrough videos by procedure ID. They are host media in /equipment-lab/media/, not part of the shared package. */
  walkthroughs?: Record<string, Walkthrough>;
  /* Assembly labels, when the list is long enough to group. */
  groups?: Record<string, string>;
  /* Reference panel content for packages without their own copy. */
  reference?: { scope: string; files: { label: string; name: string }[]; sources: { label: string; url: string }[]; unknowns: string[] };
}
type PackageViews = Record<string, { label: string; direction: number[]; up?: number[] }>;
const PROJECTOR_VIEWS: Record<string, string> = { overview: 'Overview', front: 'Front', io: 'Connectors', rear: 'Rear', left: 'Left', top: 'Top' };
const PANASONIC_VIEWS: Record<string, string> = { ...PROJECTOR_VIEWS, io: 'Right side', bottom: 'Bottom', lampBay: 'Lamp bay' };
const presets = (views: PackageViews, labels: Record<string, string>): ViewPreset[] => Object.entries(views).map(([id, view]) => ({ id, label: labels[id] || view.label, direction: view.direction, up: view.up }));
/* R01–R13 share one rig. Diagonal of the package bounds is 2.144 m; orbit limits are 0.35× and 6× that diagonal, matching the other packages. */
const RIG_PARTS: Control[] = rig.components.map(part => ({ id: part.id, label: part.title, purpose: part.purpose, action: part.use, assembly: part.entry, entry: part.entry }));
const RIG: Omit<ModelPackage, 'first' | 'firstName'> = {
  id: 'R01-R13', label: 'Camera rig', noun: 'part', ids: Object.keys(rigMap), controls: RIG_PARTS, distance: [.75, 12.9],
  views: presets(rig.views as PackageViews, {}),
  groups: Object.fromEntries(Object.entries(rig.entries).map(([id, item]) => [id, item.name])),
};
const rigPackage = (first: string, firstName: string): ModelPackage => ({ ...RIG, first, firstName });
const downloads = (name: string, files: { model: { name: string }; definition: { name: string } }) => [{ label: `Download ${name} GLB`, name: files.model.name }, { label: 'Download part definition', name: files.definition.name }];
const PACKAGES: Record<string, ModelPackage> = {
  C02: {
    id: 'C02', label: 'Cartoni', noun: 'control', ids: HEAD_IDS, controls: CONTROLS, first: 'head.tiltDrag', firstName: 'tilt drag', distance: [.18, 3],
    views: [{ id: 'overview', label: 'Overview', direction: [.85, .65, 1] }, { id: 'front', label: 'Front', direction: [0, .35, 1] }, { id: 'rear', label: 'Rear', direction: [0, .35, -1] }, { id: 'side', label: 'Side', direction: [1, .3, 0] }],
  },
  /* Opens on a small part: selecting the whole body would tint the entire projector with the highlight. */
  P01: {
    id: 'P01', label: 'Barco', noun: 'part', ids: Object.keys(projectorMap), controls: projector.components, first: 'io.keypad', firstName: 'the local keypad', distance: [.5, 6],
    views: presets(projector.views as PackageViews, PROJECTOR_VIEWS),
    groups: { body: 'Body', io: 'Input and communication', lens: 'Lens' },
    reference: {
      scope: 'This package is not qualified. Barco publishes the body size, the mass and the face that carries each part. Sizes and positions within each face, the keypad, the connector order, the feet and the lens are approximate or assumed.',
      files: [{ label: 'Download Barco GLB', name: projectorFiles.model.name }, { label: 'Download part definition', name: projectorFiles.definition.name }],
      sources: Object.values(projector.sources),
      unknowns: projectorEvidence.unknowns,
    },
  },
  /* Opens on the lamp unit cover, seen from the rear: lamp and filter access is what this entry is for. */
  P02: {
    id: 'P02', label: 'PT-DW830', noun: 'part', ids: Object.keys(lampProjectorMap), controls: lampProjector.components, first: 'lamp.cover', firstName: 'the lamp unit cover', firstView: 'rear', distance: [.4, 6],
    views: presets(lampProjector.views as PackageViews, PANASONIC_VIEWS),
    groups: lampProjector.assemblies,
    joints: lampProjectorRig.joints as Record<string, Joint>,
    states: Object.entries(lampProjector.states as Record<string, Omit<ModelState, 'id'>>).map(([id, state]) => ({ id, ...state })),
    procedures: lampProjector.procedures,
    procedureSources: lampProjector.sources,
    walkthroughs: { lampUnit: { src: '/equipment-lab/media/pt-dw830-lamp-replacement.mp4', poster: '/equipment-lab/media/pt-dw830-lamp-replacement.jpg', length: '1 minute 23 second' } },
    reference: {
      scope: 'This package is not qualified. Panasonic prints the cabinet size, the mass, the foot spacing and the lens centre height, and names every part drawn here. The front and the terminal side are placed from its CAD outline for the sibling PT-RZ970 series; the rear, the left side and the bottom are scaled from illustrations. Inside the lamp bay, which part is where and which way it moves are Panasonic\'s; sizes, depths, the 100 degree opening of the cover and each travel are approximate or assumed.',
      files: downloads('PT-DW830', lampProjectorFiles),
      sources: Object.values(lampProjector.sources),
      unknowns: lampProjectorEvidence.unknowns,
    },
  },
  P03: {
    id: 'P03', label: 'PT-RZ970', noun: 'part', ids: Object.keys(laserProjectorMap), controls: laserProjector.components, first: 'panel.plate', firstName: 'the control panel', distance: [.4, 6],
    views: presets(laserProjector.views as PackageViews, PANASONIC_VIEWS),
    groups: laserProjector.assemblies,
    reference: {
      scope: 'This package is not qualified. Panasonic prints the cabinet size, the mass, the foot spacing and the lens centre, and names every part drawn here. The position of each part is measured from its six-view CAD outline for the series at about one millimetre per reading. Surface shape, finish, connector bodies and the lens are stand-ins.',
      files: downloads('PT-RZ970', laserProjectorFiles),
      sources: Object.values(laserProjector.sources),
      unknowns: laserProjectorEvidence.unknowns,
    },
  },
  /* The box lens has its own parts. The other five rig entries are one part each, so selecting that part tints the whole model. */
  C01: {
    id: 'C01', label: 'XA66', noun: 'part', ids: Object.keys(xa66Map), controls: xa66.components, first: 'lens.housing', firstName: 'the DigiPower 66 box lens', distance: [.29, 5],
    views: presets(xa66.views as PackageViews, {}),
  },
  C03: {
    id: 'C03', label: 'Camera body', noun: 'part', ids: Object.keys(cameraBodyMap), controls: cameraBody.components, first: 'camera.body', firstName: 'the generic camera body', distance: [.2, 3.4],
    views: presets(cameraBody.views as PackageViews, {}),
  },
  C04: {
    id: 'C04', label: 'Viewfinder', noun: 'part', ids: Object.keys(studioFinderMap), controls: studioFinder.components, first: 'camera.finder', firstName: 'the studio viewfinder', distance: [.16, 2.7],
    views: presets(studioFinder.views as PackageViews, {}),
  },
  C05: {
    id: 'C05', label: 'Lens cradle', noun: 'part', ids: Object.keys(lensCradleMap), controls: lensCradle.components, first: 'support.cradle', firstName: 'the lens support cradle', distance: [.28, 4.8],
    views: presets(lensCradle.views as PackageViews, {}),
  },
  C06: {
    id: 'C06', label: 'Tripod', noun: 'part', ids: Object.keys(tripodMap), controls: tripod.components, first: 'support.tripod', firstName: 'the tripod', distance: [.6, 10.3],
    views: presets(tripod.views as PackageViews, {}),
  },
  C07: {
    id: 'C07', label: 'Pan bars', noun: 'part', ids: Object.keys(panBarsMap), controls: panBars.components, first: 'head.panBars', firstName: 'the pan bars', distance: [.25, 4.2],
    views: presets(panBars.views as PackageViews, {}),
  },
  I01: {
    id: 'I01', label: 'Ion', noun: 'control', ids: Object.keys(ionMap), controls: ion.components, first: 'ion-master-go', firstName: 'Master playback Go', distance: [.2, 4.1],
    views: presets(ion.views as PackageViews, {}),
  },
  I02: {
    id: 'I02', label: '2x20 wing', noun: 'control', ids: Object.keys(wingMap), controls: wing.components, first: 'wing-upper-01-fader', firstName: 'upper row fader 1', distance: [.19, 3.7],
    views: presets(wing.views as PackageViews, {}),
  },
  I03: {
    id: 'I03', label: 'SmartFade', noun: 'control', ids: Object.keys(smartFadeMap), controls: smartFade.components, first: 'sf1248.fader.01', firstName: 'fader 1', distance: [.16, 3.1],
    views: presets(smartFade.views as PackageViews, {}),
  },
  /* Panels open on a control. The P240 is a camera, so its list says part and selecting the chassis tints that part. */
  F01: {
    id: 'F01', label: 'ATEM', noun: 'control', ids: Object.keys(atemMap), controls: atem.components, first: 'atem.transition.cut', firstName: 'CUT', distance: [.24, 4.1],
    views: presets(atem.views as PackageViews, {}),
  },
  F02: {
    id: 'F02', label: 'CCU', noun: 'control', ids: Object.keys(ccuMap), controls: ccu.components, first: 'ccu4.chassis', firstName: 'the panel chassis', distance: [.21, 3.6],
    views: presets(ccu.views as PackageViews, {}),
  },
  F03: {
    id: 'F03', label: 'P240', noun: 'part', ids: Object.keys(p240Map), controls: p240.components, first: 'p240.chassis', firstName: 'the base and pan chassis', distance: [.12, 2],
    views: presets(p240.views as PackageViews, {}),
  },
  F04: {
    id: 'F04', label: 'SuperJoy', noun: 'control', ids: Object.keys(superJoyMap), controls: superJoy.components, first: 'superjoy.joystick', firstName: 'the joystick', distance: [.14, 2.5],
    views: presets(superJoy.views as PackageViews, {}),
  },
  /* One package. A bare link opens on that row's main part; the viewer lights every part of the row. */
  R01: rigPackage('body', 'the URSA Broadcast G2 body'),
  R02: rigPackage('lens-barrel', 'the Fujinon lens'),
  R03: rigPackage('viewfinder', 'the studio viewfinder'),
  R04: rigPackage('camera-fiber', 'the camera fiber converter'),
  R05: rigPackage('studio-body', 'the studio fiber converter'),
  R06: rigPackage('fluid-head', 'the pan-and-tilt head'),
  R07: rigPackage('tripod', 'the tripod'),
  R08: rigPackage('focus-module', 'the focus module'),
  R09: rigPackage('zoom-demand', 'the zoom demand'),
  R10: rigPackage('focus-demand', 'the twist-focus grip'),
  R11: rigPackage('pan-bars', 'the pan bars'),
  R12: rigPackage('mount', 'the camera plate'),
  R13: rigPackage('spreader', 'the spreader'),
};
/* The state a package rests in, and the one a link may ask for. */
export const restState = (pack?: ModelPackage) => pack?.states?.[0]?.id || '';
/* Where a native package is served from, read from the catalog row. */
const usesRigRuntime = (entry: Entry) => PACKAGES[entry.inventoryId]?.id === RIG.id;
export const packageBase = (entry: Entry) => usesRigRuntime(entry) ? '/equipment-lab/runtime/camera-rig/' : entry.representation.kind === 'glb' ? `/equipment-lab/data/${entry.representation.base}` : '';
export const packageManifest = (entry: Entry) => usesRigRuntime(entry) ? 'manifest.json' : entry.representation.manifest!;
export const packageOf = (entry: Entry): ModelPackage | undefined => entry.representation.kind === 'glb' ? PACKAGES[entry.inventoryId] : undefined;

export const LIBRARY: PanelDef[] = [
  { type: 'library', name: 'Equipment library', group: 'Utilities', description: `Search all ${ENTRIES.length} equipment and accessory entries.`, minW: 3, minH: 3, lit: true },
  { type: 'inspector', name: 'Model inspector', group: 'Utilities', description: 'Inspect geometry and select individual controls.', minW: 4, minH: 4 },
  { type: 'practice', name: 'Equipment practice', group: 'Utilities', description: 'Open the selected equipment practice and operating reference.', minW: 3, minH: 3 },
  { type: 'reference', name: 'Equipment reference', group: 'Utilities', description: 'Review model scope, provenance and downloadable packages.', minW: 3, minH: 3 },
];
export const DEFAULT_VIEWS: View[] = [
  { id: 'browse', name: 'Library', panels: [
    { id: 'library', type: 'library', x: 0, y: 0, w: 4, h: 8 },
    { id: 'inspector', type: 'inspector', x: 4, y: 0, w: 8, h: 8 },
  ] },
  { id: 'practice', name: 'Practice', panels: [{ id: 'practice', type: 'practice', x: 0, y: 0, w: 12, h: 8 }] },
  { id: 'reference', name: 'Reference', panels: [{ id: 'reference', type: 'reference', x: 0, y: 0, w: 12, h: 8 }] },
];
/* The size line under each inspector heading. Definitions record sizes in several shapes; this reads each one into the maker's
   published size and the size the model was built to, each with its evidence label. A published figure with no label is the
   maker's own specification: Confirmed, or Likely when the definition records a conflict between the maker's sheets. */
export type Evidence = 'Confirmed' | 'Likely' | 'Unknown';
export interface Facts { published: string | null; publishedStatus: Evidence; mass: string | null; model: string | null; modelStatus: Evidence | null }
const label = (value: unknown): Evidence => { const word = String(value ?? '').split(/[\s(]/)[0]; return word === 'Confirmed' || word === 'Likely' ? word : 'Unknown'; };
const mm = (values: number[]) => values.map(value => String(Math.round(value))).join(' × ') + ' mm';
type Published = Record<string, unknown> & { status?: string; massKg?: number };
function publishedSize(item: Published | null | undefined): string | null {
  if (!item) return null; const n = (key: string) => item[key] as number[] | undefined;
  if (n('widthHeightDepth_mm')) return mm(n('widthHeightDepth_mm')!) + ' W×H×D';
  if (n('heightWidthDepth_mm')) { const [h, w, d] = n('heightWidthDepth_mm')!; return mm([w, h, d]) + ' W×H×D'; }
  if (n('sizeHxWxL_mm')) { const [h, w, l] = n('sizeHxWxL_mm')!; return mm([w, h, l]) + ' W×H×L'; }
  if (n('widthHeightLength_mm')) return mm(n('widthHeightLength_mm')!) + ' W×H×L';
  if (n('widthHeight_mm')) return mm(n('widthHeight_mm')!) + ' W×H';
  if (n('diameterLength_mm')) { const [d, l] = n('diameterLength_mm')!; return `Ø ${Math.round(d)} × ${Math.round(l)} mm long`; }
  if (n('panBarDimensions_cm')) return 'Pan bar ' + mm(n('panBarDimensions_cm')!.map(value => value * 10));
  return null;
}
type Dims = { published?: Published | null; nominal?: { size: number[]; massKg?: number; conflict?: string | null } | null; status?: string; modelStatus?: string; modeled?: { size?: number[]; all?: { size: number[] } } };
function factsOf(dims: Dims): Facts {
  const nominal = dims.nominal, published = dims.published;
  const size = published ? publishedSize(published) : nominal ? mm(nominal.size.map(value => value * 1000)) + ' W×H×L' : null;
  const publishedStatus: Evidence = !size ? 'Unknown' : published ? label(published.status ?? dims.status) : nominal?.conflict ? 'Likely' : 'Confirmed';
  const kg = published?.massKg ?? (published?.panBarMassKg as number | undefined) ?? nominal?.massKg;
  const modelSize = dims.modeled?.size ?? dims.modeled?.all?.size;
  return { published: size, publishedStatus, mass: kg ? `${kg} kg` : null, model: modelSize ? mm(modelSize.map(value => value * 1000)) : null, modelStatus: dims.modelStatus ? label(dims.modelStatus) : !published && !nominal && dims.status ? label(dims.status) : null };
}
type RigDims = { perEntry: Record<string, { modeledSize_m: number[]; published: Published | null; status: string }> };
const rigFacts = (id: string): Facts | undefined => { const item = (rigDims as unknown as RigDims).perEntry[id]; if (!item) return; const size = publishedSize(item.published); return { published: size, publishedStatus: size ? label(item.published?.status) : 'Unknown', mass: item.published?.massKg ? `${item.published.massKg} kg` : null, model: mm(item.modeledSize_m.map(value => value * 1000)), modelStatus: label(item.status) }; };
const DIMS: Record<string, unknown> = { C01: xa66Dims, C02: definition.dimensions, C03: cameraBodyDims, C04: studioFinderDims, C05: lensCradleDims, C06: tripodDims, C07: panBarsDims, I01: ionDims, I02: wingDims, I03: smartFadeDims, F01: atemDims, F02: ccuDims, F03: p240Dims, F04: superJoyDims, P01: projectorDims, P02: lampProjectorDims, P03: laserProjectorDims };
export const factsFor = (entry: Entry): Facts | undefined => /^R\d\d$/.test(entry.inventoryId) ? rigFacts(entry.inventoryId) : DIMS[entry.inventoryId] ? factsOf(DIMS[entry.inventoryId] as Dims) : undefined;
export function initialSelection(search = location.search) {
  const query = new URLSearchParams(search);
  const id = query.get('equipment') || 'C02', found = ENTRIES.find(entry => entry.inventoryId === id);
  const entry = found || ENTRIES.find(entry => entry.inventoryId === 'C02')!, pack = packageOf(entry), asked = query.get('component') || '';
  const known = Boolean(pack && pack.ids.includes(asked));
  const issue = !found ? 'Unknown equipment link. Showing the Cartoni reference; choose equipment from the library.' : pack && query.has('component') && !known ? `Unknown ${pack.noun} link. Showing ${pack.firstName}; choose a ${pack.noun} from the list.` : '';
  const component = pack ? known ? asked : pack.first : '';
  /* A link may name a state. Otherwise the item it names decides: one that is hidden while closed opens the state that shows it. */
  const wanted = query.get('state') || '', shown = pack?.controls.find(control => control.id === component)?.state || '';
  const state = pack?.states?.some(item => item.id === wanted) ? wanted : known && pack?.states?.some(item => item.id === shown) ? shown : restState(pack);
  return { issue, entry, component, state };
}
