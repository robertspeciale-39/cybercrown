// The two strains of each piece use scale degrees and eight-bar harmonic cycles.
// Dots sustain notes. Returning village melodies change mode at restoration.
export const tracks={};
function cue(id,title,tempo,key,lead,figure,bed,roots,tune,force=1,minor=false){
  tracks[id]={id,title,tempo,key,lead,figure,bed,roots,line:tune.split(' '),force,minor};
}
const crown='0454 2.10 3456 4... 5245 7.64 3212 0...';
cue('title','The Cyber Crown',84,62,'horn','harp','strings','05341640',crown,2);
cue('creator','The Warden’s Calling',76,62,'flute','lute','strings','05341640','0.45 4.21 345. 2... 1054 321. 4.21 0...',0);
cue('map','The Realm of Eldmoor',104,62,'oboe','pizz','horn','03542140','0454 2345 7.65 434. 2456 7.87 6542 0...',2);
cue('blight','The Blight Approaches',68,62,'winds','bell','choir','05432040','0..4 5.42 1... 320. 2.31 0.65 4... 0...',0,true);
for(const [id,name,...args] of [
  ['thornhollow','Thornhollow',84,60,'flute','lute','strings','03540140','0245 4.32 5.67 42.. 3201 2.45 4321 0...'],
  ['kingsgate','Kingsgate',98,62,'brass','pizz','horn','04350440','0.04 4.24 567. 54.. 0.24 76.5 4341 0...'],
  ['ironvault','Ironvault',88,58,'tuba','chime','low','05040340','0.20 5.42 0.04 1... 2452 3.53 41.2 0...'],
  ['mirefen','Mirefen',70,64,'winds','bell','choir','03250340','0.21 3..5 42.1 5... 0.34 5.32 1.42 0...'],
  ['deepdelve','Deepdelve',74,60,'low','pizz','strings','05302540','0..2 54.2 3.10 0... 2.46 5.43 1..4 0...'],
  ['lumenspire','Lumenspire',80,63,'bell','harp','choir','05231440','0476 5.42 2468 7... 1235 6764 421. 0...'],
  ['stormwatch','Stormwatch Harbor',106,62,'bow','lute','reed','03405240','0424 5675 4.12 0.20 5678 7542 1431 0...'],
  ['mummers','Mummer’s Crossing',112,60,'reed','lute','bow','03405240','0242 3531 4676 420. 5675 2420 1412 0...']
]){
  const power=['ironvault','kingsgate','deepdelve','mummers','stormwatch'].includes(id)?2:0;
  cue(id,name+' · Blighted',...args,Math.min(1,power),true);
  cue(id+'-free',name+' · Restored',...args,power,false);
}
cue('gate','The Hollow Citadel',64,60,'chime','pizz','low','00650450','0... 0..4 6... 5... 0..2 4... 5.42 0...',1,true);
cue('seal','The Eight Seals',86,62,'tuba','pizz','horn','05043240','0.04 5.42 0204 1... 3.54 2.10 41.2 0...',2,true);
cue('tome','The Cursed Tome',112,62,'strings','pizz','choir','05342140','0245 6542 3576 4.12 2465 1321 4142 0...',3,true);
cue('wrath','Final Wrath',136,62,'horn','strings','tuba','06352440','0474 6546 7535 6742 2467 8465 4141 0...',4,true);
cue('fall','The Fallen King',62,62,'harp','harp','low','05032040','4... 2... 0... 3... 2... 0... 1... 0...',0,true);
cue('victory','The Crown Restored',96,62,'brass','harp','strings','05341640',crown,3);
cue('certificate','The Royal Archives',72,62,'oboe','harp','strings','05341640','0.45 4.20 345. 4... 524. 7.64 32.1 0...',0);

export const samples={bass:36,bell:72,bow:72,brass:60,chime:60,choir:60,drum:36,flute:72,harp:60,horn:60,low:48,lute:60,oboe:60,pizz:60,reed:60,strings:60,tuba:48,winds:60};
export function bar(s,index){
  const events=[],scale=s.minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11];
  const n=index%8,reply=index>=8,root=Number(s.roots[n]),base=root>3?root-7:root;
  function add(i,d,b,len,v){
    let pitch=s.key+scale[(d+70)%7]+12*Math.floor(d/7);
    if(i===s.lead && i!=='harp')pitch+=samples[i]-60+(samples[i]===72?-12:0);
    while(pitch-samples[i]>14)pitch-=12;
    while(pitch-samples[i]<-9)pitch+=12;
    events.push([i,pitch,b,len,v*(reply?1.07:1)]);
  }
  if(s.id==='fall'){
    [0,2,4,7].forEach((v,j)=>add('harp',base+v,j*.71,2,.72-j*.1));
    return events;
  }
  add('bass',base-14,0,3.8,.35);
  for(const d of [base,base+4])add(s.bed,d-7,0,3.95,.25);
  add('low',base-7,0,1.96,.32);add('low',base-3,2,1.89,.25);
  if(!s.minor||s.force>=3){
    add('strings',base+2,0,3.8,.23);
    if(reply||s.force>=3)add('horn',base+4,2,1.85,.24);
  }
  const line=s.line[n];
  for(let j=0;j<4;j++){
    if(line[j]==='.')continue;
    let len=1;while(line[j+len]==='.')len++;
    const d=Number(line[j])+(reply&&n>=1&&n<6&&j===2?2:0);
    add(s.lead,d,j,len*.94,j%2 ? .58:.72);
    if(reply&&!s.minor&&j===0)add('strings',d-2,j,1.84,.29);
  }
  const pattern=reply?[0,4,2,7,4,2,4,2]:[0,2,4,7,4,2,4,2];
  for(let j=0;j<8;j+=s.figure==='chime'?4:s.minor&&s.force<2?2:1){
    const v=s.force>=3&&j%2?0:pattern[j];
    add(s.figure,base+v,j*.5+(j%2&&s.id.startsWith('stormwatch') ? .14:0),s.figure==='strings' ? .33:1.25,j%2 ? .21:.31);
  }
  if(s.force){
    events.push(['drum',38,0,1.3,.5]);
    if(s.force>1)events.push(['drum',33,2,.95,.32]);
    if(s.force>=3||n===6)events.push(['drum',40,3.5,.49,.33]);
    if(s.force===4)events.push(['drum',35,1.5,.4,.3]);
  }
  return events;
}
