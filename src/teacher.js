import {QUESTIONS,TOPICS} from './questions.js';
import {goals,summary,progress,towns,csv} from './schoolModel.js';
import {request} from './cloud.js';
import './teacher.css';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const topics=Object.keys(TOPICS),names=['CIA triad','Passwords','Authentication','Malware','Linux','Binary','Networks','Social eng.'];
const pct=n=>n==null?'—':Math.floor(n)+'%';
const village=t=>['Thornhollow','Kingsgate','Ironvault','Mirefen','Deepdelve','Lumenspire','Stormwatch','Mummer’s Crossing'][towns.indexOf(t)];
const active=p=>Date.now()-Date.parse(p.seen)<90000;
const grade=(q,t)=>{
 const rows=Object.values(q?.results||{}).filter(x=>x.topic===t);
 return rows.length?100*rows.filter(x=>x.first).length/rows.length:null;
};
const opt=(v,label,selected=false)=>'<option value="'+esc(v)+'" '+(selected?'selected':'')+'>'+esc(label)+'</option>';
const button=(text,action,k='')=>'<button data-do="'+action+'" data-id="'+esc(k)+'">'+esc(text)+'</button>';
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const badge=n=>'<span class="grade '+(n==null?'none':n<70?'red':n<80?'amber':'green')+'">'+pct(n)+'</span>';
const label=(t,x)=>'<label>'+t+x+'</label>';
const input=(name,attrs='')=>'<input required name="'+name+'" '+attrs+'>';
const select=(name,options)=>'<select name="'+name+'">'+options+'</select>';
const places=select('place',towns.map(t=>opt(t,village(t))).join(''));
const form=(id,html,submit)=>'<form id="'+id+'">'+html+'<button>'+submit+'</button></form>';
const controls={elixirs:'Grant 3 elixirs',unlock:'Unlock village',guardian:'Reset guardian',restore:'Restore previous save',rotate:'Replace recovery code',reset:'Reset adventure'};
function download(filename,rows){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv(rows)],{type:'text/csv;charset=utf-8'}));a.download=filename+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
export function teacher(demo=null){
 document.title='Royal Command Center · CyberCrown';
 document.body.className='council';
 document.body.innerHTML='<main id="council"></main><dialog><h2></h2><p></p><button>Close</button></dialog>';
 const root=document.querySelector('#council'),dialog=document.querySelector('dialog');
 dialog.querySelector('button').onclick=()=>dialog.close();
 const notice=(title,msg)=>{dialog.querySelector('h2').textContent=title;dialog.querySelector('p').textContent=msg;dialog.showModal()};
 let token='',data={players:[],classes:[]},code='',page='Roster',id='',filter='',busy=false,last='';
 const api=body=>demo?demo(body):request(body,token);
 const current=()=>data.classes.find(c=>c.code===code);
 const people=()=>data.players.filter(p=>p.room===code);
 const person=()=>people().find(p=>p.id===id);
 const crest='<svg viewBox="0 0 40 40" width="42" aria-hidden="true"><path fill="#d7a451" d="M4 6h32v19l-5 6-11 7-11-7-5-6z"/><path fill="#14243b" d="M7 9h26v15l-4 5-9 5-9-5-4-5z"/><path fill="#ffd887" d="M10 13h3v3h4v-3h2v-3h2v3h2v3h4v-3h3v9H10zm1 11h18v2H11z"/></svg>';
 const header='<header>'+crest+'<div><small>CYBERCROWN　 /　 TEACHER</small><h1>Royal Command Center</h1></div>'+(demo?'<em>FICTIONAL DATA</em>':'')+'</header>';
 function login(){
 root.innerHTML=header+'<section class="login"><small>THE ROYAL ARCHIVE</small><h2>Teacher sign in</h2>'+form('login',label('Email',input('email','type=email autocomplete=username'))+label('Password',input('password','type=password autocomplete=current-password')),'Enter dashboard')+'<p><a href="./">Return to the game</a></p></section>';
 }
 async function refresh(){
  data=await api({op:'dashboard'});if(!current())code=(data.classes.find(c=>!c.archived)||data.classes[0])?.code||'';
  last=new Date().toLocaleTimeString();draw();
 }
 function details(p){
  const q=p.quest,s=summary(q);
  const missed=QUESTIONS.filter(x=>q?.results?.[x.id]?.first===false);
  return '<div class="line">'+button('← Roster','tab','Roster')+button('Student CSV','one')+button('Print report','print')+'</div><h2>'+esc(p.alias)+' · '+esc(q?.hero?.className||q?.hero?.cls||'No quest yet')+'</h2><p>'+s.correct+' of '+s.attempted+' correct on first attempt · '+pct(s.accuracy)+' · '+s.minutes+' min in session · '+s.villages+' villages · '+s.guardians+' seals · '+s.artifacts+' artifacts · Hollow King '+(s.victory?'defeated':'remaining')+'</p>'+
  table(['Topic','First attempt','Missed questions'],topics.map(t=>[esc(TOPICS[t]),badge(grade(q,t)),missed.filter(x=>x.topic===t).map(x=>'<details><summary>'+esc(x.id)+' · '+esc(x.prompt)+'</summary>'+esc(x.explain)+'<p>Recorded trials since tracking began · '+(Number(q.attempts?.[x.id]?.count)||0)+'</p></details>').join('')||'—']))+
  '<section class="manage"><h3>Teacher controls</h3>'+form('control',label('Action',select('action',Object.entries(controls).map(([v,k])=>opt(v,k)).join('')))+label('Village for unlock or guardian reset',places),'Review change')+'<p>Controls apply when the student rejoins. Restore returns to the previous server checkpoint. A guardian reset keeps historical first attempts.</p><h3>Override history</h3>'+audit(p)+'</section>';
 }
 function audit(row){return row.audit.map(x=>'<p>'+esc(new Date(x.at).toLocaleString())+' · '+esc(x.event)+'</p>').join('')||'<p>No overrides recorded.</p>'}
 function report(c,ps){
 const total=ps.map(p=>summary(p.quest)),n=total.reduce((a,s)=>a+s.attempted,0),right=total.reduce((a,s)=>a+s.correct,0);
 const watching=total.filter(s=>s.accuracy!=null&&s.accuracy<70).length;
 const metrics=[['Wardens',ps.length,ps.filter(active).length+' recently active'],['First attempts',pct(n?right*100/n:null),right+' / '+n+' correct'],['Villages',total.reduce((a,s)=>a+s.villages,0),'of '+ps.length*8+' restored'],['Guardian seals',total.reduce((a,s)=>a+s.guardians,0),'of '+ps.length*8+' earned'],['Needs review',watching,'below 70%'],['Hollow King',total.filter(s=>s.victory).length,'victories']];
 const shown=ps.filter(p=>p.alias.includes(filter.toLowerCase()));
 return '<div class="stats">'+metrics.map(([t,num,sub])=>'<article><small>'+t+'</small><strong>'+num+'</strong>'+sub+'</article>').join('')+'</div><section><div class="line"><h2>Class roster</h2>'+form('search','<input name="search" placeholder="Find an alias" aria-label="Find an alias" value="'+esc(filter)+'">','Filter')+button('Export class CSV','csv')+'</div>'+
 table(['Warden','Last contact','First attempts','Villages','Guardians','Artifacts','Decrees','King'],shown.map(p=>{
  const s=summary(p.quest);return [button(p.alias,'student',p.id),active(p)?'<span class="live">● Active</span>':p.seen?esc(new Date(p.seen).toLocaleString()):'Not joined',badge(s.accuracy)+' '+s.correct+'/'+s.attempted,s.villages+'/8',s.guardians+'/8',s.artifacts+'/8',c.tasks.filter(t=>progress(p.quest,t).done).length+'/'+c.tasks.length,s.victory?'★ Won':'—']
 }))+'<p>Click an alias for missed questions and recovery. Active means contact in the last 90 seconds. Decrees count existing progress. No attempts are shown as a dash.</p></section>';
 }
 function heat(ps){
 const misses=QUESTIONS.map(q=>[q,ps.filter(p=>p.quest?.results?.[q.id]?.first===false).length,ps.filter(p=>p.quest?.results?.[q.id]).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 return '<section><h2>Topic mastery</h2><p>Green 80% and above · Amber 70–79% · Coral below 70% · Dash means unattempted</p>'+table(['Warden',...names],ps.map(p=>[button(p.alias,'student',p.id),...topics.map(t=>badge(grade(p.quest,t)))]))+'</section><section><div class="line"><h2>Most missed questions</h2>'+button('Topic CSV','topics')+'</div>'+table(['Question','Topic','Missed','Attempts'],misses.map(([q,m,n])=>[esc(q.prompt),esc(TOPICS[q.topic]),m,n]))+'</section>';
 }
 function assignments(c,ps){
 return '<section><h2>Issue a Royal Decree</h2><p>Applies to this class. Existing progress counts. Dates are reminders, not cutoffs.</p>'+form('assign',label('Decree',input('title','maxlength=60 placeholder="The First Expedition"'))+label('Requirement',select('goal',Object.entries(goals).map(([v,k])=>opt(v,k)).join('')))+label('Target',input('target','type=number min=1 max=86 value=1'))+label('Artifact village',places)+label('Min. accuracy %',input('min','type=number min=0 max=100 value=0'))+label('Due date',input('due','type=date')),'Assign')+'</section>'+c.tasks.map(t=>{
 const won=ps.filter(p=>progress(p.quest,t).done);
 return '<section><div class="line"><h2>'+esc(t.title)+'</h2>'+button('Withdraw','remove',t.id)+'</div><p>'+esc(goals[t.goal])+' × '+t.target+(t.goal==='artifact'?' · '+village(t.place):'')+' · '+t.min+'% minimum · due '+esc(t.due)+' · '+won.length+'/'+ps.length+' complete</p>'+table(['Alias','Progress','Accuracy','Status'],ps.map(p=>[esc(p.alias),progress(p.quest,t).n+'/'+t.target,pct(summary(p.quest).accuracy),won.includes(p)?'✓ Complete':'In progress']))+'</section>'
 }).join('');
 }
 function settings(c){
 return '<section><h2>Create class</h2>'+form('create',label('Class name',input('title','maxlength=42 placeholder="Cybersecurity 1"'))+label('Period',select('period',Array.from({length:8},(_,j)=>opt(j+1,j+1)).join(''))),'Create class')+'</section>'+(c?'<section><h2>Class code · '+esc(c.code)+'</h2><p>Add an alias for each student and share the resulting private recovery code with that student only. Use 2–24 letters, numbers, underscores or hyphens.</p>'+form('enroll',label('Alias',input('alias','pattern="[A-Za-z0-9_\\-]{2,24}" autocomplete=off')),'Create recovery code')+'<hr><div class="line">'+button(c.practice?'End practice':'Enable practice','practice')+button(c.archived?'Reopen class':'Archive class','archive')+'</div><p>Have students sign out before switching modes. Practice changes are discarded. Archived classes retain reports and block student access.</p>'+audit(c)+'</section>':'');
 }
 function draw(){
 const c=current(),ps=people();if(!c)page='Classes';
 root.innerHTML=header+'<div class="line bar">'+select('room',data.classes.map(x=>opt(x.code,'P'+x.period+' · '+x.title+(x.archived?' (archive)':'')+(x.practice?' (practice)':''),x.code===code)).join(''))+'<span>Updated '+esc(last)+'</span>'+button('Refresh','refresh')+button(demo?'Reset demo':'Sign out','logout')+'</div><nav>'+['Roster','Mastery','Decrees','Classes'].map(t=>'<button data-do="tab" data-id="'+t+'" aria-pressed="'+(page===t)+'">'+t+'</button>').join('')+'</nav>'+
 (person()?'<section>'+details(person())+'</section>':page==='Classes'?settings(c):page==='Mastery'?heat(ps):page==='Decrees'?assignments(c,ps):report(c,ps))+'<footer>ELDMOOR　◆　'+(demo?'Demo changes last until reload.':'Progress is reported by game clients. Review before grading.')+'</footer>';
 root.querySelector('[name=room]').onchange=e=>{code=e.target.value;filter=id='';draw()};
 }
 function exportRows(kind){
 const c=current(),ps=kind==='one'?[person()]:people();
 let rows=[['Class','Period','Alias','Correct','Attempted','Accuracy %','Villages','Guardians','Artifacts','Hollow King','Minutes','Last contact',...names,...c.tasks.map(t=>t.title)],...ps.map(p=>{
 const s=summary(p.quest);return [c.title,c.period,p.alias,s.correct,s.attempted,s.accuracy?.toFixed(2),s.villages,s.guardians,s.artifacts,s.victory,s.minutes,p.seen,...topics.map(t=>grade(p.quest,t)?.toFixed(2)),...c.tasks.map(t=>progress(p.quest,t).done?'Complete':'Pending')]
 })];
 if(kind==='topics'||kind==='one'){
 const detail=[['Alias','Question ID','Topic','Question','First correct','Recorded trials'],...ps.flatMap(p=>QUESTIONS.filter(q=>p.quest?.results?.[q.id]).map(q=>[p.alias,q.id,TOPICS[q.topic],q.prompt,p.quest.results[q.id].first,Number(p.quest.attempts?.[q.id]?.count)||0]))];
 rows=kind==='one'?[...rows,[],...detail]:detail;
 }
 download('CyberCrown-P'+c.period+'-'+(kind==='one'?person().alias:kind==='csv'?'roster':kind),rows);
 }
 async function run(fn){
 if(busy)return;busy=true;root.inert=true;
 try{await fn()}catch(e){if(e.status===401){token='';login()}notice('Please check',e.message)}finally{busy=false;root.inert=false}
 }
 root.onclick=e=>{
 const el=e.target.closest('[data-do]');if(!el)return;
 const {do:action,id:k}=el.dataset;
 run(async()=>{
 if(action==='tab'){id='';page=k;draw()}
 else if(action==='student'){id=k;draw()}
 else if(action==='logout'){token='';data={classes:[],players:[]};location.reload()}
 else if(action==='refresh')await refresh();
 else if(action==='print')window.print();
 else if(['csv','one','topics'].includes(action))exportRows(action);
 else if(confirm('Confirm '+(action==='remove'?'withdrawal of this decree':action+' mode change')+' for '+current().title+'?')){
 await api({op:action,room:code,rev:current().rev,taskId:k});await refresh()
 }
 });
 };
 root.onsubmit=e=>{
 e.preventDefault();const op=e.target.id,x=Object.fromEntries(new FormData(e.target));
 run(async()=>{
 if(op==='login'){token=(await api({op,...x})).token;await refresh();return}
 if(op==='search'){filter=x.search;draw();return}
 const p=person(),body={op,room:code,rev:current()?.rev,...x};
 if(op==='assign'){
 x.target=Number(x.target);x.min=Number(x.min);
 if(['artifact','victory'].includes(x.goal))x.target=1;
 if(x.target>8&&x.goal!=='attempted')throw Error('Select a target between 1 and 8.');
 body.task=x;
 }
 if(op==='enroll')body.alias=x.alias.toLowerCase();
 if(op==='control'){
 if(!confirm(controls[x.action]+' for '+p.alias+'? This changes the saved account.'))return;
 body.alias=p.alias;body.rev=p.rev;
 }
 const result=await api(body);if(result.code){code=result.code;id=''}
 if(result.recovery)notice('Private code for '+body.alias,'Class '+code+' · '+result.recovery+' · Copy now. This code is shown once.');
 await refresh();
 });
 };
 if(demo)run(refresh);else login();
 setInterval(()=>{if(token&&!busy&&!id&&['Roster','Mastery'].includes(page)&&!document.hidden&&!document.activeElement.closest('form')&&!dialog.open)run(refresh)},30000);
}