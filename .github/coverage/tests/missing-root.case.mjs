import test from 'node:test';
import assert from 'node:assert/strict';
test('missing root preflight reports why the game cannot start',async()=>{
 globalThis.document={querySelector:()=>null};
 await assert.rejects(import('../../../src/main.ts'),/Missing #app root/);
});
