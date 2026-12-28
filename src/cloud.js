import {goals,progress} from './schoolModel.js';
// Only the alias and character state travel to the service.
let session=null, timer, flight=false,dirty=false,blocked=false,last=Date.now();
const solo='cybercrown_save_v2';
try{sessionStorage.removeItem('cc-current')}catch{ /* solo storage may still work */ }
export const classroom=()=>session;
export const storage=()=>session?sessionStorage:localStorage;
export const slot=()=>session?'cc-current':solo;
export async function request(body,token){
 const r=await fetch('/api/classroom',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
 const data=await r.json().catch(()=>({error:'Classroom service unavailable.'}));
 if(!r.ok||data.error)throw Object.assign(Error(data.error),{status:r.status});
 return data;
}
function status(text){
 const e=document.getElementById('cc-cloud');if(e)e.textContent=text+' · Class';
}
function clean(q){
 const copy=structuredClone(q);delete copy.student;copy.hero.name=session.login.alias;return copy;
}
export function queueSave(q){
 if(!session||!q?.hero)return;
 if(blocked){status('Rejoin required');return}
 if(session.practice)return;
 const now=Date.now();
 if(!document.hidden)q.activeSeconds=(q.activeSeconds||0)+Math.min(25,Math.floor((now-last)/1000));
 last=now;dirty=true;
 try{localStorage.setItem(session.key,JSON.stringify({rev:session.rev,quest:clean(q)}))}catch{status('Storage full')}
 if(!flight&&!blocked){status('Saving');clearTimeout(timer);timer=setTimeout(sync,650)}
}
async function sync(){
 if(!session||flight||blocked)return;
 flight=true;
 const writing=dirty&&!session.practice;
 try{
  const body={...session.login,op:writing?'save':'pulse',rev:session.rev};
  if(writing){body.quest=clean(session.read());dirty=false}
  const data=await request(body);
  session.tasks=data.tasks;
  if(data.practice!==session.practice){blocked=true;status('Mode changed · rejoin');return}
  session.rev=data.rev;
  if(writing){
   if(dirty)localStorage.setItem(session.key,JSON.stringify({rev:data.rev,quest:clean(session.read())}));
   else localStorage.removeItem(session.key);
  }
  status(session.practice?'Practice':dirty?'Saving':'Synced');
 }catch(e){
  if(writing)dirty=true;
  blocked=[403,409].includes(e.status);
  status(blocked?'Rejoin required':'Offline');
 }finally{flight=false;if(dirty&&!blocked&&navigator.onLine){clearTimeout(timer);timer=setTimeout(sync,5000)}}
}
export function classMenu(modal){
 const m=modal('<h2>Class session</h2><p></p><button class="btn">Close</button><button class="btn ghost">Sign out</button>');
 m.box.querySelector('p').textContent=session.login.alias+' · Period '+session.period+' · '+(blocked?'The server has changed. Your local draft is separate. Sign out and resume to compare.':session.practice?'Practice only. Changes will be discarded.':dirty||flight?'Sync pending. Keep this tab open until synced.':'Last sync successful.');
 const [close,out]=m.box.querySelectorAll('button');close.onclick=m.close;
 out.onclick=()=>{
  if(flight){m.box.querySelector('p').textContent='Finishing the current request. Try sign out again in a moment.';return}
  if((dirty||session.practice)&&!confirm('Leave this session? Practice progress is temporary. Unsynced assessed progress will remain on this browser if storage is available.'))return;
  sessionStorage.removeItem('cc-current');session=null;location.reload();
 };
}
export function decrees(parent,q){
 if(!session)return;
 const head=document.createElement('h3');head.textContent='Royal Decrees';parent.prepend(head);
 const list=document.createElement('div');head.after(list);
 for(const t of session.tasks){
  const p=document.createElement('p'),x=progress(q,t);
  p.textContent=(x.done?'✓ ':'◇ ')+t.title+' · '+goals[t.goal]+(t.goal==='artifact'?' · '+t.place:'')+' '+x.n+'/'+t.target+' · '+t.min+'% minimum · due '+t.due;list.append(p);
 }
 if(!session.tasks.length)list.textContent='No active decrees.';
}
export function join(modal,scene,game){
 const m=modal('<h2>Join your class</h2><p>Use the alias and private recovery code from your teacher. Only enter your real name for the local certificate.</p><form><label>Class code<input required maxlength="10"></label><label>Alias<input required maxlength="24"></label><label>Recovery code<input type="password" required autocomplete="off"></label><label>Certificate name (optional, this tab only)<input maxlength="40"></label><p role="alert"></p><button class="btn">Resume or join</button> <button class="btn ghost" type="button">Back</button></form>');
 const f=m.box.querySelector('form'),[room,alias,secret,name]=f.querySelectorAll('input'),[go,back]=f.querySelectorAll('button');
 back.onclick=m.close;
 f.onsubmit=async e=>{
  e.preventDefault();go.disabled=back.disabled=true;
  try{
   const login={room:room.value.trim().toUpperCase(),alias:alias.value.trim().toLowerCase(),recovery:secret.value.trim().toLowerCase()};
   const data=await request({...login,op:'resume'});
   const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(login.recovery));
   const key='cc-draft-'+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
   let q=data.quest,upload=false;
   const pending=JSON.parse(localStorage.getItem(key)||'null');
   if(!data.practice&&pending){
    if(pending.rev===data.rev){q=pending.quest;upload=true}
    else if(confirm('The server has a newer checkpoint. Discard this browser’s older draft and use the server copy?'))localStorage.removeItem(key);
    else throw Error('Draft retained. Contact your teacher before continuing.');
   }
   if(!q&&!data.practice){
    const old=game.savedQuest();
    if(old?.hero&&confirm('Copy this browser’s solo adventure into this class? Only do this for your own save. Certificate and character names will stay local.')){q=old;upload=true}
   }
   const student={name:name.value.trim()||login.alias,period:String(data.period)};
   sessionStorage.removeItem('cc-current');
   session={...data,key,login,read:()=>game.S};
   last=Date.now();m.close();
   const btn=document.createElement('button');btn.id='cc-cloud';btn.className='hbtn';
   btn.style.cssText='position:fixed;bottom:6px;left:6px;z-index:11;background:#19152f;color:#ffe4aa;border:1px solid #bc965a;padding:6px;font-size:13px';
   document.body.append(btn);btn.onclick=()=>{if(!document.querySelector(".backdrop,.dialog"))classMenu(modal)};
   status(data.practice?'Practice':'Synced');
   if(q){
    if(data.practice){q.unlocked=Object.fromEntries(['thornhollow','kingsgate','ironvault','mirefen','deepdelve','lumenspire','stormwatch','mummers'].map(v=>[v,true]));q.victory=false}
    q.student=student;sessionStorage.setItem(slot(),JSON.stringify(q));scene.action('continue');if(upload)queueSave(game.S);
   }else{game.newState(student);scene.scene.start('Creator')}
   setInterval(()=>{if(session&&!document.hidden&&!blocked){if(!flight&&!dirty&&!session.practice&&game.S?.hero)game.save();else sync()}},20000);
   window.addEventListener('online',sync);
   window.addEventListener('beforeunload',event=>{if(dirty||flight){event.preventDefault();event.returnValue=''}});
  }catch(err){f.querySelector('p').textContent=err.message;go.disabled=back.disabled=false}
 };
}