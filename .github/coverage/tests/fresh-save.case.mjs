import test from 'node:test';
import assert from 'node:assert/strict';

test('empty storage begins in the Town Hub without a restored-save notice',async()=>{
 const ids=new Map();
 const view=id=>{
  if(!ids.has(id))ids.set(id,{textContent:'',addEventListener(){},querySelector:view});
  return ids.get(id);
 };
 const root=view('#app'),canvas=view('#game-canvas');
 canvas.getContext=name=>{assert.equal(name,'2d');return {};};
 globalThis.document={querySelector:id=>id==='#app'?root:null};
 globalThis.window={addEventListener(){}};
 globalThis.requestAnimationFrame=()=>1;
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null}});
 await import('../../../src/main.ts');
 const message=view("[data-testid='message']").textContent;
 assert.match(message,/Town Hub/);
 assert.doesNotMatch(message,/restored/i);
});
