import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceFoundation,createFoundationState,setClickDestination} from '../../../src/domain/foundations.ts';
import {screenToWorld,worldToScreen} from '../../../src/domain/projection.ts';

test('movement snaps to a nearby destination without overshooting or changing the prior state',()=>{
 const origin=createFoundationState();
 const target={x:0.01,y:-0.005};
 const queued=setClickDestination(origin,target);
 const arrived=advanceFoundation(queued,1/60);
 assert.deepEqual(arrived.player.position,target);
 assert.deepEqual(queued.player.position,{x:0,y:0});
 assert.equal(arrived.tick,queued.tick+1);
 assert.deepEqual(advanceFoundation(arrived,1/60).player.position,target);
});

test('a translated non-default camera maps clicks back to the same tile',()=>{
 const camera={origin:{x:300,y:180},tileWidth:80,tileHeight:40};
 const world={x:2.5,y:-1};
 const screen=worldToScreen(world,camera);
 assert.deepEqual(screen,{x:440,y:210});
 assert.deepEqual(screenToWorld(screen,camera),world);
});


test('default projection round-trips negative and fractional coordinates',async()=>{
 const {worldToScreen,screenToWorld}=await import('../../../src/domain/projection.ts');
 const p={x:-2.5,y:4.25};
 assert.deepEqual(screenToWorld(worldToScreen(p)),p);
});
