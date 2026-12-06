// The same terms and definitions serve the Field Kit and the Daily reader.
const terms = [
  ['genlock', 'Genlock', /\bgenlock\b/i, 'Locks the timing of a video device to a common reference so its output frames align with other devices.'],
  ['timecode', 'Timecode', /\btime\s?code\b/i, 'Labels frames with hours, minutes, seconds and frame numbers. Matching labels alone do not align the video signals.'],
  ['edid', 'EDID', /\bEDID\b/i, 'Extended Display Identification Data. A display or intermediary reports its supported signal formats to a source.'],
  ['hdcp', 'HDCP', /\bHDCP\b/i, 'High-bandwidth Digital Content Protection. Devices authenticate before protected content can pass over the link.'],
  ['chroma', 'Chroma sampling', /\bchroma|4:[24]:[024]/i, 'Describes how often color-difference samples are recorded relative to luma. In 4:2:2, each row has half as many samples of each color-difference component as luma samples.'],
  ['bit-depth', 'Bit depth', /\b(bit depth|\d+[- ]bit)\b/i, 'The bits available to encode a component sample. Ten bits provide 1,024 possible code values before a signal range is selected.'],
  ['ptp', 'PTP', /\bPTP\b|precision time protocol/i, 'Precision Time Protocol. Devices exchange timing messages to synchronize clocks across a network.'],
  ['multicast', 'Multicast', /\bmulticast\b/i, 'A sender addresses a stream to a group. The network forwards copies toward receivers that need the group.'],
  ['uplink', 'Uplink', /\buplink\b/i, 'A network link connecting one switch to another part of the network. Streams sharing it consume the available bandwidth in their direction of travel.'],
  ['pitch', 'Pixel pitch', /\bpixel pitch\b/i, 'The center-to-center distance between adjacent picture elements, usually stated in millimeters for an LED wall.'],
  ['throw', 'Throw ratio', /\bthrow ratio\b/i, 'Projection distance divided by image width. Use the same units for both measurements and the lens maker’s distance reference.'],
  ['universe', 'DMX universe', /\bDMX\b|DMX universe/i, 'One address space containing up to 512 DMX control slots. A fixture can use several consecutive slots.'],
  ['headroom', 'Headroom', /\bheadroom\b/i, 'In audio, the level margin between the operating signal and the point where a stage clips.'],
  ['sdi', 'SDI', /\bSDI\b/i, 'Serial Digital Interface. A family of digital video links that can carry picture, embedded audio and ancillary data.'],
  ['frame-rate', 'Frame rate', /\bframe[- ]rate|\bfps\b|frames per second/i, 'The number of frames per second. For example, 60 and 60,000/1,001 frames per second are different rates.'],
];
const definitions = new Map(terms.map(([key,label,pattern,definition])=>[key,{label,pattern,definition}]));
const tip = document.createElement('div');
tip.id = 'av-term-definition';
tip.className = 'av-term-tip';
tip.setAttribute('role','tooltip');
tip.hidden = true;
let active = null;
let pointerButton = null;

function close() {
  active?.removeAttribute('aria-describedby');
  active = null;
  tip.hidden = true;
}
function place() {
  if (!active) return;
  const box = active.getBoundingClientRect();
  const height = tip.offsetHeight;
  const width = tip.offsetWidth;
  const gap = 8;
  tip.style.left = Math.max(gap, Math.min(box.left, document.documentElement.clientWidth - width - gap))+'px';
  const top = box.bottom + gap + height <= innerHeight ? box.bottom + gap : box.top - height - gap;
  tip.style.top = Math.max(gap, Math.min(top, innerHeight - height - gap))+'px';
}
function open(button) {
  if (active !== button) close();
  active = button;
  tip.textContent = definitions.get(button.dataset.term).definition;
  button.setAttribute('aria-describedby',tip.id);
  tip.hidden = false;
  place();
}
function mount(host) {
  const nodes = host.dataset.dailyTerms ? [...document.querySelectorAll('#title,#readerFact,#readerWhy p,#readerCheck p')] : [];
  let previous = null;
  function render() {
    const content = nodes.map(node=>node.textContent).join(' ');
    const keys = nodes.length ? terms.filter(row=>row[2].test(content)).map(row=>row[0]).slice(0,4)
      : (host.dataset.avTerms||'').split(' ').filter(key=>definitions.has(key));
    const signature = keys.join(' ');
    if (signature===previous) return;
    previous = signature;
    if (active && host.contains(active)) close();
    host.replaceChildren();
    host.hidden = !keys.length;
    if (!keys.length) return;
    host.setAttribute('role','group');
    host.setAttribute('aria-label','Glossary');
    const caption = document.createElement('strong');
    caption.textContent = 'Glossary';
    host.append(caption);
    for (const key of keys) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.term = key;
      button.textContent = definitions.get(key).label;
      host.append(button);
    }
  }
  if (nodes.length) {
    const observer = new MutationObserver(render);
    for (const node of nodes) observer.observe(node,{childList:true,subtree:true,characterData:true});
  }
  render();
}
const buttonAt = event => event.target.closest?.('[data-av-terms] button[data-term]');
document.body.append(tip);
document.querySelectorAll('[data-av-terms]').forEach(mount);
document.addEventListener('pointerdown',event=>{
  pointerButton = buttonAt(event) || null;
  if (!pointerButton && !tip.contains(event.target)) close();
});
document.addEventListener('pointercancel',()=>{pointerButton=null;});
document.addEventListener('focusin',event=>{
  const button=buttonAt(event);
  if(button && button!==pointerButton)open(button);
  else if(!button)close();
});
document.addEventListener('focusout',event=>{if(event.target===active)close();});
document.addEventListener('click',event=>{
  const button=buttonAt(event);
  if(button){if(button===active)close();else open(button);}
  pointerButton=null;
});
document.addEventListener('keydown',event=>{
  pointerButton=null;
  if(event.key==='Escape' && active){event.stopPropagation();event.preventDefault();close();}
},true);
window.addEventListener('resize',place);
document.addEventListener('scroll',close,true);
