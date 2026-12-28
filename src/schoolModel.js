export const towns=['thornhollow','kingsgate','ironvault','mirefen','deepdelve','lumenspire','stormwatch','mummers'];
export const goals={villages:'Villages restored',guardians:'Guardians defeated',artifact:'Mastery artifact',victory:'Defeat the Hollow King',attempted:'Distinct questions'};
export function summary(q={}){
 q=q||{};
 const results=Object.values(q.results||{}),correct=results.filter(x=>x.first===true).length,attempted=results.length;
 const total=k=>towns.filter(t=>q.town?.[t]?.[k]).length;
 return {villages:total('complete'),guardians:total('guardian'),artifacts:towns.filter(t=>q.hero?.gear?.shrines?.[t]).length,
 victory:Number(!!q.victory),attempted,correct,accuracy:attempted?100*correct/attempted:null,minutes:Math.floor((q.activeSeconds||0)/60)};
}
export function progress(q,t){
 const s=summary(q),n=t.goal==='artifact'?Number(!!q?.hero?.gear?.shrines?.[t.place]):s[t.goal];
 return {n,done:n>=t.target&&(!t.min||s.accuracy!==null&&s.accuracy>=t.min)};
}
export function change(player,action,place){
 const p=structuredClone(player),q=p.quest;
 if(!towns.includes(place)&&['unlock','guardian'].includes(action))throw Error('Select a village.');
 switch(action){
  case 'restore':if(!p.history.length)throw Error('No checkpoint yet.');p.quest=p.history[0].quest;break;
  case 'reset':p.quest=null;break;
  case 'unlock':(q.unlocked??={})[place]=true;break;
  case 'guardian':if(!q.town[place]?.guardian)throw Error('Choose a defeated guardian.');q.town[place].guardian=false;break;
  case 'elixirs':q.elixirs+=3;break;
  case 'rotate':break;
  default:throw Error('Unknown control.');
 }
 return p.quest;
}
export function csv(rows){
 return '\uFEFF'+rows.map(row=>row.map(x=>{
 let v=String(x??'');if(/^\s*[=+@-]|^[\t\r\n]/.test(v))v="'"+v;
 return '"'+v.replaceAll('"','""')+'"';
 }).join(',')).join('\r\n');
}