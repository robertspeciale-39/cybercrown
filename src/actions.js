import { artist, canvas } from './art.js';

export const skills = {
  shieldwarden: 'Shield pulse', ciphermage: 'Rune burst', shadowblade: 'Twin slash',
  pathfinder: 'Star arrow', mender: 'Sun blossom'
};
const colors = { shieldwarden:'#81daff',ciphermage:'#ce9fff',shadowblade:'#ff7188',pathfinder:'#bce97a',mender:'#ffe07a' };

export function badge(kind) {
  const [cv,g]=canvas(20,20), [r,p,o]=artist(g);
  const gold='#f9c461', white='#fff3bf', c=colors[kind]||gold, dark='#362447';
  r(0,0,20,20,'#19192d');
  if(kind==='shieldwarden'){
    p(c,3,4,10,2,17,4,16,13,10,18,4,13);p('#2966ae',10,4,15,6,14,12,10,16);
    r(9,6,2,7,white);r(6,8,8,2,white);
  } else if(kind==='ciphermage'){
    p(c,10,1,16,9,10,18,4,9);p('#6934a9',10,4,14,9,10,16);r(8,6,2,5,white);
    r(2,4,2,2,gold);r(17,13,2,2,gold);
  } else if(kind==='shadowblade'||kind==='pathfinder'){
    for(let j=0;j<12;j++){r(3+j,15-j,2,2,c);if(kind==='shadowblade')r(4+j,4+j,2,2,white)}
    if(kind==='pathfinder'){r(9,3,7,2,white);r(14,3,2,7,white);r(3,12,2,5,gold);r(3,15,5,2,gold)}
    else {r(3,11,6,2,gold);r(11,11,6,2,gold)}
  } else if(kind==='mender'){
    o(10,10,8,8,'#18656e');r(8,4,4,12,c);r(4,8,12,4,c);r(9,7,2,6,white);
  } else if(kind==='elixir'){
    r(7,2,6,6,white);r(6,2,8,2,'#ae7043');o(10,12,6,6,'#c2d8c9');o(10,13,5,4,'#d94569');r(6,10,2,3,'#fff');
  } else if(kind==='tome'){
    r(3,3,14,15,'#753f93');r(4,4,2,13,gold);r(6,15,11,2,white);p('#eca2ff',11,5,14,9,11,13,8,9);
  } else if(kind==='insight'){
    p(white,1,10,6,5,14,5,19,10,14,15,6,15);o(10,10,4,4,'#359280');o(10,10,2,2,dark);r(10,8,2,2,white);
  } else {
    o(10,10,8,8,c);o(10,10,6,6,kind==='gold'?'#bb6a26':dark);
    if(kind==='gold')r(9,6,2,8,white);else {r(9,5,2,6,white);r(10,10,4,2,white);}
  }
  return cv;
}

// Draw in local sprite coordinates, shared by the creator and the encounter.
export function paintAction(g,kind,t) {
  const [r,p,o]=artist(g), color=colors[kind]||'#ffe69c', white='#fff6cd';
  const f=Math.sin(Math.PI*t), x=48+Math.round(23*t);
  g.save();g.globalAlpha=Math.min(1,f*3);
  if(kind==='shieldwarden'){
    const d=Math.round(6+12*f);
    p('#287ac99c',x-d,25,x,20,x+d,25,x+d-2,40,x,51,x-d+2,40);
    for(let j=-d;j<=d;j++){r(x+j,20+Math.abs(j)*5/d,2,2,color);r(x+j,51-Math.abs(j)*11/d,2,2,color)}
    for(const i of [-1,1])r(x+i*d,25,2,15,color);
    r(x-1,27,3,16,white);r(x-7,32,15,3,white);
  } else if(kind==='ciphermage'){
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8+t*5;
      r(x+Math.cos(a)*15*f,30+Math.sin(a)*15*f,2,3,color);
    }
    o(x,30,7,7,'#8656d4');o(x,30,4,4,white);
  } else if(kind==='shadowblade'){
    for(let j=-15;j<=15;j++)for(const i of [-1,1]){
      r(x+j,31+j*i,3,4,color);r(x+j,31+j*i,2,1,white);
    }
  } else if(kind==='pathfinder'){
    r(x-25,30,28,2,color);p(white,x-3,24,x+9,31,x-3,38);
    for(let i=0;i<4;i++)r(x-24+i*2,26+i,2,9-i*2,color);
  } else if(kind==='mender'){
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4+t;
      o(Math.round(x+Math.cos(a)*12*f),Math.round(30+Math.sin(a)*12*f),3,3,color);
    }
    r(x-1,22,3,17,white);r(x-8,29,17,3,white);
  } else for(let j=0;j<12;j++){
    const a=j*Math.PI/6, u=36+Math.cos(a)*(12+t*17),v=31+Math.sin(a)*20-16*t;
    if(kind==='heal'){r(u-2,v,6,2,'#75ffbc');r(u,v-2,2,6,'#75ffbc')}
    else if(kind==='hurt')r(u,v,3,5,'#ff675e');
    else {r(u,v,3,3,white);r(u+1,v-2,1,7,color)}
  }
  g.restore();
}

export function burst(scene,actor,kind) {
  if(!actor?.active)return;
  const [cv,g]=canvas(88,64), key='warden-effect-'+scene.sys.settings.key;
  scene.clearBurst?.();
  const texture=scene.textures.addCanvas(key,cv);
  const fx=scene.add.image(actor.x,actor.y,key).setOrigin(36/88,56/64).setScale(actor.scaleX).setDepth(9800);
  let timer;
  function clear(){
    timer?.remove();
    scene.events.off('shutdown',clear);
    if(fx.scene)fx.destroy();
    if(scene.textures.exists(key))scene.textures.remove(key);
    scene.clearBurst=null;
  }
  scene.clearBurst=clear;
  scene.events.once('shutdown',clear);
  const start=scene.time.now;
  timer=scene.time.addEvent({delay:32,loop:true,callback(){
    const t=(scene.time.now-start)/600;
    if(t>=1||!actor.active)return clear();
    fx.setPosition(actor.x,actor.y);
    g.clearRect(0,0,88,64);
    paintAction(g,kind,t);
    texture.refresh();
  }});
}
