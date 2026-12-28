import {isDeepStrictEqual} from 'node:util';
import {randomBytes,createHash} from 'node:crypto';
import {change,towns,goals} from '../src/schoolModel.js';
const hash=x=>createHash('sha256').update(x).digest('hex');
const key=()=>randomBytes(16).toString('hex');
const fail=(message,status=400)=>{throw Object.assign(Error(message),{status})};
const str=(x,re)=>typeof x==='string'&&re.test(x)?x:fail('Check the supplied fields.');
const roomCode=x=>str(x,/^[A-F0-9]{10}$/);
const stamp=()=>new Date().toISOString();
const audit=(row,event)=>[{event,at:stamp()},...row.audit].slice(0,100);
const history=p=>p.quest?[{at:stamp(),quest:p.quest},...p.history].slice(0,3):p.history;
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 try{
  if(req.method!=='POST')fail('Use POST.',405);
  const {SUPABASE_URL:url,SUPABASE_SECRET_KEY:secret,CC_TEACHER_ID:teacher}=process.env;
  if(!url||!secret||!teacher)fail('Classroom service is not configured.',503);
  const b=req.body||{},op=b.op;
  if(!req.headers['content-type']?.startsWith('application/json'))fail('JSON required.',415);
  const headers={apikey:secret,'Content-Type':'application/json'};
  async function auth(path,body,token){
   const r=await fetch(url+'/auth/v1/'+path,{method:body?'POST':'GET',headers:{...headers,...(token?{Authorization:'Bearer '+token}:{})},body:body&&JSON.stringify(body)});
   if(!r.ok)fail('Sign in again or check your credentials.',401);
   const data=await r.json();if((data.user||data).id!==teacher)fail('Teacher access required.',403);return data;
  }
  async function db(path,body,method=body?'PATCH':'GET'){
   const r=await fetch(url+'/rest/v1/cc_'+path,{method,headers:{...headers,Prefer:'return=representation'},body:body&&JSON.stringify(body)});
   if(r.status===409)fail('That alias already exists in this class.',409);
   if(!r.ok)fail('Classroom database unavailable.',503);
   const rows=await r.json();
   if(body&&!rows.length)fail('Progress changed elsewhere. Refresh before continuing.',409);
   return rows;
  }
  if(op==='login'){
   const result=await auth('token?grant_type=password',{email:b.email,password:b.password});
   return res.json({token:result.access_token});
  }
  const student=['resume','save','pulse'].includes(op);
  if(!student){
   if(!req.headers.authorization?.startsWith('Bearer '))fail('Teacher sign-in required.',401);
   await auth('user',null,req.headers.authorization.slice(7));
  }
  if(op==='dashboard'){
   const classes=await db('classes?order=period.asc'),players=[];
   for(let offset=0;;offset+=250){
    const batch=await db('players?select=id,alias,room,rev,quest,audit,seen&order=id.asc&limit=250&offset='+offset);
    players.push(...batch);if(batch.length<250)break;
   }
   return res.json({classes,players});
  }
  if(op==='create'){
   const period=Number(str(String(b.period),/^[1-8]$/)),title=str(b.title,/^[a-zA-Z0-9 ._-]{1,42}$/);
   const [room]=await db('classes',{period,title,code:randomBytes(5).toString('hex').toUpperCase()},'POST');
   return res.json({code:room.code});
  }
  const code=roomCode(b.room),roomPath='classes?code=eq.'+code,[room]=await db(roomPath);
  if(!room)fail('Check your class and recovery code.',403);
  if(op==='archive'||op==='practice'||op==='assign'||op==='remove'){
   let patch={};
   if(op==='archive')patch.archived=!room.archived;
   if(op==='practice')patch.practice=!room.practice;
   if(op==='remove')patch.tasks=room.tasks.filter(t=>t.id!==b.taskId);
   if(op==='assign'){
    const {title,goal,place,target,min,due}=b.task;
    str(title,/^[a-zA-Z0-9 ._'-]{1,60}$/);str(due,/^\d{4}-\d\d-\d\d$/);
    if(!Object.hasOwn(goals,goal)||!towns.includes(place)||!Number.isInteger(target)||target<1||target>({artifact:1,victory:1,attempted:86}[goal]||8)||!Number.isInteger(min)||min<0||min>100)fail('Invalid goal or threshold.');
    patch.tasks=[{id:key(),title,goal,place,target,min,due},...room.tasks];
   }
   if(b.rev!==room.rev)fail('Refresh this class.',409);
   await db(roomPath+'&rev=eq.'+room.rev,{...patch,rev:room.rev+1,audit:audit(room,op)});
   return res.json({ok:true});
  }
  if(room.archived)fail('This class is archived.',403);
  const alias=str(b.alias,/^[a-z0-9_-]{2,24}$/);
  if(op==='enroll'){
   const recovery=key();await db('players',{room:code,alias,credential:hash(recovery)},'POST');return res.json({recovery});
  }
  const path='players?room=eq.'+code+'&alias=eq.'+alias;
  const [p]=await db(path+(student?'&credential=eq.'+hash(str(b.recovery,/^[0-9a-f]{32}$/)):''));
  if(!p)fail('Check your class, alias and recovery code.',403);
  const meta={tasks:room.tasks,period:room.period,practice:room.practice,rev:p.rev};
  const where=path+'&rev=eq.'+p.rev;
  if(student){
   if(op!=='resume'&&b.rev!==p.rev)fail('A newer checkpoint exists. Resume again.',409);
   if(op!=='save'){
    await db(where,{seen:stamp()});
    return res.json({...meta,...(op==='resume'?{quest:p.quest}:{})});
   }
   if(room.practice)fail('Practice mode is active. Resume to practice.',409);
   const q=b.quest;
   if(!q?.hero||!q.town||!q.results||Object.values(q.results).some(x=>!x||typeof x.first!=='boolean'||typeof x.topic!=='string')||JSON.stringify(q).length>90000)fail('Invalid quest.');
   delete q.student;delete q.unlocked;
   q.hero.name=alias;
   if(p.quest?.unlocked)q.unlocked=p.quest.unlocked;
   const changed=!isDeepStrictEqual({...p.quest,activeSeconds:0},{...q,activeSeconds:0});
   await db(where,{quest:q,seen:stamp(),...(changed?{history:history(p)}:{}),rev:p.rev+1});
   return res.json({...meta,rev:p.rev+1});
  }
  if(op!=='control'||b.rev!==p.rev)fail('Refresh this Warden.',409);
  const recovery=b.action==='rotate'?key():null;
  if(!p.quest&&!['restore','rotate'].includes(b.action))fail('No quest yet.');
  if(b.action==='restore'&&!p.history.length)fail('No checkpoint yet.');
  const quest=change(p,b.action,b.place);
  await db(where,{quest,rev:p.rev+1,...(recovery?{credential:hash(recovery)}:{history:history(p)}),audit:audit(p,b.action+(['guardian','unlock'].includes(b.action)?' '+b.place:''))});
  return res.json({recovery});
 }catch(e){res.status(e.status||500).json({error:e.status?e.message:'Classroom request failed.'})}
}