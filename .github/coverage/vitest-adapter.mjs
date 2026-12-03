import assert from 'node:assert/strict';
export {describe,it} from 'node:test';
export const expect=Object.assign(a=>({toBe:b=>assert.equal(a,b),toEqual:b=>{if(!b||typeof b!=='object'||!Object.values(b).some(n=>n?.close))return assert.deepEqual(a,b);const v={...a},w={...b}; for(const [k,n] of Object.entries(w))if(n?.close){assert.ok(Math.abs(v[k]-n.value)<0.5*10**(-n.digits));delete v[k];delete w[k];}assert.deepEqual(v,w);},
 toContain:b=>assert.ok(a.includes(b)),toBeLessThan:b=>assert.ok(a<b),toBeGreaterThan:b=>assert.ok(a>b),
 toHaveLength:b=>assert.equal(a.length,b),toMatchObject:b=>{for(const k of Object.keys(b))assert.deepEqual(a[k],b[k]);},
 not:{toBe:b=>assert.notEqual(a,b)}}), {closeTo:(value,digits=2)=>({close:true,value,digits})});

