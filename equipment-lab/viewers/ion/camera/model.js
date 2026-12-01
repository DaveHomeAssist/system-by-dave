import * as T from '../vendor/three.module.js';
import {nameHead,exportHead,headNodes,disposeTree} from './cartoni-contract.js';

// Authored meter geometry. Origin = tilt axis; camera faces -Z. Each instance owns its materials.
export function createCameraRig(scene) {
  const root = new T.Group(); root.name = 'Fujinon 66 / Cartoni 30'; scene.add(root);
  const parts = new Map(), movable = {};
  const colors = {cream:0xd9d5bf, creamLight:0xe9e5d2, edge:0x3b4244, black:0x20272a, rubber:0x101618, silver:0xa3afb0, red:0x984b47, glass:0x113b40};
  const mat = (color, metalness=.15, roughness=.55) => new T.MeshStandardMaterial({color, metalness, roughness});
  function mesh(parent, geo, color, pos=[0,0,0], metal=.15, rough=.55) { const m=new T.Mesh(geo,mat(color,metal,rough)); m.position.set(...pos); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m; }
  function box(parent,w,h,d,pos,color,r=0) {
    if (!r) return mesh(parent,new T.BoxGeometry(w,h,d),color,pos);
    const s=new T.Shape(), x=-w/2, y=-h/2; r=Math.min(r,w/2,h/2);
    s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r); s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h); s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r); s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y);
    const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:5}); g.translate(0,0,-d/2); return mesh(parent,g,color,pos);
  }
  function cyl(parent,r,length,pos,color,axis='y',r2=r,segments=40) { const m=mesh(parent,new T.CylinderGeometry(r,r2,length,segments),color,pos,.45); if(axis==='x')m.rotation.z=Math.PI/2; if(axis==='z')m.rotation.x=Math.PI/2; return m; }
  function torus(parent,r,t,pos,color,axis='z') { const m=mesh(parent,new T.TorusGeometry(r,t,8,48),color,pos,.5); if(axis==='x')m.rotation.y=Math.PI/2; if(axis==='y')m.rotation.x=Math.PI/2; return m; }
  function rod(parent,a,b,r,color) { const av=new T.Vector3(...a),bv=new T.Vector3(...b),delta=bv.clone().sub(av);const m=cyl(parent,r,delta.length(),av.clone().add(bv).multiplyScalar(.5).toArray(),color);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m; }
  function part(id,parent,pos=[0,0,0]) { const g=new T.Group();g.name=id;g.userData.componentId=id;g.position.set(...pos);parent.add(g);parts.set(id,g);return g; }
  function text(parent,value,w,h,pos,face='front',fg='#e3e6df',bg=null) {
    const c=document.createElement('canvas');c.width=1024;c.height=Math.max(64,Math.round(1024*h/w));const ctx=c.getContext('2d');
    if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);}ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`600 ${c.height*.66}px Arial`;ctx.fillText(value,c.width/2,c.height/2,c.width*.94);
    const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide}));m.position.set(...pos);
    if(face==='front')m.rotation.y=Math.PI; if(face==='right')m.rotation.y=Math.PI/2; if(face==='left')m.rotation.y=-Math.PI/2; if(face==='top')m.rotation.x=-Math.PI/2;
    m.userData.label=true;m.userData.labelGenerator={kind:'text',value,w,h,face,fg,bg,font:'Arial',weight:600,canvas:[c.width,c.height]};parent.add(m);return m;
  }
  function dial(id,parent,pos,axis='x',r=.023) {
    const g=part(id,parent,pos);cyl(g,r*1.12,.009,[0,0,0],colors.edge,axis);cyl(g,r,.023,[axis==='x'?.011:0,0,axis==='z'?.011:0],colors.rubber,axis);
    for(let i=0;i<24;i++){const a=i*Math.PI/12;const p=axis==='x'?[.012,Math.cos(a)*r,Math.sin(a)*r]:[Math.cos(a)*r,Math.sin(a)*r,.012];cyl(g,.0011,.019,p,0x596266,axis,.0011,6);}
    const mark=box(g,.003,.009,.003,axis==='x'?[.025,r*.6,0]:[0,r*.6,.025],0xdce3da);movable[id]=g;return g;
  }
  function lever(id,parent,pos,axis='x',flip=1) {const g=part(id,parent,pos);cyl(g,.013,.019,[0,0,0],colors.silver,axis);const arm=box(g,.013,.058,.019,[axis==='x'?.012:0,.018,axis==='z'?.012:0],colors.black,.005);arm.rotation.z=-.32*flip;movable[id]=g;return g;}
  function bolts(parent,axis,center,r,n=6) {for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const p=axis==='x'?[center[0],center[1]+r*Math.cos(a),center[2]+r*Math.sin(a)]:[center[0]+r*Math.cos(a),center[1]+r*Math.sin(a),center[2]];cyl(parent,.003,.002,p,colors.silver,axis,.003,6);}}

  function rounded(w,h,r,cx=0,cy=0) {
    const s=new T.Shape(),x=cx-w/2,y=cy-h/2;r=Math.min(r,w/2,h/2);
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
  }
  function profile(parent,shape,depth,pos,color,axis='z',bevel=.001) {
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:12});g.translate(0,0,-depth/2);
    if(axis==='x')g.rotateY(-Math.PI/2);if(axis==='y')g.rotateX(-Math.PI/2);return mesh(parent,g,color,pos,.12,.65);
  }
  function polygon(points) {const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s;}
  function slab(parent,w,d,t,pos,color,r=.008){return profile(parent,rounded(w,d,r),t,pos,color,'y');}
  // Matched rounded profiles produce a continuous crown and shoulder, instead of a stack of boxes.
  function loft(parent,sections,color,cap=true) {
    const rings=sections.map(s=>rounded(s.w,s.h,s.r,0,s.y||0).getPoints(12).slice(0,-1));const count=rings[0].length,positions=[],indices=[];
    rings.forEach((ring,i)=>ring.forEach(p=>positions.push(p.x,p.y,sections[i].z)));
    for(let j=0;j<rings.length-1;j++)for(let i=0;i<count;i++){const a=j*count+i,b=j*count+(i+1)%count,c=b+count,d=a+count;indices.push(a,b,c,a,c,d);}
    if(cap)for(const j of [0,rings.length-1]){const center=positions.length/3;positions.push(0,sections[j].y||0,sections[j].z);for(let i=0;i<count;i++){const a=j*count+i,b=j*count+(i+1)%count;indices.push(...(j===0?[center,b,a]:[center,a,b]));}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return mesh(parent,g,color);
  }
  function graphic(parent,w,h,pos,face,paint) {
    const c=document.createElement('canvas');c.width=1024;c.height=Math.max(128,Math.round(1024*h/w));paint(c.getContext('2d'),c.width,c.height);
    const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide}));m.position.set(...pos);
    if(face==='front')m.rotation.y=Math.PI;if(face==='right')m.rotation.y=Math.PI/2;if(face==='left')m.rotation.y=-Math.PI/2;if(face==='top')m.rotation.x=-Math.PI/2;m.userData.label=true;m.userData.labelGenerator={kind:'graphic',w,h,face,paint:paint.toString(),canvas:[c.width,c.height]};parent.add(m);return m;
  }
  function cartoniBadge(parent,w,pos,face) {
    graphic(parent,w,w*.30,pos,face,(c,w,h)=>{c.strokeStyle=c.fillStyle='#d6d4ca';c.lineWidth=3;c.strokeRect(18,12,w-36,h-24);c.textAlign='center';c.textBaseline='middle';c.font=`500 ${h*.66}px Arial`;c.fillText('CARTONI',w/2,h*.52,w*.85);});
  }
  function dragSelector(id,pos,side) {
    const g=part(id,pan,pos);g.rotation.y=side<0?Math.PI:0;
    cyl(g,.027,.009,[0,0,0],0x282a2b,'x');cyl(g,.0225,.009,[.009,0,0],0x141616,'x');
    const rotor=new T.Group();rotor.name=id+'.rotor';g.add(rotor);movable[id]=rotor;
    profile(rotor,polygon([[-.025,-.012],[-.014,-.029],[.009,-.033],[.020,-.017],[.016,.012],[.004,.023],[-.016,.015]]),.015,[.018,0,0],0x242628,'x',.003);
    cyl(rotor,.013,.002,[.028,.002,0],0x090d0e,'x');torus(rotor,.012,.0011,[.030,.002,0],0xaa6258,'x');
    cyl(rotor,.0085,.002,[.030,.002,0],0x34393a,'x');return g;
  }

  const tripod=part('support.tripod',root);
  cyl(tripod,.14,.045,[0,-.24,0],colors.black);cyl(tripod,.115,.024,[0,-.21,0],colors.silver);
  for(let i=0;i<3;i++){
    const a=(i/3)*Math.PI*2+.3, point=(r,y,offset=0)=>[Math.sin(a)*r+Math.cos(a)*offset,y,Math.cos(a)*r-Math.sin(a)*offset];
    const upper=point(.115,-.27), middle=point(.3,-.79), foot=point(.5,-1.28);
    box(tripod,.075,.065,.075,upper,colors.black,.01);
    for(const offset of [-.023,.023]) {rod(tripod,point(.115,-.28,offset),point(.33,-.87,offset),.014,colors.edge);rod(tripod,point(.29,-.74,offset*.5),point(.5,-1.27,offset*.5),.009,colors.silver);}
    box(tripod,.075,.055,.06,middle,colors.rubber,.009);box(tripod,.085,.025,.10,foot,colors.rubber,.009);
    rod(tripod,point(.26,-.70),[0,-.77,0],.008,colors.black);
  }
  cyl(tripod,.029,.09,[0,-.32,0],colors.black);box(tripod,.09,.02,.035,[0,-.37,0],colors.black,.008);

  let headRoot=new T.Group();headRoot.name='maxima30.head';root.add(headRoot);
  let fixed=new T.Group();fixed.name='maxima30.fixedStructure';headRoot.add(fixed);
  let pan=new T.Group();pan.name='maxima30.panPivot';headRoot.add(pan);
  let shell=new T.Group();shell.name='maxima30.shell';pan.add(shell);
  const cast=0x2b2d2d, inset=0x191c1c, trim=0x555956;
  cyl(fixed,.113,.024,[0,-.193,0],inset);cyl(shell,.104,.018,[0,-.175,0],trim);torus(shell,.106,.002,[0,-.184,0],0x858b86,'y');
  slab(shell,.242,.216,.017,[0,-.160,0],cast,.024);
  box(shell,.166,.125,.177,[0,-.089,0],cast,.026);
  for(const side of [-1,1]) {
    profile(shell,polygon([[-.086,.030],[-.077,-.111],[-.085,-.145],[-.062,-.155],[.063,-.155],[.085,-.140],[.076,-.095],[.088,.031],[.059,.071],[-.054,.071]]),.025,[side*.099,0,0],cast,'x',.004);
    box(shell,.009,.075,.063,[side*.116,-.115,.002],cast,.010);
    for(const z of [-.065,.065])cyl(shell,.005,.003,[side*.130,-.139,z],colors.silver,'x',.005,12);
  }
  cyl(shell,.101,.179,[0,0,0],cast,'x');
  for(const side of [-1,1]) {
    cyl(shell,.098,.024,[side*.103,0,0],cast,'x',.092,64);
    cyl(shell,.088,.007,[side*.119,0,0],inset,'x',.088,64);
    torus(shell,.087,.0014,[side*.124,0,0],trim,'x');bolts(shell,'x',[side*.125,0,0],.076,8);
    cyl(shell,.019,.003,[side*.126,-.003,0],0x939a94,'x');cyl(shell,.011,.004,[side*.128,-.003,0],cast,'x');bolts(shell,'x',[side*.130,-.003,0],.014,4);
    cartoniBadge(shell,.085,[side*.125,.036,0],side>0?'right':'left');
  }
  box(shell,.160,.080,.010,[0,-.065,-.094],cast,.012);
  cartoniBadge(shell,.105,[0,-.046,-.101],'front');
  box(shell,.145,.048,.011,[0,-.117,-.102],inset,.006);
  text(shell,'MAXIMA',.105,.018,[0,-.106,-.109],'front','#c8cbc4');text(shell,'30',.045,.019,[0,-.125,-.109],'front','#c8cbc4');
  for(const x of [-.058,.058]){cyl(shell,.009,.014,[x,-.073,-.108],colors.silver,'z');cyl(shell,.005,.016,[x,-.073,-.117],inset,'z');}
  let tilt=new T.Group();tilt.name="maxima30.tiltPivot";pan.add(tilt);
  let tiltStructure=new T.Group();tiltStructure.name="maxima30.tiltStructure";tilt.add(tiltStructure);
  for(const side of [-1,1]) {
    profile(tiltStructure,polygon([[-.079,.111],[.095,.111],[.103,.087],[.063,.060],[.048,.004],[.018,-.021],[-.016,-.013],[-.033,.066],[-.079,.083]]),.023,[side*.098,0,0],cast,'x',.003);
    cyl(tiltStructure,.022,.010,[side*.117,.031,.024],0x858b84,'x');
  }
  slab(tiltStructure,.219,.200,.015,[0,.109,.005],cast,.012);
  let plate=part('head.plate',tilt,[0,.132,0]);const plateOutline=rounded(.264,.365,.008);
  for(const z of [-.069,.069])plateOutline.holes.push(rounded(.014,.099,.007,0,z));
  for(const x of [-.025,.025])for(const z of [-.135,-.050,.050,.135]){const hole=new T.Path();hole.absarc(x,z,.0038,0,Math.PI*2,true);plateOutline.holes.push(hole);}
  profile(plate,plateOutline,.009,[0,0,0],inset,'y',.001);
  for(const x of [-.090,.090])for(const z of [-.125,0,.125]){slab(plate,.052,.083,.002,[x,.006,z],0x414441,.010);text(plate,'CARTONI',.045,.009,[x,.008,z],'top','#b3b5ac');}
  for(const z of [-.146,.146]){slab(plate,.062,.026,.002,[0,.006,z],0x414441,.006);text(plate,'CARTONI',.048,.008,[0,.008,z],'top','#b3b5ac');}
  plate.traverse(m=>{if(m.isMesh&&m.material.isMeshStandardMaterial){m.material.metalness=0;m.material.roughness=1;}});
  for(const z of [-.069,.069]){cyl(plate,.0045,.019,[0,.012,z],colors.silver);cyl(plate,.008,.002,[0,.006,z],0x8f9690);}
  graphic(tiltStructure,.170,.012,[0,.119,.105],'top',(c,w,h)=>{c.strokeStyle=c.fillStyle='#c4c5bb';c.font=`${h*.55}px Arial`;c.textAlign='center';for(let i=0;i<=16;i++){const x=16+i*(w-32)/16;c.fillRect(x,0,2,h*(i%2?.26:.48));if(i%2===0)c.fillText(String(Math.abs(i-8)),x,h*.95);}});
  const slideLock=part('head.slideLock',tilt,[-.093,.106,.098]);slideLock.rotation.y=Math.PI;
  profile(slideLock,polygon([[-.026,-.009],[.023,-.009],[.042,.004],[.040,.016],[.013,.013],[-.026,.009]]),.010,[0,0,0],inset,'y',.002);cyl(slideLock,.007,.012,[.023,.005,.002],0xaaaead);
  const tiltDrag=dragSelector('head.tiltDrag',[.126,-.118,0],1);
  const panDrag=dragSelector('head.panDrag',[-.126,-.118,0],-1);
  let panLock=lever('head.panLock',pan,[-.121,-.139,-.083]);panLock.rotation.y=Math.PI;
  box(panLock,.017,.027,.020,[.018,.050,.002],inset,.003);
  let tiltLock=lever('head.tiltLock',pan,[-.086,-.021,.092],'z',-1);
  const horizontal=part('head.horizontalLock',pan,[-.124,-.065,0]);horizontal.rotation.y=Math.PI;
  profile(horizontal,rounded(.140,.023,.009),.006,[0,0,0],cast,'x',.001);
  for(const z of [-.062,.062]){cyl(horizontal,.009,.010,[.006,0,z],0x8b918c,'x');cyl(horizontal,.005,.011,[.008,0,z],inset,'x');}
  const cb=part('head.counterbalance',pan,[0,-.036,.097]);
  cyl(cb,.044,.008,[0,0,0],inset,'z');cyl(cb,.040,.002,[0,0,.006],0xa3aaa1,'z');torus(cb,.0375,.001,[0,0,.008],0x333a35);
  graphic(cb,.077,.077,[0,0,.009],'rear',(c,w,h)=>{c.fillStyle='#26322a';c.textAlign='center';c.font=`600 ${h*.105}px Arial`;const label='COUNTERBALANCE';[...label].forEach((s,i)=>{const a=-Math.PI*.88+i*Math.PI*.76/(label.length-1);c.save();c.translate(w/2+Math.cos(a)*w*.405,h/2+Math.sin(a)*h*.405);c.rotate(a+Math.PI/2);c.fillText(s,0,0);c.restore();});});
  const crank=new T.Group();crank.name='head.counterbalance.grip';cb.add(crank);movable['head.counterbalance']=crank;
  const grip=new T.Shape();grip.moveTo(-.026,-.002);grip.absarc(0,-.002,.026,Math.PI,Math.PI*2,false);grip.closePath();profile(crank,grip,.007,[0,0,.014],inset,'z',.001);
  box(crank,.065,.012,.007,[0,.003,.016],0x828a83,.003);
  for(const x of [-.026,.026]){box(crank,.012,.016,.004,[x,.003,.021],0xa8b1a8,.002);cyl(crank,.003,.003,[x,.003,.024],inset,'z');}
  cyl(crank,.006,.003,[0,.003,.022],colors.silver,'z');cyl(crank,.003,.004,[0,.003,.024],inset,'z');
  const display=part('head.display',pan,[0,-.115,.098]);
  const displayShape=new T.Shape();displayShape.moveTo(-.081,.026);displayShape.lineTo(.081,.026);displayShape.lineTo(.081,-.008);displayShape.quadraticCurveTo(.080,-.037,.055,-.038);displayShape.lineTo(-.055,-.038);displayShape.quadraticCurveTo(-.080,-.037,-.081,-.008);displayShape.closePath();
  profile(display,displayShape,.009,[0,0,0],0x6f7871,'z',.001);
  for(const [i,x] of [-.051,0,.051].entries()){text(display,['PAN','BALANCE','TILT'][i],.044,.009,[x,.017,.006],'rear','#e0e1d5');box(display,.039,.020,.002,[x,.001,.006],inset,.001);box(display,.034,.015,.002,[x,.001,.008],0x53645a,.001);text(display,'— — —',.030,.010,[x,.001,.010],'rear','#b6c5af');}
  for(const x of [-.075,.075]){cyl(display,.003,.002,[x,.010,.007],colors.silver,'z');cyl(display,.001,.003,[x,.010,.009],inset,'z');}
  cyl(display,.011,.004,[0,-.023,.007],colors.silver,'z');cyl(display,.008,.006,[0,-.023,.009],inset,'z');text(display,'LIGHT',.011,.003,[0,-.023,.013],'rear','#d4d9ce');
  const bubble=part('head.bubble',pan,[-.097,-.148,.083]);cyl(bubble,.012,.008,[0,0,0],inset);cyl(bubble,.009,.009,[0,.001,0],0xb5c655);torus(bubble,.004,.0007,[0,.006,0],0x28402a,'y');
  let payloadMount=new T.Group();payloadMount.name='maxima30.payloadMount';payloadMount.position.y=.013;plate.add(payloadMount);
  nameHead(headRoot);
  const bars=part('head.panBars',tilt);
  for(const side of [-1,1]) {
    const x=side*.16;cyl(bars,.025,.012,[side*.133,.096,.037],0x9ca39b,'x');
    for(let i=0;i<32;i++){const a=i*Math.PI/16;box(bars,.003,.004,.004,[side*.140,.096+Math.cos(a)*.021,.037+Math.sin(a)*.021],cast);}
    cyl(bars,.021,.035,[x,.096,.037],cast,'x');cyl(bars,.007,.012,[side*.180,.096,.037],colors.silver,'x');
    rod(bars,[x,.096,.037],[x,.035,.37],.012,inset);rod(bars,[x,.035,.30],[x,.010,.49],.009,colors.silver);rod(bars,[x,.010,.45],[x,-.003,.57],.018,colors.rubber);
  }
  box(bars,.07,.047,.10,[-.16,.06,.39],colors.cream,.01);cyl(bars,.023,.03,[-.20,.06,.39],colors.black,'x');
  box(bars,.06,.045,.07,[.16,.046,.47],colors.black,.009);

  const payload=new T.Group();payload.name="rig.contextPayload";payloadMount.add(payload);
  const cradle=part('support.cradle',payload);
  box(cradle,.150,.022,.170,[0,.004,-.03],colors.edge,.004);
  box(cradle,.22,.022,.74,[0,.025,-.18],colors.cream,.004);
  for(const x of [-.104,.104]){box(cradle,.018,.16,.035,[x,.11,-.12],colors.cream,.005);box(cradle,.018,.09,.28,[x,.07,-.28],colors.cream,.004);}
  const lensGroup=new T.Group();payload.add(lensGroup);
  const housing=part('lens.housing',lensGroup,[0,.25,-.44]);
  loft(housing,[
    {z:-.2285,w:.262,h:.245,r:.035,y:-.007},
    {z:-.208,w:.267,h:.252,r:.034,y:-.004},
    {z:-.147,w:.270,h:.267,r:.038,y:.002},
    {z:.155,w:.270,h:.267,r:.038,y:.002},
    {z:.197,w:.264,h:.261,r:.030,y:.003},
    {z:.2185,w:.258,h:.253,r:.025,y:.003},
  ],colors.cream);
  profile(housing,rounded(.273,.276,.025),.007,[0,.001,.198],0xbab9a7,'z',.001);
  profile(housing,rounded(.279,.280,.026),.017,[0,.001,.211],colors.creamLight,'z',.002);
  profile(housing,rounded(.253,.253,.022),.006,[0,.001,.224],0xc2c3af,'z',.001);
  for(const side of [-1,1]) {
    const x=side*.1357,face=side>0?'right':'left';
    box(housing,.001,.006,.374,[x,-.072,-.008],0x95615a);box(housing,.001,.003,.368,[x,-.113,-.008],0x9e7768);
    graphic(housing,.258,.066,[x,-.023,-.005],face,(c,w,h)=>{
      c.fillStyle='#506258';c.beginPath();c.moveTo(35,h*.72);c.lineTo(w*.95,h*.78);c.lineTo(w*.74,h*.98);c.lineTo(35,h*.88);c.closePath();c.fill();
      c.fillStyle='#2e3734';c.textBaseline='alphabetic';c.font=`600 ${h*.49}px Arial`;c.textAlign='left';c.fillText('DigiPower',38,h*.67,w*.60);c.font=`500 ${h*.79}px Arial Narrow, Arial`;c.fillText('66',w*.64,h*.72,w*.26);
    });
    text(housing,'FUJINON',.057,.012,[x,-.039,-.175],face,'#687263');
    // Shroud fastener and a small ID badge: no unverified revision or serial number.
    cyl(housing,.006,.004,[side*.138,.075,.159],0x81877b,'x');cyl(housing,.002,.005,[side*.140,.075,.159],colors.rubber,'x');
    text(housing,'FUJINON',.032,.009,[side*.141,-.090,.145],face,'#aeb7a9','#27332f');
    profile(housing,rounded(.027,.231,.007),.008,[side*.140,-.002,.223],colors.creamLight,'x',.001);
  }
  const handle=part('lens.handle',lensGroup,[0,.25,-.44]);
  for(const side of [-1,1]) {
    const outline=new T.Shape();outline.moveTo(-.132,.048);outline.lineTo(.139,.048);outline.lineTo(.127,.114);outline.quadraticCurveTo(.115,.138,.088,.138);outline.lineTo(-.087,.138);outline.quadraticCurveTo(-.114,.135,-.121,.111);outline.closePath();
    outline.holes.push(rounded(.173,.044,.009,.002,.094));
    profile(handle,rounded(.190,.052,.010),.004,[side*.136,.093,.002],0x0f1413,'x',.001);
    profile(handle,outline,.016,[side*.139,0,0],0x3f4543,'x',.002);
    profile(handle,rounded(.176,.011,.004),.006,[side*.149,.123,.003],0x4c5250,'x',.001);
    for(let i=0;i<4;i++)profile(handle,rounded(.163,.0009,.0004),.001,[side*.153,.120+i*.002,.003],0x252c2a,'x',0);
  }
  const front=part('lens.front',lensGroup,[0,.25,-.762]);
  loft(front,[{z:-.092,w:.291,h:.278,r:.031,y:-.004},{z:-.081,w:.289,h:.276,r:.031,y:-.004},{z:.080,w:.265,h:.250,r:.034,y:-.007},{z:.0935,w:.262,h:.245,r:.035,y:-.007}],colors.cream,false);
  loft(front,[{z:-.092,w:.269,h:.256,r:.027,y:-.004},{z:.083,w:.241,h:.224,r:.028,y:-.007}],colors.rubber,false).material.side=T.DoubleSide;
  const lip=rounded(.291,.278,.031,0,-.004);lip.holes.push(rounded(.269,.256,.027,0,-.004));profile(front,lip,.003,[0,0,-.092],colors.creamLight,'z',.0006);
  // Recess the optical surface inside the hood; its internal construction is illustrative.
  profile(front,rounded(.242,.227,.026),.004,[0,-.007,.077],colors.rubber,'z',0);
  cyl(front,.108,.010,[0,-.007,.071],colors.edge,'z');torus(front,.102,.003,[0,-.007,.064],0x161e20);
  const glass=cyl(front,.096,.002,[0,-.007,.063],0x19383c,'z');glass.material.metalness=.65;glass.material.roughness=.12;
  cyl(front,.073,.001,[0,-.007,.061],0x183137,'z');torus(front,.085,.001,[0,-.007,.060],0x3c5657);
  const glint=box(front,.009,.136,.001,[-.031,-.006,.059],0x719291,.004);glint.rotation.z=-.32;glint.material.transparent=true;glint.material.opacity=.22;
  const backStrip=new T.Group();backStrip.position.set(.147,.25,-.239);lensGroup.add(backStrip);
  profile(backStrip,rounded(.044,.239,.008),.012,[0,0,0],colors.creamLight,'x',.001);
  const indicator=part('lens.indicator',backStrip,[.008,.049,0]);profile(indicator,rounded(.031,.111,.004),.003,[0,0,0],0x26322b,'x',.0004);
  graphic(indicator,.028,.103,[.003,0,0],'right',(c,w,h)=>{
    c.fillStyle='#bfcbb4';c.textAlign='center';c.font=`600 ${w*.16}px Arial`;c.fillText('ZOOM  IRIS',w/2,h*.08);
    c.lineWidth=w*.018;for(let i=0;i<9;i++){const y=h*(.18+i*.075);c.strokeStyle='#acbaa5';c.strokeRect(w*.13,y,w*.17,h*.032);c.strokeRect(w*.60,y,w*.17,h*.032);}
    c.font=`600 ${w*.20}px Arial`;c.fillText('1×   2×',w/2,h*.92);c.font=`${w*.14}px Arial`;c.fillText('EXTENDER',w/2,h*.985);
  });
  const extender=part('lens.extender',backStrip,[.014,-.029,0]);profile(extender,rounded(.021,.024,.003),.008,[0,0,0],0x343d37,'x',.001);
  movable.extender=box(extender,.007,.008,.022,[.009,.005,0],0x9da797,.002);text(backStrip,'EXT',.023,.005,[.009,-.010,0],'right','#495449');
  const ffLock=part('lens.ff.lock',backStrip,[.012,-.081,0]);cyl(ffLock,.018,.006,[0,0,0],0x454e48,'x');torus(ffLock,.0145,.003,[.006,0,0],0xb5bbae,'x');
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;cyl(ffLock,.0014,.007,[.007,Math.cos(a)*.0157,Math.sin(a)*.0157],0x5b665c,'x',.0014,6);}
  text(backStrip,'F.f',.019,.007,[.009,-.106,0],'right','#465147');
  const ff=dial('lens.ff.adjust',backStrip,[.026,-.081,0],'x',.009);
  const mount=part('lens.mount',lensGroup,[0,.25,-.187]);cyl(mount,.043,.008,[0,0,-.007],colors.silver,'z');cyl(mount,.030,.023,[0,0,.004],0x969f94,'z');torus(mount,.027,.003,[0,0,.016],colors.edge);cyl(mount,.021,.002,[0,0,.018],colors.rubber,'z');bolts(mount,'z',[0,0,-.001],.036,6);
  for(const z of [-.35,-.49]){box(lensGroup,.134,.036,.082,[0,.106,z],colors.edge,.006);profile(lensGroup,polygon([[-.041,.016],[.041,.016],[.034,-.019],[-.026,-.026]]),.035,[.063,.098,z],colors.black,'x',.003);cyl(lensGroup,.013,.023,[.079,.084,z+.014],colors.silver,'x');}

  const bodyGroup=new T.Group();bodyGroup.position.z=-.066;payload.add(bodyGroup);
  const body=part('camera.body',bodyGroup,[0,.235,.07]);
  box(body,.19,.22,.34,[0,0,0],colors.black,.019);box(body,.22,.15,.11,[0,-.022,.19],colors.edge,.012);
  box(body,.21,.026,.14,[0,-.12,0],colors.rubber,.009);box(body,.15,.045,.07,[0,.13,-.06],colors.black,.009);
  for(const x of [-.098,.098]){text(body,'Panasonic',.14,.023,[x,.022,.0],x>0?'right':'left','#cad0c8');text(body,'GENERIC BODY',.135,.012,[x,-.013,0],x>0?'right':'left','#95a4a3');
    for(let z=-.1;z<.1;z+=.016)box(body,.004,.04,.006,[x,-.073,z],0x0c1214);
  }
  for(const x of [-.052,.052])rod(body,[x,.12,-.08],[x,.18,-.03],.009,colors.edge);
  rod(body,[-.052,.18,-.03],[.052,.18,-.03],.009,colors.edge);
  const finder=part('camera.finder',bodyGroup,[0,.49,.15]);
  rod(finder,[0,-.12,-.04],[0,-.025,0],.012,colors.silver);box(finder,.28,.19,.045,[0,.065,0],colors.black,.011);
  box(finder,.245,.152,.003,[0,.065,.025],0x16353b,.004);text(finder,'STUDIO VIEWFINDER',.20,.015,[0,.075,.028],'rear','#7eafa9');text(finder,'Generic reference',.16,.012,[0,.045,.028],'rear','#739892');
  box(finder,.3,.018,.09,[0,.167,.016],colors.rubber,.003);for(const x of [-.15,.15])box(finder,.018,.19,.09,[x,.066,.016],colors.rubber,.003);

  function setScope(scope) {
    tripod.visible=scope==='rig';bodyGroup.visible=scope==='rig';cradle.visible=scope==='rig';lensGroup.visible=scope!=='head';shell.visible=scope!=='lens';fixed.visible=scope!=='lens';tiltStructure.visible=scope!=='lens';
    for(const [id,g] of parts)if(id.startsWith('head.')&&id!=='head.plate')g.visible=scope!=='lens';
    plate.visible=true;plate.traverse(m=>{if(m.isMesh&&m.userData.assetId==='C02')m.visible=scope!=='lens';});
    pan.visible=true;
  }
  const axes={x:new T.Vector3(1,0,0),y:new T.Vector3(0,1,0),z:new T.Vector3(0,0,1)},deltaRotation=new T.Quaternion();
  function rotateJoint(node,axis,angle){node.quaternion.fromArray(node.userData.neutral.q).multiply(deltaRotation.setFromAxisAngle(axes[axis],angle));}
  function setPose(state) {
    rotateJoint(pan,'y',T.MathUtils.degToRad(state.pan||0));rotateJoint(tilt,'x',T.MathUtils.degToRad(state.tilt||0));plate.position.z=(state.plate||0)*.001;
    rotateJoint(movable['head.counterbalance'],'z',((state.counterbalance||0)-50)*.025);
    rotateJoint(movable['head.tiltDrag'],'x',(state.tiltDrag||0)*.025);rotateJoint(movable['head.panDrag'],'x',(state.panDrag||0)*.025);
    movable['lens.ff.adjust'].rotation.x=(state.ff||0)*.04;
    movable.extender.position.y=state.extender?-.005:.005;
    rotateJoint(panLock,'z',state.panLock?0:-.9);rotateJoint(tiltLock,'z',state.tiltLock?0:-.9);
  }
  function setHighlight(id) {
    root.traverse(m=>{if(m.isMesh&&m.material.emissive){m.material.emissive.setHex(0);m.material.emissiveIntensity=1;}});
    const g=parts.get(id);if(g)g.traverse(m=>{let owner=m;while(owner&&!owner.userData.componentId)owner=owner.parent;if(owner===g&&m.isMesh&&m.material.emissive){m.material.emissive.setHex(0x6d4516);m.material.emissiveIntensity=['lens.housing','lens.front','head.plate'].includes(id)?.13:.6;}});
  }
  function installHead(candidate) {
    const {components,names}=headNodes(candidate),old=headRoot;
    const nextMount=names.get('maxima30.payloadMount'),nextTilt=names.get('maxima30.tiltPivot');
    nextMount.add(payload);nextTilt.add(bars);
    headRoot=candidate;root.add(headRoot);
    fixed=names.get('maxima30.fixedStructure');pan=names.get('maxima30.panPivot');shell=names.get('maxima30.shell');
    tilt=nextTilt;tiltStructure=names.get('maxima30.tiltStructure');plate=components.get('head.plate');payloadMount=nextMount;
    panLock=components.get('head.panLock');tiltLock=components.get('head.tiltLock');
    for(const [id,node] of components)parts.set(id,node);
    movable['head.counterbalance']=names.get('head.counterbalance.grip');
    for(const id of ['head.tiltDrag','head.panDrag'])movable[id]=names.get(id+'.rotor');
    disposeTree(old);
  }
  function dispose(){disposeTree(root);}
  return {root,parts,get pan(){return pan;},get tilt(){return tilt;},get headRoot(){return headRoot;},payload,lensGroup,bodyGroup,tripod,setScope,setPose,setHighlight,dispose,installHead,exportHead:()=>exportHead(headRoot.getObjectByName('maxima30.head')||headRoot)};
}
