import test from 'node:test';
import assert from 'node:assert/strict';
import {preview,config} from './preview.mjs';
test('seven ordered slides and no publishing',()=>{const p=preview('2026-12-16');assert.equal(p.status,'preview');assert.equal(p.publishEnabled,false);assert.deepEqual(p.slides.map(s=>s.index),[1,2,3,4,5,6,7]);});
test('calendar cadence crosses month boundary',()=>{assert.equal(preview('2026-12-17').status,'not-due');assert.equal(preview('2027-01-01').status,'preview');assert.equal(preview('2026-12-15').status,'not-due');});
test('published episode never repeats',()=>assert.equal(preview('2026-12-18',{'miracles-001':{status:'published'}}).status,'hold'));
test('ambiguous publication holds',()=>assert.equal(preview('2026-12-18',{'miracles-001':{status:'ambiguous'}}).status,'hold'));
test('rejects live mode and invalid dates',()=>{assert.throws(()=>preview('2026-12-16',{}, {...config,publishEnabled:true}));assert.throws(()=>preview('2026-02-30'));});
test('rejects missing slide',()=>{const c=structuredClone(config);c.episodes[0].slides.pop();assert.throws(()=>preview('2026-12-16',{},c));});
