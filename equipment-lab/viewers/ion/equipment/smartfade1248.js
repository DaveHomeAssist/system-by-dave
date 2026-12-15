// Original procedural equipment definition. Coordinates are millimeters, not Ion units.
export const SMARTFADE_ID='etc-smartfade-1248';
const manual='https://www.etcconnect.com/WorkArea/DownloadAsset.aspx?id=10737461050';
const front='https://support.etcconnect.com/ETC/Consoles/SmartFade/Smartfade_Manual/Frontpanel_Functionality_in_SmartFade';
const general='https://support.etcconnect.com/ETC/Consoles/SmartFade/Smartfade_Manual/General_Functions_in_SmartFade';
export const definition={schema:'avbydave.equipment.v1',revision:'0.1',equipmentId:SMARTFADE_ID,manufacturer:'ETC',model:'SmartFade 1248',compatibility:'ECP-1.0',
 units:'mm',sceneUnits:'m',scale:0.001,axes:{up:'+Y',operator:'+Z',right:'+X'},origin:'center of nominal top outline',
 nominalDimensions:{width:447,depth:261,height:61,source:'S1',status:'manufacturerNominal'},
 envelopeConvention:'Prototype overall visible height is 61 mm including raised controls; whether ETC includes feet and controls is unresolved. Side profile and face angle are approximate.',
 practice:{enabled:false,reason:'Inspection and physical movement only; matching, bumps, masters and store/recall semantics require a separate validated increment.'},
 sources:{S1:'https://www.etcconnect.com/WorkArea/DownloadAsset.aspx?id=10737460134',S2:front,S3:manual,S4:'https://www.etcconnect.com/WorkArea/DownloadAsset.aspx?id=10737462815',S8:general,P1:'User supplied Photo 1, Photo 2 and Photo 3, 19 October 2026'},
 rights:'Original authored geometry and explanatory text. Manufacturer documents linked, not bundled. Rental labels and wear excluded. No ETC endorsement.',
 unresolved:['exact-model rear layout','measured fader travel','feet and height measurement convention','side profile and face angle','historical Ion browser data','physical-device and authenticated embedding acceptance']};
export const components={};
function add(id,label,kind,x,z,purpose,{legend=label,assembly='top',related=[],source=front,action='Select and inspect this physical control. Operation is not simulated.',expected='Inspection changes no output or stored memories.',failure='Check the selected physical ID and the applicable operating mode in the manual.',warning='No live output. Practice for this control is not implemented.',dimensions='approximate',location='photoDerived',motion='unresolved',node=true}={}){
 const component={component_id:id,physicalId:id,equipmentId:SMARTFADE_ID,parent_id:SMARTFADE_ID,assembly,label,legend,kind,purpose,action,expected_result:expected,failure_check:failure,warning,source,
  aliases:[label.replaceAll('/',' '),legend],related_controls:related,rendered_nodes:node?[id]:[],camera_target_mm:[x,0,z],view:assembly==='rear'?'rear':undefined,
  view_ids:[assembly==='rear'?'rear':assembly],action_capability:kind==='Fader'?'physicalPositionOnly':'inspectOnly',practice_supported:false,
  evidence_fields:{identity:{status:'verified',sources:assembly==='rear'?['S1']:['P1','S2']},location:{status:location,sources:location==='photoDerived'?['P1']:[]},dimensions:{status:dimensions,sources:[]},motion:{status:motion,sources:[]},function:{status:'verified',sources:['S2','S3']}},
  geometry_status:'approximate',evidence:`Identity and legends: P1/S2. Placement: ${location}. Dimensions: ${dimensions}. Motion: ${motion}. No firmware emulation.`};components[id]=component;return component;
}
// Top coordinates traced proportionally from the full supplied 1248 photo. Not a calibrated CAD survey.
export const sliders=[];
for(let row=0;row<2;row++)for(let col=0;col<12;col++){
 const n=row*12+col+1,number=String(n).padStart(2,'0'),id='sf1248.fader.'+number,bump='sf1248.bump.'+number,x=-194+col*22.1,z=row?48:-53;
 const c=add(id,`Fader ${n}`,'Fader',x,z,'A physical slider assigned by the active channel or memory bank.',{assembly:'faders',related:[bump],motion:'approximate',warning:'This prototype moves the physical cap only. Bank matching and simulated intensity output are not implemented.'});
 c.physical_slot=n;c.training_assignment='Not assigned — inspection only';c.aliases.push('channel '+n,'slider '+n);
 c.travel={axis:'z',bottom:z+29,top:z-29,units:'mm',status:'approximate',note:'58 mm prototype travel; not sourced or measured. Not copied from Ion wing.'};
 sliders.push(c);add(bump,`Bump ${n}`,'Button',x,z+49,'Momentarily plays the content assigned to its corresponding physical fader; behavior depends on Bumps master and Solo.',{legend:String(n),assembly:'faders',related:[id,'sf1248.bumps.master','sf1248.key.solo'],warning:'Bump activation is not simulated. Selecting the key is inert.'});
}
for(const [id,label,x,z,inverted]of [['crossfade.a','Crossfader A',95,47,true],['crossfade.b','Crossfader B',122,47,false],['bumps.master','Bumps master',181,47,false],['grand.master','Grand Master',207,47,false]]){
 const c=add('sf1248.'+id,label,'Fader',x,z,id.startsWith('crossfade')?'Physical Live/Next crossfader. Mapping depends on operating mode and playback direction.':id==='bumps.master'?'Sets the level used by bump playback.':'Masters affected intensity outputs; independent outputs can have a separate GM configuration.',{assembly:'playback',source:general,motion:'approximate',warning:'Physical position only. No output, crossfade or independent/master semantics are simulated.'});
 c.travel={axis:'z',bottom:z+38,top:z-38,units:'mm',status:'approximate',note:'76 mm prototype auxiliary travel; not a measured dimension.'};c.invertedScale=inverted;sliders.push(c);
}
export const keys=[
 ['preview','PRE\nVIEW',68,-94,'Preview','Inspect recorded content using the LCD preview workflow.'],
 ['undo','UNDO',68,-49,'Undo','Reverses the last supported operation; the console has one undo level.'],
 ['exit','<<',96,-49,'Menu exit','Exits the menu system.'],['back','<',124,-49,'Menu back','Returns to the previous menu level.'],
 ['menu','✓',180,-49,'Menu / confirm','Opens menus and confirms the displayed choice.'],['power','⏻',207,-94,'Power / mode','Uses the documented power and operating-mode procedure.'],
 ['mems','MEMS',68,-18,'MEMS','Assigns memory/sequence playback to the main faders.'],['bank25','25–48',68,8,'Channels 25–48','Selects the upper intensity-channel bank on the same 24 physical faders.'],['bank1','1–24',68,34,'Channels 1–24','Selects the lower intensity-channel bank on the same 24 physical faders.'],
 ['next','NEXT',68,60,'Next','Stages intensities blind in Next for the crossfader workflow.'],['stack','STACK',68,93,'Stack','Selects stack playback for the crossfader.'],['clear','CLEAR',68,119,'Clear','Clears current intensity/playback levels in the documented sequence; it does not delete stored memories.'],
 ['rate','RATE',124,-18,'Rate','Selects the rate-related editing context.'],['copy','COPY',153,-4,'Copy','Copies selected recorded content through the documented workflow.'],['recSeq','REC\nSEQ',153,21,'Record sequence','Records sequence steps.'],['magic','MAGIC',153,46,'Magic','Accesses the documented Magic sequence functions.'],['recMem','REC\nMEM',153,71,'Record memory','Records intensity data into a memory target.'],['editMem','EDIT\nMEM',153,96,'Edit memory','Edits recorded memory contents.'],['snapshot','SNAP\nSHOT',153,119,'Snapshot','Captures a snapshot through the documented workflow.'],
 ['solo','SOLO',181,-18,'Solo','Toggles Solo versus pile-on bump playback; both use Bumps master.'],['blackout','BLACK\nOUT',207,-18,'Blackout','Suppresses intensities through the documented master path; independent settings require separate attention.'],
 ['go','▶ ▸▸',95,119,'Go','Runs the crossfade transport in its current playback mode.'],['pause','Ⅱ',122,119,'Pause','Pauses the crossfade transport.'],['ind1','IND\n1',181,111,'Independent 1','A separate button-controlled independent output, configured as toggle or bump.'],['ind2','IND\n2',207,111,'Independent 2','A separate button-controlled independent output, configured as toggle or bump.']
];
for(const [id,legend,x,z,label,purpose]of keys)add('sf1248.key.'+id,label,'Button',x,z,purpose,{legend,assembly:['mems','bank25','bank1'].includes(id)?'faders':z>0?'playback':'programming',warning:['recMem','editMem','recSeq','copy','snapshot'].includes(id)?'On hardware this workflow can alter recorded content. This inspection model never records or overwrites.':'Selection is inert. Console behavior is not simulated.'});
add('sf1248.lcd','LCD','Display',139,-94,'Displays menu and programming context; this model shows an identified inspection state.',{assembly:'programming',related:['sf1248.wheel.dataRate','sf1248.key.menu']});
add('sf1248.wheel.dataRate','Data / Rate wheel','Wheel',153,-44,'Changes the parameter or choice identified by the LCD menu context.',{assembly:'programming',related:['sf1248.lcd','sf1248.key.rate'],motion:'unresolved'});
add('sf1248.slot.sd','SD card opening','Port',207,-62,'Top-surface opening for supported SD-card workflows. It is not a touchscreen or USB connector.',{assembly:'programming'});
add('sf1248.rear','Rear shell — provisional','Panel',0,-130,'Rear connector layout is unresolved. This shell deliberately shows no guessed sockets.',{assembly:'rear',location:'approximate',warning:'Exact-model rear photograph or drawing required before socket placement and rear reference acceptance.'});
for(const [role,label]of [['dmx.in','DMX input'],['dmx.out','DMX output'],['usb','USB'],['midi.in','MIDI input'],['midi.out','MIDI output'],['power','External power connection']])add('sf1248.port.'+role,label,'Port',0,-130,'Documented connection family. Position, connector details and orientation are unresolved.',{assembly:'rear',source:definition.sources.S1,location:'unresolved',dimensions:'unresolved',node:false,warning:'Text catalog only. No socket geometry is asserted; obtain an exact-model rear reference.'});
export function searchSmartFade(query='',filter='all'){
 const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();const terms=normalize(query).split(/\s+/).filter(Boolean);
 return Object.values(components).filter(c=>(filter==='all'||filter==='smartfade1248'||(filter==='rear'?c.assembly==='rear':filter==='faders'?c.kind==='Fader':false))&&terms.every(t=>normalize([c.component_id,c.label,c.legend,...c.aliases].join(' ')).split(' ').some(word=>/^\d+$/.test(t)?word===t:word.includes(t))));
}
