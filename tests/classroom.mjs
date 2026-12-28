import assert from 'node:assert/strict';
import handler from '../api/classroom.js';
import {progress,summary,csv} from '../src/schoolModel.js';
// Local contract test. No hosted data or credentials.
Object.assign(process.env,{SUPABASE_URL:'https://test.invalid',SUPABASE_SECRET_KEY:'fixture',CC_TEACHER_ID:'teacher'});
const tables={classes:[],players:[]};
global.fetch=async(url,options)=>{
 const u=new URL(url),payload=options.body&&JSON.parse(options.body);
 if(u.pathname.startsWith('/auth'))return Response.json({id:options.headers.Authorization==='Bearer valid'?'teacher':'other'});
 const table=tables[u.pathname.split('cc_')[1]];
 if(options.method==='POST'){
 const row={id:'test',rev:0,archived:false,practice:false,tasks:[],audit:[],history:[],quest:null,...payload};table.push(row);
 return Response.json([row]);
 }
 const rows=table.filter(r=>[...u.searchParams].every(([k,v])=>!v.startsWith('eq.')||String(r[k])===v.slice(3)));
 if(options.method==='PATCH')rows.forEach(r=>Object.assign(r,payload));
 return Response.json(rows.map(r=>u.searchParams.has('select')?Object.fromEntries(u.searchParams.get('select').split(',').map(k=>[k,r[k]])):r));
};
const call=async(body,status=200,token='valid')=>{
 let reply,actual=200;
 await handler({method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:structuredClone(body)},{setHeader(){},status(n){actual=n;return this},json(x){reply=x}});
 assert.equal(actual,status,JSON.stringify(reply));return reply
};
await call({op:'dashboard'},403,'other');
const {code:room}=await call({op:'create',period:3,title:'Cyber 1'});
const alias='wren', {recovery}=await call({op:'enroll',room,alias});
const login={room,alias,recovery};
await call({...login,op:'resume',recovery:'0'.repeat(32)},403);
await call({op:'assign',room,rev:0,task:{title:'Three',goal:'villages',target:3,min:70,due:'2027-01-31',place:'thornhollow'}});
const q={student:{name:'Local only'},hero:{name:'Hidden'},town:{kingsgate:{complete:true,guardian:true}},results:{Q1:{first:false,topic:'protect'}},elixirs:1};
const save={...login,op:'save',rev:0,quest:q};
await call(save);await call(save,409);
const resume=()=>call({...login,op:'resume'});
const r=await resume();assert.equal(r.quest.student,undefined);assert.equal(r.quest.hero.name,alias);assert.equal(r.tasks.length,1);
assert.equal(summary(q).accuracy,0);assert.equal(progress(q,r.tasks[0]).done,false);
const ctrl=(action,rev)=>call({op:'control',room,alias,rev,action,place:'kingsgate'});
await ctrl('elixirs',1);assert.equal((await resume()).quest.elixirs,4);
await ctrl('restore',2);assert.equal((await resume()).quest.elixirs,1);
await ctrl('guardian',3);assert.equal((await resume()).quest.town.kingsgate.guardian,false);
await ctrl('unlock',4);assert((await resume()).quest.unlocked.kingsgate);
await ctrl('reset',5);assert.equal((await resume()).quest,null);
await ctrl('restore',6);
const next=await ctrl('rotate',7);
await call({...login,op:'resume'},403);login.recovery=next.recovery;
assert((await resume()).quest);
await call({op:'practice',room,rev:1});await call({...save,...login,rev:8},409);
await call({op:'archive',room,rev:2});await call({...login,op:'resume'},403);
const report=await call({op:'dashboard'});assert.equal(report.players[0].credential,undefined);assert.equal(report.players[0].audit.length,7);
assert(csv([['=foo']]).includes("'=foo"));
console.log('Classroom contract passed');