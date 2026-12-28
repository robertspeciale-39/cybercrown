import { artist } from './art.js';
import { S } from './state.js';
import { ui } from './ui.js';

export const still = () => S.settings.still || matchMedia('(prefers-reduced-motion: reduce)').matches;

// Only bystanders stroll. Stop before scenery and give the player room to talk.
export function stroll(scene, actor, zone, index) {
  const home = actor.x, y = actor.y;
  let dir = index === 4 ? 1 : -1, pause = index === 4 ? 4 : 15, step = 0;
  scene.time.addEvent({ delay: 125, loop: true, callback() {
    const spot = scene.spots[index], p = scene.player;
    if (ui.busy || still() || Math.hypot(p.x-actor.x,p.y-y)<40 || pause-- > 0) {
      actor.setFrame(0);
      return;
    }
    const x = actor.x + dir * 2;
    const blocked = scene.village.solids.some(([a,b,w,h]) =>
      x+7>a && x-7<a+w && y>b && y-7<b+h);
    if (blocked || Math.abs(x-home)>24 || scene.spots.some(s=>s!==spot && Math.hypot(s.x-x,s.y-y)<27)) {
      dir *= -1;
      pause = 12;
      actor.setFrame(0);
      return;
    }
    actor.setX(x).setFrame((dir>0?6:3)+[0,1,0,2][step++%4]);
    zone.setX(x);
    zone.body.updateFromGameObject();
    spot.x = x;
    spot.mk.setX(x);
  }});
}

export function landscape(scene,t) {
  const g=scene.village.context, [r,poly,oval]=artist(g);
  const ink='#211b31', gold='#ffcf72', light='#c9dcd9', blue='#438dad';
  const {id,st,fraction}=scene;
  const progress=fraction ?? (st.complete ? 1 : st.r1 ? .5 : 0);
  const quiet=still(), sin=Math.sin;
  g.save();
  if(id==='kingsgate'){
    // The hinged deck lowers as the locks release.
    const length=8+Math.round(progress*23);
    for(let i=0;i<length;i+=4){
      r(352,222+i,64,4,ink);
      r(354,222+i,60,3,i%8?'#aa6334':'#c58247');
      for(const x of [357,407])r(x,222+i,3,2,gold);
    }
    for(const x of [347,417]){
      r(x,210,6,44,ink);r(x+1,212,3,39,'#865138');
      for(let i=0;i<7;i++)r(x+(x<380?1:-1)*i,211+i*(length+10)/7,4,3,gold);
    }
  }
  if(id==='deepdelve'){
    for(const x of [112,661]){
      const y=Math.round(204+12*sin(t*.85+x));
      for(const dx of [-10,9])r(x+dx,181,2,y-181,'#bc9165');
      r(x-15,y,30,20,ink);
      for(let i=-13;i<15;i+=6)r(x+i,y,2,19,'#c58b54');
      r(x-15,y,30,3,gold);r(x-15,y+17,30,3,'#a57041');
      r(x-3,y+6,6,7,'#e17e32');r(x-1,y+7,2,5,'#fff8b8');
    }
  }
  if(id==='lumenspire'){
    for(const x of [294,474]){
      for(let i=0;i<16;i++){
        const y=122+(i*23+t*46)%60;
        r(x-16+(i*13)%32,y,2,6,i%2?light:'#88bfc3');
      }
      for(let i=0;i<7;i++)oval(x-15+5*i,186+Math.round(sin(t*3+i)),5,2,light);
      const y=Math.round(132+5*sin(t*1.7+x));
      oval(x,157,16,3,'#090f4655');
      poly('#1f4680',x-19,y,x+19,y,x,y+18);
      oval(x,y,19,5,ink);oval(x,y-1,17,4,'#88bfc3');
      poly('#faffea',x-5,y-8,x,y-19,x+5,y-8,x,y);
      r(x,y-13,2,10,blue);
    }
  }
  const settings=S.settings;
  const night=settings.sky==='night'?1:settings.sky==='cycle'?(1-Math.cos(t*Math.PI/90))/2:0;
  if(night){
    g.globalAlpha=.34*night;r(0,0,768,480,'#090f46');
    for(const [x,y] of scene.route.slice(0,3)){
      const glow=g.createRadialGradient(x,y,1,x,y,50);
      glow.addColorStop(0,'#ffcd77');glow.addColorStop(1,'transparent');
      g.globalAlpha=night*.42;r(x-50,y-50,100,100,glow);
    }
    g.globalAlpha=1;
  }
  if(settings.weather!==false && !quiet){
    const rain=id==='stormwatch'||id==='mirefen';
    const ember=id==='ironvault'||id==='deepdelve';
    const count=settings.quality==='low'?12:rain?95:38;
    for(let i=0;i<count;i++){
      const x=(i*137+7680+sin(t+i)*6+(rain?-40:9)*(t%768))%768;
      const y=(i*83+(rain?182:ember?-14:12)*(t%480)+9600)%480;
      if(rain){r(x,y,1,4,'#c9dcd97a');r(x-1,y+4,1,3,'#88bfc389');}
      else r(x,y,2,2,ember?'#ffbf67b8':id==='thornhollow'?'#f5d582b8':'#f4f8ff99');
    }
  }
  if(fraction!=null && !quiet && scene.realm<0){
    const color={thornhollow:'#8cfff1',mirefen:'#ddff84',stormwatch:'#ffe293'}[id];
    for(let i=0;i<42;i++){
      const a=i*2.4+progress*4,d=progress*(35+i%9*12);
      r(384+Math.cos(a)*d,222+sin(a)*d*.49-progress*36,2,3,color);
    }
  }
  g.restore();
}
