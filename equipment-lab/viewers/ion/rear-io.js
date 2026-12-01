import * as THREE from './vendor/three.module.js';
const manual='https://www.etcconnect.com/WorkArea/DownloadAsset.aspx?id=10737500525';
export const rearPorts=[
 ['power-switch','Hard power switch','Power',-.177,.014,.025,.016,'switch','Rear mains switch.','Shut down Eos before switching off mains power.'],
 ['iec','IEC power inlet','Power',-.177,-.020,.028,.022,'iec','AC mains inlet.','Use the power rating and approved supply for the actual console.'],
 ['usb-a','USB pair A','USB',-.040,-.010,.018,.015,'usb','Two USB peripheral ports.','Connect supported USB peripherals; this is not a console network port.'],
 ['usb-b','USB pair B','USB',-.017,-.029,.018,.015,'usb','Two USB peripheral ports.','USB can connect supported wings, keyboards and pointing devices.'],
 ['usb-c','USB pair C','USB',.072,-.029,.018,.015,'usb','Two USB peripheral ports.','Peripheral support depends on the console system.'],
 ['ethernet-a','Ethernet A','Network',-.017,-.011,.016,.014,'ethernet','RJ45 network connector.','Check the console network settings and the connected lighting network before configuring a remote.'],
 ['ethernet-b','Ethernet B','Network',.072,-.011,.016,.014,'ethernet','Second RJ45 network connector in this reference layout.','Check the assigned interface and address. Do not infer its configuration from its position.'],
 ['esata','eSATA','Port',-.040,-.034,.018,.006,'rect','eSATA connector identified by the manual.','Identification only; this guide does not specify a supported storage workflow.'],
 ['displayport','DisplayPort','Video',.005,-.034,.019,.007,'display','External display connection.','The reference console supports at most two active monitor ports at once.'],
 ['dvi-upper','DVI upper','Video',.036,-.017,.034,.010,'dvi','External DVI monitor connection.','Check monitor configuration in the console settings.'],
 ['dvi-lower','DVI lower','Video',.036,-.033,.034,.010,'dvi','Second external DVI monitor connection.','Check the actual rear hardware revision before selecting video adapters.'],
 ['audio','Audio sockets · reserved','Reserved',.095,-.022,.012,.033,'audio','The manual marks these audio sockets as reserved for future implementation.','Do not treat their physical presence as an enabled audio input or output.'],
 ['midi-out','MIDI Out','MIDI',.139,.023,.021,.021,'midi','MIDI output connector in the documented rear layout.','Use the Eos show control configuration and the installed version’s documentation.'],
 ['midi-in','MIDI In','MIDI',.167,.023,.021,.021,'midi','MIDI input connector in the documented rear layout.','Confirm the connected device and show control settings.'],
 ['dmx-1','DMX output 1','DMX',.139,-.008,.025,.025,'dmx','First physical DMX output connector.','Verify the console port assignment and patch. Its position does not establish the venue’s universe.'],
 ['dmx-2','DMX output 2','DMX',.167,-.008,.025,.025,'dmx','Second physical DMX output connector.','Verify the console port assignment and patch before tracing the line to fixtures.'],
 ['remote-trigger','Remote trigger','Trigger',.194,.018,.012,.033,'remote','D-sub remote trigger connector.','Consult the exact console documentation for pinout and contact closure wiring.'],
 ['lock','Security lock slot','Physical',.197,-.034,.004,.010,'rect','Kensington lock position identified by the manual.','Physical security fitting, not a signal connection.']
];
export function registerRear(register,data){
 register('ion-rear-panel','Rear I/O panel','Rear I/O','Rear connections from the Ion Geography drawing in the Eos 2.9.1 manual, page 12.','Select a connector to inspect its role. Choose Photo for the source diagram.','Reference configuration: two Ethernet, two DVI and DisplayPort. Earlier Ion hardware differs; the venue revision is not established.',manual);
 data['ion-rear-panel'].view='rear';
 for(const [key,name,kind,x,y,w,h,shape,purpose,action] of rearPorts){const id='ion-rear-'+key;register(id,name,kind,purpose,action,'Manual reference layout; approximate geometry. No connection or hardware control is performed.',manual);Object.assign(data[id],{view:'rear',evidence:'Eos 2.9.1 operations manual, printed page 12, Ion Geography rear diagram',reference_image:'assets/geography.png',hardware_revision:'Manual dual-Ethernet / DisplayPort layout; venue revision unverified'});}
}
export function buildRear(ion,{box,label,material,meshes}){
 // Local +Z faces the operator standing behind the desk. X follows the manual rear view.
 const rear=new THREE.Group();rear.name='ion-rear-io';rear.position.set(0,0,-.234);rear.rotation.y=Math.PI;ion.add(rear);
 box(rear,.420,.084,.004,0,-.006,0,0x1b2228,'ion-rear-panel');
 function text(parent,s,x,y,w=.031){const m=label(parent,s,x,y,.004,w,.006);m.rotation.set(0,0,0);return m;}
 text(rear,'ION / REAR I/O',-.136,.029,.068);
 // Ventilation fan and slots are context, not selectable signal interfaces.
 const fan=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.002,48),material(0x080d12));fan.rotation.x=Math.PI/2;fan.position.set(-.120,-.016,.003);rear.add(fan);
 for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.009+i*.007,.0007,6,40),material(0x829095,.7));ring.position.set(-.120,-.016,.005);rear.add(ring);}
 for(let col=0;col<3;col++)for(let row=0;row<5;row++)box(rear,.034,.002,.001,-.020+col*.043,.035-row*.006,.0026,0x070c10);
 function disc(g,r,z,color){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.0015,32),material(color,.45));m.rotation.x=Math.PI/2;m.position.z=z;g.add(m);return m;}
 function shell(g,w,h,color=0x9da4a5){box(g,w,h,.003,0,0,.003,color);box(g,w-.003,h-.003,.001,0,0,.005,0x090e13);}
 function dsub(g,w,h){const s=new THREE.Shape();s.moveTo(-w/2,h/2);s.lineTo(w/2,h/2);s.lineTo(w*.40,-h/2);s.lineTo(-w*.40,-h/2);s.closePath();const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.002,bevelEnabled:true,bevelSize:.0005,bevelThickness:.0005,bevelSegments:1,steps:1}),material(0x9da4a5,.6));m.position.z=.003;g.add(m);box(g,w*.75,h*.65,.001,0,0,.006,0x242a30);}
 for(const [key,name,kind,x,y,w,h,shape]of rearPorts){
  const id='ion-rear-'+key,g=new THREE.Group();g.position.set(x,y,0);g.userData.id=id;rear.add(g);meshes.set(id,g);
  if(shape==='dmx'||shape==='midi'){disc(g,w/2,.004,0xa6b0b3);disc(g,w/2-.002,.0055,0x171c22);for(let i=0;i<5;i++){const a=Math.PI*.15+i*Math.PI*.175,p=disc(g,.00085,.0068,0x020407);p.position.x=Math.cos(a)*w*.27;p.position.y=Math.sin(a)*w*.27;}if(shape==='dmx')box(g,.006,.003,.003,0,h*.48,.006,0x929ea6);}
  else if(shape==='audio'){for(let i=0;i<3;i++){const ring=disc(g,.004,.004,0x778087);ring.position.y=.010-i*.010;const hole=disc(g,.002,.006,0x05090e);hole.position.y=ring.position.y;}}
  else if(shape==='usb'){for(const dy of [-.004,.004]){const port=new THREE.Group();port.position.y=dy;g.add(port);shell(port,w,.006);box(port,w*.65,.0014,.001,0,0,.006,0x515b64);}}
  else if(shape==='dvi'||shape==='remote'){dsub(g,w,h);}
  else{shell(g,w,h,shape==='switch'?0x444e55:0x929ca2);if(shape==='ethernet'){box(g,w*.45,.003,.001,0,-h*.3,.006,0x333b43);for(let i=0;i<8;i++)box(g,.0006,.003,.001,-.0042+i*.0012,.002,.006,0xc6ad70);}if(shape==='switch')text(g,'I / O',0,0,.020);if(shape==='iec'){for(const [a,b]of [[-.006,-.003],[0,.004],[.006,-.003]])box(g,.0015,.004,.001,a,b,.006,0xb2b5ac);}}
  // Keep labels out of the dense computer I/O cluster. The inspector carries full names.
  if(['dmx','midi'].includes(shape))text(g,name.toUpperCase(),0,h/2+.005,.028);
 }
 text(rear,'USB / NETWORK / VIDEO',.025,-.044,.105);
 return rear;
}
