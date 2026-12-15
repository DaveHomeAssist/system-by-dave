'use strict';
const {isDeepStrictEqual}=require('node:util');

function lessonContent(record){
  // The formerly current edition moves to the archive when the next one arrives.
  const {current,...lesson}=record;
  return lesson;
}

function verifyEditionHistory(published, candidate, publishedCards, candidateCards){
  const incoming=new Map(candidate.map(record=>[record.id,record]));
  const publishedIds=new Set(published.map(record=>record.id));
  for(const previous of published){
    const entry=incoming.get(previous.id);
    if(!entry)throw Error('Candidate omits published edition '+previous.id);
    if(entry.date!==previous.date)throw Error('Candidate reassigns the date of published edition '+previous.id);
  }
  const additions=candidate.filter(record=>!publishedIds.has(record.id));
  // The existing correction workflow can re-export the same set of dated editions.
  if(!additions.length)return;

  const dates=new Set(published.map(record=>record.date));
  let nextId=Math.max(0,...publishedIds)+1;
  for(const edition of additions.sort((a,b)=>a.id-b.id)){
    if(edition.id!==nextId)throw Error('Expected new edition ID '+nextId+', received '+edition.id);
    if(dates.has(edition.date))throw Error('An edition already occupies '+edition.date);
    dates.add(edition.date);
    nextId++;
  }
  for(const previous of published){
    if(!isDeepStrictEqual(lessonContent(previous),lessonContent(incoming.get(previous.id))))
      throw Error('New edition changes published lesson '+previous.id);
  }
  const digests=new Map(candidateCards.map(file=>[file.name,file.sha256]));
  for(const file of publishedCards){
    if(digests.get(file.name)!==file.sha256)throw Error('New edition changes published story card '+file.name);
  }
}

// IDs 1 through 53 are reserved forever. A clean publish must remove the files
// themselves because the primary Pages job also serves the directory directly.
const firstFieldNote=54;
function verifyFieldNotes(rows) {
  if (!Array.isArray(rows)||!rows.length) throw Error('Missing Field Notes');
  let later;
  for (const [i,row] of rows.entries()) {
    if (row.id!==firstFieldNote+rows.length-1-i) throw Error('Retired, missing or reassigned ID in Field Notes');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.date) || !Number.isFinite(Date.parse(row.date)) ||
        new Date(row.date).toISOString().slice(0,10)!==row.date ||
        (later && row.date>=later) || (row.id===firstFieldNote && row.date!=='2026-12-14'))
      throw Error('Invalid Field Notes chronology');
    if (Boolean(row.current)!==(i===0)) throw Error('Only the newest issue may be current');
    const content=[row.title,row.fact,row.why,row.takeaway,row.sourceLabel,row.sourceUrl,row.illustration?.body,row.illustration?.caption];
    if (content.some(value=>typeof value!=='string'||!value.trim()) || new URL(row.sourceUrl).protocol!=='https:')
      throw Error('Incomplete Field Note '+row.id);
    later=row.date;
  }
}

function verifyFieldRelease(root) {
  const fs=require('node:fs'), path=require('node:path');
  const read=name=>fs.readFileSync(path.join(root,name));
  const digest=bytes=>require('node:crypto').createHash('sha256').update(bytes).digest('hex');
  const manifest=JSON.parse(read('release.json'));
  const html=read('index.html');
  const entries=html.toString().split('<script id="archive-data" type="application/json">');
  if (entries.length!==2) throw Error('Expected one public collection');
  const rows=JSON.parse(entries[1].split('</script>')[0]);
  verifyFieldNotes(rows);
  if (manifest.collection!=='field-notes' || manifest.editions!==rows.length ||
      manifest.publicSha256!==digest(html) || manifest.files.length!==rows.length*2)
    throw Error('Wrong collection or release receipt');
  const expected=new Map();
  for (const row of rows) for (const ext of ['svg','png'])
    expected.set('Edition '+String(row.id).padStart(3,'0')+'.'+ext,row);
  const disk=fs.readdirSync(path.join(root,'Story Cards'));
  if (disk.length!==expected.size || disk.some(name=>!expected.has(name))) throw Error('Unlisted or missing Field Notes assets');
  for (const file of manifest.files) {
    const row=expected.get(file.name);
    if (!row||file.id!==row.id||file.title!==row.title||file.date!==row.date||
        digest(read('Story Cards/'+file.name))!==file.sha256) throw Error('Unexpected story receipt '+file.name);
    expected.delete(file.name);
  }
  if (expected.size) throw Error('Missing story receipt');
}
module.exports={verifyEditionHistory,verifyFieldNotes,verifyFieldRelease};
