import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,nodes} from '../src/core.mjs';
import {quality,reconcile,linksFor,measure} from '../src/metrics.mjs';

test('missing observations break jitter pairs and do not imply loss',()=>{
  const unknown={state:'unknown',latency:null};
  assert.deepEqual(quality([unknown]),{loss:null,jitter:null});
  assert.deepEqual(quality([{state:'up',latency:5},unknown,{state:'degraded',latency:25},{state:'up',latency:35}]),{loss:8/3,jitter:10});
  assert.equal(quality([{state:'down',latency:null}]).loss,100);
});
test('incident survives acknowledgment and closes on recovery',()=>{
  const fault=advance({history:[],events:[]},1,'outage');
  const open=reconcile(new Map(),fault.history[0].rows);
  open.get('ba').acknowledged=true;
  assert.equal(reconcile(open,fault.history[0].rows).get('ba').acknowledged,true);
  assert.equal(reconcile(open,advance(fault,2).history.at(-1).rows).size,0);
});
test('six observers form fifteen distinct mesh links',()=>{
  const ids=nodes.map(n=>n.id);
  assert.equal(new Set(linksFor(ids,'mesh').map(pair=>pair.join('-'))).size,15);
  assert.equal(linksFor(ids,'hub').length,5);
});
test('HTTP errors and timeouts are distinct',async()=>{
  assert.equal((await measure(async()=>new Response(null,{status:503}))).status,503);
  assert.equal((await measure(async()=>{throw Error()})).ms,null);
});
