export const sources = {
  fuji: {label: 'Fujinon XA66 original leaflet · p. 2', url: 'https://optavideo.com/images/pdf/Fileofitems1C/XA66x9.3BESM_Leaflet_2006.08_03.pdf'},
  cartoni: {label: 'Cartoni Maxima 30 manual · pp. 5–9', url: 'https://www.cartoni.com/wp-content/uploads/ProductDocuments/FluidHeads/Cartoni_FluidHeads_HM3100_Maxima30_UserManual.pdf'},
  procedure: {label: 'Related XA77 operating manual · pp. 8–9', url: 'https://asset.fujifilm.com/global/files/2021-09/f152d99c8a566aebb115a42a36f14ba4/XA77x95BESM.pdf#page=20'},
  capacity: {label: 'Cartoni Maxima 30 product & capacity', url: 'https://www.cartoni.com/products/fluid-heads/fluid-heads-flat-base/hm3100-maxima-30/'},
};

export const definition = {
  schema: 'equipment.inspection.v1', revision: '1.2.0', equipment_id: 'fujinon66-cartoni30-rig',
  compatibility: 'ECP-1.0 revision 1.0', units: 'm', up: '+Y', forward: '-Z', origin: 'Head tilt axis',
  lens: {manufacturer: 'Fujinon', family: 'DigiPower 66 / XA66x9.3BESM', exact_unit_variant: 'unknown', nominal_hood_inclusive_length_m: .644},
  head: {manufacturer: 'Cartoni', model: 'Maxima 30', reference: 'HM3100'},
  camera: {manufacturer: 'Panasonic', model: 'unknown', geometry: 'generic'},
  geometry: 'Photo-informed shroud and head casting; manufacturer-referenced control layout. Dimensions remain approximate. Not CAD.',
  geometry_revision: '2026-10-23 Cartoni reference pilot',
  behavior: 'Local illustrative practice only. No optical, payload or hardware calibration.',
};

const component = (id, label, assembly, purpose, action, source, extra = {}) => ({id, label, assembly, purpose, action, source, geometry: 'approximate', ...extra});
export const components = [
  component('lens.housing', 'DigiPower 66 box lens', 'lens', 'Fujinon 66× field zoom, shown with the shroud, hood and two carry handles.', 'Select the rear controls to find the F.f adjustment. The pictured unit’s exact suffix is unconfirmed.', 'fuji', {view: 'lens'}),
  component('lens.front', 'Front hood & optical aperture', 'lens', 'The hood shields the front optical aperture. The model’s internal glass is illustrative.', 'Inspect from the front. Keep hands and objects clear of the optical surface.', 'fuji', {view: 'front'}),
  component('lens.handle', 'Carry handles', 'lens', 'Two handles are incorporated near the upper sides of the lens housing.', 'Use the crew’s handling procedure for the complete supported camera assembly.', 'fuji', {view: 'lens'}),
  component('lens.ff.adjust', 'F.f adjustment knob', 'lens', 'Sets flange focal distance so focus tracks through the zoom range.', 'Loosen the concentric F.f lock. Set sharpness at wide angle with this knob; use normal focus at telephoto. Repeat, then secure the lock.', 'fuji', {view: 'lensRear', practice: 'ff', note: 'Small rear-side control below the extender; not a large barrel ring.'}),
  component('lens.ff.lock', 'F.f locking knob', 'lens', 'The outer concentric knob secures the flange-focus adjustment.', 'Release before adjusting F.f, then secure it after repeating the zoom check. The teaching sequence uses the related XA77 operating manual.', 'fuji', {view: 'lensRear', practice: 'ffLock'}),
  component('lens.extender', 'Extender selector', 'lens', 'Selects the lens’s built-in extender.', 'Identify the selector before the show. Confirm the required 1× / 2× state with engineering.', 'fuji', {view: 'lensRear', practice: 'extender'}),
  component('lens.indicator', 'Zoom / iris / extender indicator', 'lens', 'Status markings sit on the rear-side control strip.', 'These model markings identify the panel; they do not report real zoom, iris or camera status.', 'fuji', {view: 'lensRear'}),
  component('lens.mount', 'Camera bayonet interface', 'lens', 'The rear mount interfaces with the camera and supported lens assembly.', 'Mounting and support should be checked by the camera crew. The camera model and mount implementation remain generic here.', 'fuji', {view: 'lensRear'}),
  component('head.plate', 'Sliding camera plate', 'head', 'Moves the complete payload fore and aft over the head’s tilt axis.', 'Support the rig, release the captured slide and adjust near level. Nose heavy: move rearward. Tail heavy: move forward. Secure the plate before tilting.', 'cartoni', {number: '8', view: 'head', practice: 'plate'}),
  component('head.slideLock', 'Slide lock lever', 'head', 'Secures the camera plate. The removal position also requires the safety button.', 'Cartoni positions: 0 locked, 1 captured sliding, 2 removal. Use captured sliding for balance and return to 0 afterwards.', 'cartoni', {number: '14', view: 'headSide'}),
  component('head.tiltDrag', 'Tilt drag selector', 'head', 'Sets resistance during up/down camera movement.', 'This is the left control you circled. Reduce drag for balancing; add the operating feel after the rig holds its angle.', 'cartoni', {number: '4', view: 'headFront', practice: 'tiltDrag', note: 'Drag controls motion resistance; counterbalance supports the load.'}),
  component('head.panLock', 'Pan lock lever', 'head', 'Locks left/right rotation of the head.', 'This is the right control you circled. Keep pan locked while mounting and balancing, then release it for operation.', 'cartoni', {number: '11', view: 'headFrontRight', practice: 'panLock'}),
  component('head.panDrag', 'Pan drag selector', 'head', 'Sets resistance during horizontal camera movement.', 'Release the pan lock, then set a comfortable drag for the focal length and shot.', 'cartoni', {number: '12', view: 'headSide', practice: 'panDrag'}),
  component('head.tiltLock', 'Tilt lock lever', 'head', 'Secures tilt movement.', 'Support the camera before releasing it. A locked head cannot reveal whether the rig is balanced.', 'cartoni', {number: '13', view: 'headSide', practice: 'tiltLock'}),
  component('head.horizontalLock', 'Horizontal lock', 'head', 'The on/off buttons hold the head at its horizontal mounting position.', 'Engage at level for setup. Hold the pan bar firmly before disengaging the horizontal lock.', 'cartoni', {number: '15 / 19', view: 'headSide', practice: 'horizontalLock'}),
  component('head.counterbalance', 'Counterbalance selector', 'head', 'Adjusts the spring torque opposing the weight of the tilted payload.', 'After fore/aft balance, increase counterbalance until the rig holds both upward and downward angles. Too little falls farther; too much returns toward level.', 'cartoni', {number: '20', view: 'headRear', practice: 'counterbalance', note: 'Rear of the head, above the PAN / BALANCE / TILT readouts.'}),
  component('head.display', 'Pan / balance / tilt readouts', 'head', 'Displays head settings with an illumination button.', 'Use as a repeatable reference after balance is established. No real setting number is prescribed for this unknown payload.', 'cartoni', {number: '17 / 18', view: 'headRear'}),
  component('head.bubble', 'Bubble level', 'head', 'Shows whether the head base is level.', 'Level the support before balancing and check it again after repositioning.', 'cartoni', {number: '16', view: 'headSide'}),
  component('head.panBars', 'Pan bars & rosettes', 'head', 'Provide operating leverage and positions for lens demands.', 'Set their angle and length before balance. The demand units shown are generic visual context.', 'cartoni', {number: '1–3 / 9', view: 'rig'}),
  component('camera.body', 'Generic Panasonic body', 'camera', 'A generic Panasonic broadcast camera body gives the lens and head context.', 'The exact camera is intentionally unspecified. No switch map, menu procedure or connector assignment is inferred.', null, {view: 'body', note: 'Generic placeholder requested by Dave.'}),
  component('camera.finder', 'Generic studio viewfinder', 'camera', 'A studio-style monitor is included in the payload silhouette.', 'Install the actual finder and accessories before balancing. Dimensions and mass are unmeasured.', null, {view: 'body'}),
  component('support.cradle', 'Generic lens support cradle', 'support', 'Represents the mechanical support beneath the camera and heavy box lens.', 'Have engineering confirm the actual support, fasteners, payload and center-of-gravity height.', null, {view: 'rig'}),
  component('support.tripod', 'Generic heavy tripod', 'support', 'Provides context for the head and its flat base.', 'Confirm the real support and platform are stable. This illustration does not certify load capacity.', null, {view: 'rig'}),
];
export const byId = Object.fromEntries(components.map(c => [c.id, c]));

export const backFocusSteps = [
  {title: 'Prepare with engineering', id: 'lens.housing', text: 'Use a well-lit high-contrast target, iris open or nearly open, and macro off. The related XA77 procedure specifies about 7.5 m from the front glass; confirm the actual XA66 procedure and setup on site.'},
  {title: 'Focus at telephoto', id: 'lens.housing', text: 'Zoom fully in and make the target sharp with the normal focus demand. Keep the camera and target positions fixed.'},
  {title: 'Release the F.f lock', id: 'lens.ff.lock', text: 'Find the small concentric control low on the rear-side strip. Release the outer lock before touching the inner adjuster.'},
  {title: 'Adjust at wide angle', id: 'lens.ff.adjust', text: 'Zoom fully out. Make the same target sharp with the F.f adjuster. Leave the normal focus setting alone during this wide-angle adjustment.'},
  {title: 'Repeat, then secure', id: 'lens.ff.lock', text: 'Repeat telephoto normal-focus and wide-angle F.f adjustment until both remain sharp, then secure the F.f lock and check through the zoom range.'},
];
