import test from 'node:test';
import assert from 'node:assert/strict';
test('missing canvas preflight reports why the game cannot start',async()=>{
 const hud={querySelector:()=>({})};
 const root={querySelector:selector=>selector==='#game-canvas'?{getContext:()=>null}:selector==='.hud'?hud:{}};
 globalThis.document={querySelector:()=>root};
 await assert.rejects(import('../../../src/main.ts'),/Canvas rendering is unavailable/);
});
