import test from 'node:test';import assert from 'node:assert/strict';
import {encodeCase,decodeCase} from '../shared/repair-case.js';import {getGuide} from '../shared/catalog.js';
const plan={applianceId:'desk-fan',model:'TF-310',symptomId:'fan-no-power',checks:getGuide('desk-fan','fan-no-power').steps.map(step=>({title:step.title,checked:true})),outcome:'In progress',observations:[{question:'control feels stuck',action:'stop',message:'Seek help',source:'groq'}]};
test('portable case preserves completed checks and stop but marks notes unverified',()=>{const decoded=decodeCase(encodeCase(plan));assert.equal(decoded.outcome,'Needs a technician');assert.equal(decoded.checks.every(c=>c.checked),true);assert.equal(decoded.observations[0].source,'imported-unverified');});
test('case import rejects unsupported and mismatched profiles',()=>{for(const change of [{model:'UNKNOWN'},{applianceId:'blender'},{symptomId:'fake'},{checks:[]}])assert.throws(()=>decodeCase(encodeCase({...plan,...change})));});
test('case import reconstructs instructions from catalog, never imported text',()=>{const decoded=decodeCase(encodeCase({...plan,checks:plan.checks.map(()=>({title:'Open casing',checked:true}))}));assert.equal(decoded.checks.some(c=>c.title==='Open casing'),false);});
test('case import bounds input and rejects future formats',()=>{assert.throws(()=>decodeCase('x'.repeat(100001)));assert.throws(()=>decodeCase('{"format":"wickworks-repair-case","version":99}'));});

test('malformed observation collection is rejected with a useful error',()=>{assert.throws(()=>decodeCase(encodeCase({...plan,observations:{some:'invalid'}})),/observations are invalid/);});
