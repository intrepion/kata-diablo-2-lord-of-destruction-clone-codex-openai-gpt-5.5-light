import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultCamera,worldToScreen} from '../../../src/domain/projection.ts';
import {createGameState} from '../../../src/domain/game.ts';

test('restores a saved keeper and wires movement, travel, inventory, and new run',async()=>{
 const initial={...createGameState().player,gold:95};
 let saved=JSON.stringify(initial), frame;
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
 Object.assign(globalThis,{document:{querySelector:s=>s==='#app'?root:null},window:{addEventListener:(k,h)=>{win[k]=h;}},HTMLElement:El,requestAnimationFrame:f=>{frame=f;}});
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>{assert.equal(k,'ashen-reach-local-save');return saved;},setItem:(_k,v)=>{saved=v;}}});
 const get=id=>{assert.ok(ids.has(id),id);return ids.get(id);};
 const click=id=>get(id).listeners.click({});
 await import('../../../src/main.ts');
 assert.match(get('message').textContent,/Local Save restored/);
 let now=performance.now()+1500;
 const tick=(increment=16)=>{now+=increment;frame(now);};
 tick();
 assert.equal(get('zone').textContent,'Town Hub');
 assert.match(get('gold').textContent,/Gold 95/);
 click('buy-potion');tick(1100);
 assert.equal(JSON.parse(saved).gold,80);
 click('inventory');click('debug-loot');tick(1100);
 const item=JSON.parse(saved).inventory[0].item;
 assert.equal(get('inventory-panel').hidden,false);
 assert.match(get('inventory-panel').innerHTML,/Grid Inventory/);
 const equip=new El();equip.dataset={action:'equip',itemId:item.id};
 hud.listeners.click({target:equip});
 tick(1100);
 assert.equal(JSON.parse(saved).equipment.weapon.id,item.id);
 win.keydown({key:'i'});tick();
 assert.equal(get('inventory-panel').hidden,true);
 click('travel');tick();
 assert.equal(get('zone').textContent,'Wilderness');
 const target={x:5,y:4}, p=worldToScreen(target,defaultCamera);
 canvas.listeners.click({clientX:20+p.x/2,clientY:30+p.y/2});
 tick(1100);
 const location=JSON.parse(saved).destination;
 assert.ok(Math.abs(location.x-target.x)<1e-10 && Math.abs(location.y-target.y)<1e-10);
 win.keydown({key:'d'});tick();
 assert.equal(get('zone').textContent,'Dungeon');
 click('return-marker');tick();
 assert.equal(get('zone').textContent,'Town Hub');
 click('boss');tick();
 assert.equal(get('zone').textContent,'Boss Room');
 click('new-run');tick();
 assert.equal(get('zone').textContent,'Town Hub');
 assert.equal(JSON.parse(saved).runCount,initial.runCount+1);
 assert.ok(calls.some(([k,t])=>k==='fillText'&&t==='Boss Room'));
});

