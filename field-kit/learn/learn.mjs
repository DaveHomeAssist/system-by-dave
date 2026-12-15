import { firstGig, roles, studyCards } from './content.mjs';

const el = id => document.getElementById(id);
const memory = new Map();
function read(key) { try { return memory.get(key) ?? sessionStorage.getItem(key); } catch { return memory.get(key); } }
function save(key,value) { memory.set(key,value); try { sessionStorage.setItem(key,value); } catch { /* Progress remains in this tab. */ } }
function node(tag,text) { const item=document.createElement(tag); if (text !== undefined) item.textContent=text; return item; }
function button(text,act) { const b=node('button',text);b.type='button';b.addEventListener('click',act);return b; }
function download(filename,text) {
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  const a=node('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exercise(id,cards,title) {
  const area=el(id), key='av.learn.'+id+'.v1';
  const saved=Number(read(key));
  let index=Number.isInteger(saved) && saved >= 0 && saved<=cards.length ? saved : 0;
  function draw(focus = false) {
    const completed=index===cards.length;
    const heading=node('h3',completed ? title+' complete' : (index+1)+' of '+cards.length+' · '+cards[index].topic);
    heading.tabIndex=-1; area.replaceChildren(heading);
    if (completed) {
      area.append(node('p',id==='first-exercise' ? 'You checked the program path, removed a damaged cord from service, verified the recording feed and backup source, and cleared the exit route.' : 'You reviewed two original situations in each of the four CTS duties.'));
      const handoff=cards.map((card,n)=>(n+1)+'. '+card.topic+'\n'+card.answers[card.right]+'\n'+card.reason).join('\n\n');
      area.append(button('Download practice summary',()=>download(id+'-summary.txt',title+'\n\n'+handoff+'\n')),button('Start again',()=>{index=0;save(key,'0');draw(true);}));
    } else {
      const card=cards[index], group=node('fieldset'), legend=node('legend',card.prompt);
      const feedback=node('p');feedback.setAttribute('role','status');feedback.className='result';
      const next=button(index+1===cards.length?'Finish practice':'Next situation',()=>{index++;save(key,String(index));draw(true);});
      next.disabled=true;group.append(legend);
      card.answers.forEach((answer,i)=>{
        const label=node('label'), input=node('input');input.type='radio';input.name=id+'-choice';
        input.addEventListener('change',()=>{
          const correct=i===card.right;
          feedback.textContent=correct?'Correct. '+card.reason:'Try another response. '+card.reason;
          next.disabled=!correct;
        });
        label.append(input,document.createTextNode(answer));group.append(label);
      });
      area.append(group,feedback,next);
    }
    if(focus)heading.focus();
  }
  draw();
}
exercise('first-exercise',firstGig,'Ballroom keynote');
exercise('cts-exercise',studyCards,'CTS study cards');

const picker=el('role'), evidence=el('evidence'), exportRole=el('export-role');
roles.forEach(role=>picker.add(new Option(role.name,role.id)));
function selectedRole() { return roles.find(role=>role.id===picker.value); }
function showRole(){
  const role=selectedRole();el('role-path').hidden=!role;
  if(!role)return;
  el('role-title').textContent=role.name;el('role-brief').textContent=role.brief;
  el('role-steps').replaceChildren(...role.steps.map(step=>node('li',step)));
  el('role-tool').href=role.tool[1];el('role-tool').textContent='Open '+role.tool[0];
  el('role-check').textContent=role.check;evidence.value=read('av.learn.role.'+role.id+'.v1') || '';
  exportRole.disabled=!evidence.value.trim();el('role-status').textContent='';
}
picker.addEventListener('change',showRole);
evidence.addEventListener('input',()=>{
  const role=selectedRole();if(!role)return;
  save('av.learn.role.'+role.id+'.v1',evidence.value);
  exportRole.disabled=!evidence.value.trim();
});
exportRole.addEventListener('click',()=>{
  const role=selectedRole();if(!role || !evidence.value.trim())return;
  download(role.id+'-practice-handoff.txt',[role.name,role.brief,role.check,'',evidence.value.trim(),''].join('\n'));
  el('role-status').textContent='Downloaded the '+role.name+' practice handoff.';
});
