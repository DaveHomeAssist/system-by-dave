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

module.exports={verifyEditionHistory};
