import { tracks, samples, bar } from './score.js';
import { savedQuest } from './state.js';

const key='cybercrown_audio_v1';
const presets={Classroom:[55,52,45,20,false],Adventure:[82,85,76,53,true],Focus:[50,0,27,0,false],Silent:[0,0,0,0,false]};
const old=savedQuest();
const prefs={preset:'Classroom',master:55,music:52,effects:45,ambient:old?.settings?.ambient??20,mute:!!old?.settings?.mute,duck:true,steps:false};
const found=new Set(['title','creator','map','blight']);
try {
  const prior=JSON.parse(localStorage.getItem(key));
  if(prior){
    Object.assign(prefs,prior.settings);
    for(const id of prior.found)if(tracks[id])found.add(id);
  }
} catch {}
for(const [id,t] of Object.entries(old?.town||{})){
  if(t.entered||t.complete)found.add(id);
  if(t.complete)found.add(id+'-free');
}
if(old?.bossHp!=null||old?.victory){
  found.add('gate');found.add('seal');
  if(old.bossHp<=66||old.victory)found.add('tome');
  if(old.bossHp<=33||old.victory)found.add('wrath');
}
if(old?.victory)for(const id of ['fall','victory','certificate'])found.add(id);
function persist(){
  try{localStorage.setItem(key,JSON.stringify({settings:prefs,found:[...found]}));}catch{}
}
export function unlock(id){if(id&&tracks[id]&&!found.has(id)){found.add(id);persist();}}
export const muted=()=>prefs.mute||!prefs.master;
let ctx,master,fx,music,active,wanted='title',ticket=0,paused=false,duck='';
const cache=new Map();
function mix(){
  if(!ctx)return;
  function fade(bus,v,s=.06){bus.gain.setTargetAtTime(v,ctx.currentTime,s);}
  fade(master,muted()?0:prefs.master/100,.018);
  fade(fx,prefs.effects/100);
  let level=({title:.7,map:.6,creator:.55,gate:.65,seal:.65,tome:.65,wrath:.65,victory:.8,certificate:.52})[wanted]??.5;
  if(duck==='jukebox')level=.74;
  if(prefs.duck)level=({dialog:.25,quiz:.15,result:.40})[duck]??level;
  fade(music,level*prefs.music/100,.13);
}
export const soundContext=()=>ctx;
export const ambienceBus=()=>master;
export const ambientVolume=()=>prefs.ambient/100;
function activate(){
  if(!ctx){
    try{ctx=new (window.AudioContext||window.webkitAudioContext)();}catch{return;}
    master=ctx.createGain();fx=ctx.createGain();music=ctx.createGain();
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-12;limiter.ratio.value=6;
    master.gain.value=0;master.connect(limiter).connect(ctx.destination);
    fx.connect(master);music.connect(master);
    const room=ctx.createConvolver();
    const tail=ctx.createBuffer(2,Math.floor(ctx.sampleRate*1.55),ctx.sampleRate);
    for(let c=0;c<2;c++){
      const a=tail.getChannelData(c);
      for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**3;
    }
    room.buffer=tail;
    const wet=ctx.createGain();wet.gain.value=.26;
    music.connect(room).connect(wet).connect(master);
    start();
    window.dispatchEvent(new Event('crown-settings'));
    setInterval(pump,90);
  }
  if(!document.hidden&&ctx.state==='suspended')ctx.resume().catch(()=>{});
}
for(const event of ['pointerdown','keydown'])window.addEventListener(event,activate,{capture:true});
document.addEventListener('visibilitychange',()=>{
  if(!ctx)return;
  if(document.hidden)ctx.suspend().catch(()=>{});
  else activate();
});
new MutationObserver(()=>{
  const has=sel=>document.querySelector(sel);
  const next=has('.trial .result')?'result':has('.trial')?'quiz':has('.dialog')?'dialog':has('.jukebox')?'jukebox':'';
  if(duck!==next){duck=next;mix();}
}).observe(document.getElementById('ui'),{childList:true,subtree:true});

function sample(name){
  if(!cache.has(name))cache.set(name,(async()=>{
    const res=await fetch('/ensemble/'+name+'.mp3');
    if(!res.ok)throw Error(name);
    const buffer=await ctx.decodeAudioData(await res.arrayBuffer());
    let peak=.01;
    for(const v of buffer.getChannelData(0))peak=Math.max(peak,Math.abs(v));
    return {buffer,peak};
  })().catch(()=>{cache.delete(name);return null;}));
  return cache.get(name);
}
function play(part,name,pitch,at,length,velocity){
  const voice=part.bank[name];
  if(!voice)return;
  const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
  src.buffer=voice.buffer;
  src.playbackRate.value=2**((pitch-samples[name])/12);
  const duration=Math.min(length,voice.buffer.duration/src.playbackRate.value);
  pan.pan.value=({strings:-.35,low:.31,harp:-.48,flute:.27,oboe:-.18,horn:.15,bow:-.28,reed:.33})[name]||0;
  const volume=.46*velocity/voice.peak;
  gain.gain.setValueAtTime(0,at);
  gain.gain.linearRampToValueAtTime(volume,at+Math.min(.035,duration*.12));
  gain.gain.setTargetAtTime(0,at+duration*.79,Math.min(.09,duration*.08));
  src.connect(gain).connect(pan).connect(part.bus);
  const elapsed=Math.max(0,ctx.currentTime-at);
  if(elapsed>=duration)return;
  src.start(Math.max(at,ctx.currentTime),elapsed*src.playbackRate.value);
  src.stop(at+duration+.13);
}
function pump(){
  if(!active||ctx.state!=='running'||document.hidden)return;
  const a=active,now=ctx.currentTime;
  if(a.next<now-.1)a.next=now+.04;
  while(a.next<now+.38){
    for(const [name,n,b,len,v] of a.bars[a.index])play(a,name,n,a.next+b*a.beat,len*a.beat,v);
    a.index=(a.index+1)%16;
    a.next+=4*a.beat;
  }
}
function retire(seconds=.65){
  if(!active)return;
  const previous=active;active=null;
  const param=previous.bus.gain;
  const level=param.value;
  param.cancelScheduledValues(ctx.currentTime);
  param.setValueAtTime(level,ctx.currentTime);
  param.linearRampToValueAtTime(0,ctx.currentTime+seconds);
  setTimeout(()=>previous.bus.disconnect(),seconds*1000+80);
}
async function start(){
  const current=++ticket,s=tracks[wanted];
  if(!ctx)return;
  mix();
  if(!s||paused||!prefs.music||muted()){retire(.12);return;}
  if(active?.score===s)return;
  const bars=Array.from({length:16},(_,i)=>bar(s,i));
  const names=[...new Set(bars.flat().map(e=>e[0]))];
  const data=await Promise.all(names.map(sample));
  if(current!==ticket)return;
  if(data.some(x=>!x)){
    const notice=document.querySelector('.now-playing');
    if(notice)notice.textContent='Some instruments could not load.';
    if(data.every(x=>!x)){retire();return;}
  }
  const from=active;
  const paired=from&&s.id.replace('-free','')===from.score.id.replace('-free','');
  const beat=60/s.tempo,bus=ctx.createGain();
  let index=paired?(from.index+15)%16:0;
  const time=ctx.currentTime+.055;
  const bank=Object.fromEntries(names.map((k,i)=>[k,data[i]]));
  let next=time;
  if(paired){
    next=from.next-4*beat;
    if(from.next<=time){index=from.index;next=from.next;}
    else if(next<time){
      for(const [name,n,b,len,v] of bars[index]){
        play({bank,bus},name,n,next+b*beat,len*beat,v);
      }
      index=from.index;next=from.next;
    }
  }
  retire();
  bus.gain.value=0;bus.connect(music);
  bus.gain.setValueAtTime(0,time);
  bus.gain.linearRampToValueAtTime(1,time+.64);
  active={score:s,bank,beat,index,bars,bus,next};
  pump();
}
export function score(id){unlock(id);wanted=id;paused=false;start();}
export function toggleMute(){
  prefs.mute=!prefs.mute;
  if(!prefs.mute&&!prefs.master)applyPreset('Classroom');
  change();
}
function applyPreset(name){
  [prefs.master,prefs.music,prefs.effects,prefs.ambient,prefs.steps]=presets[name];
  prefs.preset=name;prefs.mute=name==='Silent';prefs.duck=true;
}
function change(){
  persist();start();window.dispatchEvent(new Event('crown-settings'));
}

const tones={
  lid0:[156,234],lid1:[130,260,390],lid2:[330,494,659],lid3:[262,392,523,784],
  loot0:[330,392],loot1:[330,440,554],loot2:[392,494,587,784],loot3:[440,554,659,880,1108],loot4:[294,440,587,740,880,1174],
  hammer:[196,784,392],smelt:[349,262,175],wear:[220,440],removeGear:[440,220],star:[880,1175],shrine:[523,784,1046],medal:[440,554,659,880],
  blip:[620],coin:[1010,1480],good:[392,494,587],bad:[165,123,98],
  fanfare:[294,440,554,587,740,880],win:[392,523,659,784],heal:[440,554,659,880],
  quest:[392,587,784],rune:[740,1108],critical:[523,659,784,1047],secret:[587,740,880,1108],
  shieldwarden:[174,349,522],ciphermage:[330,494,660,988,1320],mender:[523,659,784,1047],
  pathfinder:[390,920],shadowblade:[235,376],door:[125,83],hit:[165,92],step:[80],bridge:[175],
  page:[],dice:[270],pack:[210,320],thunder:[54,39],potion:[206,280,380]
};
export function sfx(kind){
  if(!ctx||document.hidden||muted()||!prefs.effects)return;
  if((kind==='step'||kind==='bridge')&&!prefs.steps)return;
  const now=ctx.currentTime;
  function envelope(node,at,len,volume){
    const amp=ctx.createGain();
    amp.gain.setValueAtTime(0,at);
    amp.gain.linearRampToValueAtTime(volume,at+.007);
    amp.gain.exponentialRampToValueAtTime(.0001,at+len);
    node.connect(amp).connect(fx);
  }
  function rustle(at,len,frequency,volume){
    const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*len),ctx.sampleRate);
    const a=buffer.getChannelData(0);
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    src.buffer=buffer;filter.type='bandpass';filter.frequency.value=frequency;
    filter.frequency.exponentialRampToValueAtTime(frequency*.36,at+len);
    src.connect(filter);envelope(filter,at,len,volume);src.start(at);
  }
  const noise={step:[.12,480],bridge:[.15,750],page:[.32,3400],dice:[.09,2700],
    pack:[.24,1600],door:[.45,390],shadowblade:[.24,4200],pathfinder:[.35,2700],
    shieldwarden:[.18,2100],hit:[.23,950],potion:[.28,800],thunder:[2.5,170]}[kind];
  if(noise)rustle(now,...noise,kind==='thunder' ? .8:.24);
  if(kind==='shadowblade')rustle(now+.15,.23,3000,.28);
  const short=['blip','dice','step','bridge'].includes(kind);
  (tones[kind]||tones.blip).forEach((hz,j)=>{
    const at=now+j*(kind==='fanfare' ? .115:.073);
    const osc=ctx.createOscillator(),length=short ? .095:kind==='thunder'?2:.51;
    osc.type=['bad','hit','shieldwarden','door'].includes(kind)?'triangle':'sine';
    osc.frequency.value=hz;
    if(['potion','ciphermage','pathfinder','hit','bridge'].includes(kind)){
      osc.frequency.setValueAtTime(hz,at);
      osc.frequency.exponentialRampToValueAtTime(hz*(kind==='potion'?1.55:.59),at+length*.66);
    }
    envelope(osc,at,length,short ? .054:.14);
    osc.start(at);osc.stop(at+length);
  });
}
document.addEventListener('click',e=>{
  if(e.target.closest?.('button:not(:disabled):not([data-a]):not([data-b])'))sfx('blip');
},true);

export function mixer(modal,onClose=()=>{}){
  const m=modal(`<h2>Sounds of Eldmoor</h2>
    <div class="presets">${Object.keys(presets).map(p=>'<button data-mode="'+p+'">'+p+'</button>').join('')}</div>
    ${Object.entries({master:'Master',music:'Music',effects:'Sound effects',ambient:'Village ambiance'}).map(([id,name])=>
      '<label class="volume">'+name+'<output></output><input aria-label="'+name+'" type="range" min="0" max="100" name="'+id+'"></label>').join('')}
    <label><input name="mute" type="checkbox"> Mute all</label>
    <label><input name="duck" type="checkbox"> Soften music for dialogue and questions</label>
    <label><input name="steps" type="checkbox"> Footsteps and bridge sounds</label>
    <div class="row"><button class="btn ghost" data-test>Test chimes</button><button class="btn" data-close>Done</button></div>`,'audio-panel');
  function redraw(){
    for(const input of m.box.querySelectorAll('input')){
      if(input.type==='range'){
        input.value=prefs[input.name];input.previousElementSibling.value=input.value+'%';
      }else input.checked=prefs[input.name];
    }
    for(const b of m.box.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(prefs.preset===b.dataset.mode));
  }
  m.box.oninput=e=>{
    const i=e.target;
    if(i.tagName!=='INPUT')return;
    prefs[i.name]=i.type==='range'?Number(i.value):i.checked;
    if(i.name==='master'&&prefs.master>0)prefs.mute=false;
    if(i.name==='mute'&&!prefs.mute&&!prefs.master)applyPreset('Classroom');
    else prefs.preset='Custom';
    redraw();change();
  };
  for(const b of m.box.querySelectorAll('[data-mode]'))b.onclick=()=>{applyPreset(b.dataset.mode);redraw();change();};
  m.box.querySelector('[data-test]').onclick=()=>sfx('critical');
  const done=m.box.querySelector('[data-close]');
  done.onclick=()=>{m.close();onClose();};
  m.box.onkeydown=e=>{if(e.key==='Escape')done.click();};
  redraw();done.focus({preventScroll:true});
}

export function jukebox(modal){
  const previous=wanted||'title';
  const songs=Object.values(tracks);
  const m=modal(`<header><small>THE ROYAL COLLECTION · ${songs.filter(s=>found.has(s.id)).length} / ${songs.length}</small>
    <h2>The Bard’s Jukebox</h2><p class="now-playing" aria-live="polite"></p>
    <div class="row"><button data-play></button><button data-mix>Audio</button><button data-close>Close</button></div></header>
    <p class="note">Visit and restore villages, then face the King to uncover more music.</p>
    <div class="songs">${songs.map((s,i)=>'<button data-song="'+s.id+'" '+(found.has(s.id)?'':'disabled')+'><small>'+String(i+1).padStart(2,'0')+'</small>'+(found.has(s.id)?s.title:'◆ Undiscovered')+'</button>').join('')}</div>`,'jukebox');
  const find=sel=>m.box.querySelector(sel);
  function refresh(){
    find('.now-playing').textContent=(paused?'Stopped · ':muted()||!prefs.music?'Music muted · ':'♫ ')+tracks[wanted].title;
    find('[data-play]').textContent=paused?'Play':'Stop';
    m.box.classList.toggle('performing',!paused&&!muted()&&!!prefs.music);
    for(const b of m.box.querySelectorAll('[data-song]'))b.setAttribute('aria-pressed',String(!paused&&wanted===b.dataset.song));
  }
  for(const b of m.box.querySelectorAll('[data-song]'))b.onclick=()=>{
    if(!found.has(b.dataset.song))return;
    score(b.dataset.song);refresh();
  };
  find('[data-play]').onclick=()=>{paused=!paused;start();refresh();};
  find('[data-mix]').onclick=()=>mixer(modal,refresh);
  find('[data-close]').onclick=()=>{m.close();score(previous);};
  m.box.onkeydown=e=>{if(e.key==='Escape')find('[data-close]').click();};
  refresh();find('[data-play]').focus();
}
