const field=document.querySelector('#query'), category=document.querySelector('#category');
const list=document.querySelector('#results'), status=document.querySelector('#match-count');
const normalize=value=>value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function render(records) {
  const words=normalize(field.value).split(' ').filter(Boolean);
  const rows=records.filter(row=>!category.value||row.category===category.value).map(row=>{
    const title=normalize(row.title), terms=normalize(row.keywords);
    const joined=title+' '+terms;
    const score=words.every(word=>joined.includes(word))?words.reduce((sum,word)=>sum+(title.includes(word)?4:1),1):0;
    return {row,score};
  }).filter(match=>match.score).sort((a,b)=>b.score-a.score||a.row.title.localeCompare(b.row.title));
  status.textContent=rows.length+' '+(rows.length===1?'result':'results');
  const fragment=document.createDocumentFragment();
  for(const {row} of rows){
    const item=document.createElement('li'),link=document.createElement('a'),kind=document.createElement('span');
    link.href=row.href;link.textContent=row.title;kind.textContent=row.category;
    item.append(link,kind);fragment.append(item);
  }
  list.replaceChildren(fragment);
}
field.value=new URLSearchParams(location.search).get('q')||'';
try {
  const response=await fetch('./catalog.json');if(!response.ok)throw Error('Search unavailable');
  const records=await response.json();
  for(const input of [field,category])input.addEventListener('input',()=>render(records));
  render(records);
}catch {status.textContent='Search could not load. Reconnect and reload the page.';}
