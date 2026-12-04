import test from 'node:test';
import assert from 'node:assert/strict';
import {addLootToInventory,createGameState,createLootDrop,equipInventoryItem,sellInventoryItem,stashInventoryItem,usePotion,buyPotion} from '../../../src/domain/game.ts';
test('a full inventory preserves existing loot and accepts a replacement after a sale',()=>{
 let s=createGameState();
 for(let i=0;i<24;i++) s=addLootToInventory(s,{...createLootDrop(20+i,'ring'),id:'stored-'+i,footprint:{w:1,h:1}});
 assert.equal(s.player.inventory.length,24);
 const item={...createLootDrop(81,'ring'),id:'incoming',footprint:{w:1,h:1}};
 const rejected=addLootToInventory(s,item);
 assert.equal(rejected.player,s.player);
 assert.match(rejected.message,/full/);
 const next=addLootToInventory(sellInventoryItem(s,'stored-8'),item);
 assert.equal(next.player.inventory.length,24);
 assert.deepEqual(next.player.inventory.find(x=>x.item.id===item.id),{item,x:2,y:1});
});
test('equipping a replacement saves the old item and missing items do not change balances',()=>{
 const first=createLootDrop(20,'ring'), second=createLootDrop(21,'ring');
 let s=equipInventoryItem(addLootToInventory(createGameState(),first),first.id);
 s=equipInventoryItem(addLootToInventory(s,second),second.id);
 assert.equal(s.player.equipment.ring,second);
 assert.deepEqual(s.player.inventory.map(({item})=>item),[first]);
 for(const action of [equipInventoryItem,sellInventoryItem,stashInventoryItem]) assert.equal(action(s,'absent').player,s.player);
});
test('ineligible potion use and purchase leave gold and stock unchanged',()=>{
 const base=createGameState();
 const withPlayer=(overrides)=>({...base,player:{...base.player,...overrides}});
 for(const [action,s,message] of [[usePotion,withPlayer({potions:0}),/empty/],[usePotion,withPlayer({health:base.player.maxHealth}),/full/],[buyPotion,withPlayer({gold:14}),/requires 15/]]){
  const rejected=action(s);
  assert.equal(rejected.player,s.player);
  assert.match(rejected.message,message);
 }
});
