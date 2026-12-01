import {macroGuide} from './ion-control-help.js';
const tasks=[
 {title:'Start learning',prompt:'You are in Live. Macro 901 is unused. Which command starts recording actions into it?',choices:['[Macro] [901] [Enter]','[Learn] [901] [Enter]','[Record] [Sub] [901] [Enter]'],correct:1,feedback:['Macro runs an existing macro. It does not begin capturing actions.','Learning Macro 901: subsequent actions will be captured.','Record Sub stores a look in a submaster, not a macro sequence.']},
 {title:'Capture the action',prompt:'Capture an action that sets training channel 1 to 50%.',choices:['[1] [At] [5] [0] [Enter]','[1] [Full] [Enter]','[Clear]'],correct:0,feedback:['Channel 1 is now 50% in this example; the command is captured.','Full would set 100%, which is the wrong destination for this task.','Clear affects the command line and is itself recorded. It does not create the intended level.']},
 {title:'End capture',prompt:'The intended action has been captured. How do you finish learning?',choices:['[Clear]','[Record] [Enter]','[Learn]'],correct:2,feedback:['Clear is captured as another action; it does not finish learning.','Record addresses a record target. Use the control that ends macro learning.','Learning ends. Macro 901 now contains the captured level command.']},
 {title:'Inspect the result',prompt:'Before running the macro, where can you review and edit its captured commands?',choices:['[Macro] [901] [Enter]','[Macro] [Macro]','[Sub] [901] [Enter]'],correct:1,feedback:['That runs the macro immediately. Inspect its contents first.','The Macro Editor opens. Select macro 901 to review the recorded command.','Sub 901 is a different record target and will not show the macro’s commands.']},
 {title:'Recall the action',prompt:'Return to Live after inspecting the example macro. Which command runs it again?',choices:['[Learn] [901] [Enter]','[Macro] [901] [Enter]','[Clear] [Enter]'],correct:1,feedback:['Learn starts capture; it is not the recall operation.','Macro 901 runs the captured command, setting training channel 1 to 50%.','Clearing the command line does not execute a macro.']}
];
export function createMacroPractice(){
 let state;
 function reset(){state={step:0,accepted:false,complete:false,feedback:'',wrongChoices:[],firstChoices:[],hints:0,revealed:false,demonstrated:false,learning:false,captured:[],channel:0,editor:false};}
 reset();
 return {reset,get state(){return structuredClone(state);},get task(){return tasks[state.step];},get total(){return tasks.length;},
  reviewDemo(){state.demonstrated=true;},
  hint(){if(state.complete||state.accepted)return;state.hints++;state.revealed=true;state.feedback='Try '+tasks[state.step].choices[tasks[state.step].correct]+'. This attempt now includes help.';},
  choose(index){if(state.complete||state.accepted)return;const t=tasks[state.step];if(!Number.isInteger(index)||!t.choices[index])return;if(state.firstChoices[state.step]===undefined)state.firstChoices[state.step]=index;state.feedback=t.feedback[index];if(index!==t.correct){state.wrongChoices.push({step:state.step,choice:index});return;}
   state.accepted=true;if(state.step===0)state.learning=true;if(state.step===1){state.channel=50;state.captured=['[1] [At] [5] [0] [Enter]'];}if(state.step===2)state.learning=false;if(state.step===3)state.editor=true;if(state.step===4)state.complete=true;
  },
  next(){if(state.accepted&&!state.complete){state.step++;state.accepted=false;state.feedback='';}}
 };
}
export function mountIonGuide({document,select,startSubLesson}){
 const $=id=>document.querySelector('#'+id);const practice=createMacroPractice();let selected=null;
 const subControls=new Set(['ion-record','ion-record-only','ion-sub','ion-clear','ion-sneak','ion-enter','ion-fader-control','ion-master-load']);
 const related={
  'ion-learn':['ion-macro','ion-clear','ion-live'],
  'ion-macro':['ion-learn','ion-escape'],
  'ion-record':['ion-record-only','ion-sub','ion-sneak'],
  'ion-record-only':['ion-record','ion-sub'],
  'ion-clear':['ion-sneak','ion-learn'],
  'ion-sneak':['ion-clear','ion-sub']
 };
 function renderPractice(){
  const s=practice.state,t=practice.task;$('macroTask').textContent=s.complete?'Macro practice complete':t.title;$('macroProgress').textContent='STEP '+(s.step+1)+' / '+practice.total;
  $('macroPrompt').textContent=s.complete?'You captured an action, ended learning, inspected it and recalled it. This result covers the training sequence only.':t.prompt;
  $('macroState').textContent=(s.learning?'Learning Macro 901':s.captured.length?'Macro 901 stored':'Live · no macro captured')+' · training channel 1: '+s.channel+'%'+(s.editor?' · editor inspected':'');
  $('macroCaptured').textContent=s.captured.length?'Captured: '+s.captured.join(' '):'Captured: nothing yet';
  $('macroChoices').replaceChildren();if(!s.complete)for(const [i,label] of t.choices.entries()){const button=document.createElement('button');button.textContent=label;button.disabled=s.accepted;button.onclick=()=>{practice.choose(i);renderPractice();if(practice.state.complete)$('macroRestart').focus?.();else if(practice.state.accepted)$('macroNext').focus?.();else $('macroPrompt').focus?.();};$('macroChoices').append(button);}
  $('macroFeedback').textContent=s.feedback;
  $('macroResult').textContent=s.complete?'Completed '+(s.revealed||s.demonstrated?'with help':'without answer reveals')+' · '+s.wrongChoices.length+' incorrect choices · '+s.firstChoices.filter((answer,i)=>answer===tasks[i].correct).length+'/'+tasks.length+' correct first choices. No field check has been recorded.':'';
  $('macroNext').hidden=s.complete;$('macroNext').disabled=!s.accepted;$('macroHint').hidden=s.complete;$('macroHint').disabled=s.accepted;
 }
 $('macroExample').addEventListener?.('toggle',()=>{if($('macroExample').open){practice.reviewDemo();renderPractice();}});
 $('macroNext').onclick=()=>{practice.next();renderPractice();$('macroPrompt').focus?.();};
 $('macroHint').onclick=()=>{practice.hint();renderPractice();};
 $('macroRestart').onclick=()=>{practice.reset();if($('macroExample').open)practice.reviewDemo();renderPractice();$('macroPrompt').focus?.();};
 $('macroClose').onclick=()=>{$('controlLesson').hidden=true;$('startLesson').setAttribute('aria-expanded','false');$('startLesson').focus?.();};
 function update(id,components){
  if(id===selected)return;selected=id;const c=components[id],macro=['ion-learn','ion-macro'].includes(id);
  $('controlLesson').hidden=true;$('startLesson').setAttribute('aria-expanded','false');$('macroGuide').hidden=!macro;
  $('sourceSection').textContent=c.source_section||'Manufacturer reference for this component';
  $('relatedControls').replaceChildren();for(const other of related[id]||[]){if(!components[other])continue;const button=document.createElement('button');button.textContent=components[other].label;button.onclick=()=>{select(other,true);$('detailTitle').focus?.();};$('relatedControls').append(button);}
  $('relatedGroup').hidden=!$('relatedControls').children.length;
  const sub=subControls.has(id)||id.startsWith('wing-');$('startLesson').hidden=!(macro||sub);
  $('startLesson').textContent=macro?'Try learning a macro':'Practice this submaster workflow';
  $('startLesson').onclick=macro?()=>{$('controlLesson').hidden=false;$('startLesson').setAttribute('aria-expanded','true');renderPractice();$('macroPrompt').focus?.();}:startSubLesson;
 }
 // Content uses text nodes; component labels and training commands are not HTML templates.
 $('macroBefore').textContent=macroGuide.before;$('macroMistake').textContent=macroGuide.mistake;$('macroScope').textContent=macroGuide.scope;
 for(const [title,command,observation]of macroGuide.steps){const li=document.createElement('li');const strong=document.createElement('strong');strong.textContent=title;const code=document.createElement('code');code.textContent=command;const p=document.createElement('p');p.textContent=observation;li.append(strong,code,p);$('macroWalkthrough').append(li);}
 renderPractice();return {update,practice};
}
