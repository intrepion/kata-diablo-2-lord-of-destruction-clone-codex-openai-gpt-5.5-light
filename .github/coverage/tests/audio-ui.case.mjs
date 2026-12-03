import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultCamera,worldToScreen} from '../../../src/domain/projection.ts';
import {createGameState} from '../../../src/domain/game.ts';

test('ignores a broken save and wires the potion audio and keyboard without browser storage changes',async()=>{
 const initial=createGameState().player;
 let saved='{bad json}', frame;
 const tones=[];
 const calls=[], win={};
 const ids=new Map();
 class El{
  dataset={}; listeners={}; html=''; hidden=false; textContent='';
  width=1280; height=720;
  set innerHTML(text){
   this.html=text;
   for(const [,id] of text.matchAll(/data-testid="([^"]+)"/g)) if(!ids.has(id))ids.set(id,new El());
  }
  get innerHTML(){return this.html;}
  addEventListener(name,handler){this.listeners[name]=handler;}
  querySelector(sel){return /.hud/.test(sel)?hud:sel==='#game-canvas'?canvas:ids.get(sel.match(/data-testid='([^']+)'/)?.[1])??null;}
  getBoundingClientRect(){return {left:20,top:30,width:640,height:360};}
  getContext(type){assert.equal(type,'2d');return context;}
 }
 const root=new El(),hud=new El(),canvas=new El();
 const context=new Proxy({canvas},{get:(o,k)=>o[k]??((...args)=>{calls.push([k,...args]);if(k==='createLinearGradient')return {addColorStop(){}};})});
 Object.assign(globalThis,{document:{querySelector:s=>s==='#app'?root:null},window:{AudioContext:class {
  currentTime=4; destination={}; createOscillator(){return {frequency:{},connect:g=>g,start(){tones.push(this.frequency.value);},stop:t=>{assert.ok(t>4);}};}
  createGain(){return {gain:{},connect(){}};}
 },addEventListener:(k,h)=>{win[k]=h;}},HTMLElement:El,requestAnimationFrame:f=>{frame=f;}});
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>{assert.equal(k,'ashen-reach-local-save');return saved;},setItem:(_k,v)=>{saved=v;}}});
 const get=id=>{assert.ok(ids.has(id),id);return ids.get(id);};
 const click=id=>get(id).listeners.click({});
 await import('../../../src/main.ts');
 assert.doesNotMatch(get('message').textContent,/Local Save restored/);
 const time=performance.now()+2000;
 frame(time);
 assert.equal(JSON.parse(saved).gold,initial.gold);
 click('potion');
 click('buy-potion');
 click('debug-loot');
 assert.deepEqual(tones,[220,520,880]);
 frame(time+1050);
 assert.equal(JSON.parse(saved).inventory.length,initial.inventory.length+1);
 win.keydown({key:'T'});
 win.keydown({key:'1'});
 win.keydown({key:'2'});
 win.keydown({key:'3'});
 win.keydown({key:'Q'});
 frame(time+2200);
 assert.equal(get('zone').textContent,'Wilderness');
 assert.ok(JSON.parse(saved).inventory.length>=initial.inventory.length+1);
 win.keydown({key:'B'});frame(time+3300);
 assert.equal(get('zone').textContent,'Boss Room');
});
