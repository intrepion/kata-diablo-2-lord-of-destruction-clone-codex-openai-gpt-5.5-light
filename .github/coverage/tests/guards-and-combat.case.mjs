import test from 'node:test';
import assert from 'node:assert/strict';
import {addLootToInventory,advanceGame,castSkill,chooseSkillLine,createGameState,createLootDrop,enterBossRoom,enterWilderness,useReturnMarker} from '../../../src/domain/game.ts';
import {defaultCamera} from '../../../src/domain/projection.ts';
import {createShell,renderGame} from '../../../src/render.ts';

test('action guards keep health, skill points, mana and cooldowns intact',()=>{
 const fresh=createGameState();
 assert.match(useReturnMarker(fresh).message,/only active in the Dungeon/);
 assert.match(chooseSkillLine(fresh,'Embercraft').message,/No skill point/);
 const outside=enterWilderness(fresh);
 assert.equal(enterWilderness(outside),outside);
 const player={...outside.player,mana:0};
 assert.match(castSkill({...outside,player},'cleave').message,/Not enough Mana/);
 const cooling={...player,mana:100,cooldowns:{...player.cooldowns,cleave:.1}};
 const blocked=castSkill({...outside,player:cooling},'cleave');
 assert.match(blocked.message,/cooling down/);
 assert.equal(blocked.player,cooling);
 assert.equal(createLootDrop(123).slot,'weapon');
});

test('a cultist attack honors its cooldown and defeat yields offhand loot',()=>{
 const outside=enterWilderness(createGameState());
 const cultist={...outside.enemies.find(e=>e.family==='rangedCultist'),position:{...outside.player.position},health:1,attackCooldown:0};
 const ready={...outside,enemies:[cultist]};
 const hit=advanceGame(ready,.01);
 assert.equal(hit.enemies[0].attackCooldown,1.6);
 assert.ok(hit.player.health<ready.player.health);
 const waiting=advanceGame(hit,.2);
 assert.equal(waiting.player.health,hit.player.health);
 const defeat=castSkill(waiting,'emberBolt');
 assert.equal(defeat.enemies[0].health,0);
 assert.ok(defeat.player.inventory.some(e=>e.item.slot==='offhand'));
});

test('a killing cleave prioritizes the boss and does not reapply damage after town return',()=>{
 const room=enterBossRoom(createGameState());
 const enemies=room.enemies.map(e=>({...e,health:1,position:{...room.player.position}}));
 const boss=enemies.find(e=>e.family==='ashenBrute');
 const add=enemies.find(e=>e!==boss);
 for(const pair of [[boss,add],[add,boss]]){
  const result=castSkill({...room,enemies:pair},'cleave');
  assert.equal(result.player.zone,'town');
  assert.equal(result.player.miniActComplete,true);
  assert.equal(result.player.inventory.length,1);
  assert.equal(result.player.skillPoints,room.player.skillPoints+1);
 }
});

test('an optional HUD panel can be absent while bound enemies still draw',()=>{
 assert.throws(()=>createShell({querySelector:()=>null}),/Failed to create Ashen Reach shell/);
 const frames=[], el={textContent:''};
 const hud={querySelector:selector=>/victory-panel|inventory-panel/.test(selector)?null:el};
 const calls={canvas:{width:1280,height:720}};
 const ctx=new Proxy(calls,{get:(o,k)=>o[k]??((...a)=>{
  if(k==='createLinearGradient')return {addColorStop(){}};
  if(k==='fill')frames.push(o.fillStyle);
 })});
 const base=enterWilderness(createGameState());
 const enemy={...base.enemies[0],position:{...base.player.position}};
 const state=castSkill({...base,enemies:[enemy]},'bindWretch');
 assert.ok(state.enemies[0].bindSeconds>0);
 renderGame(ctx,hud,state,defaultCamera);
 assert.ok(frames.includes('#6590ff'));
});
