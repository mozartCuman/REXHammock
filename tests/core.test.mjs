import { nodes, sample, summarize, transitions, advance } from '../src/core.mjs';
import assert from 'node:assert/strict';
import {test} from 'node:test';

test("healthy sample", () => assert.ok((()=>sample(nodes[0],0).state==="up")()));
test("outage has no latency", () => assert.ok((()=>{const s=sample(nodes[2],0,"outage");return s.state==="down"&&s.latency===null})()));
test("missing is unknown", () => assert.ok((()=>sample(nodes[5],0,"missing").state==="unknown")()));
test("degraded latency", () => assert.ok((()=>sample(nodes[3],0,"degraded").latency>200)()));
test("empty window", () => assert.ok((()=>summarize([]).availability===null)()));
test("unknown excluded from availability", () => assert.ok((()=>{const s=summarize([{state:"up",latency:10},{state:"down",latency:null},{state:"unknown",latency:null}]);return s.availability===50&&Math.abs(s.coverage-66.6666667)<.001&&s.meanLatency===10})()));
test("all missing has null availability", () => assert.ok((()=>summarize([{state:"unknown",latency:null}]).availability===null)()));
test("state transitions", () => assert.ok((()=>{const s=transitions([{id:"a",state:"up"}],[{id:"a",state:"down"}],2);return s.length===1&&s[0].from==="up"&&s[0].to==="down"})()));
test("rolling window bounded", () => assert.ok((()=>{let s={history:[],events:[]};for(let i=0;i<100;i++)s=advance(s,i,"normal",10);return s.history.length===10&&s.history[0].tick===90})()));
test("recovery logged", () => assert.ok((()=>{let s=advance({history:[],events:[]},0);s=advance(s,1,"outage");s=advance(s,2,"normal");return s.events.length===2&&s.events[0].to==="up"})()));
test("deterministic", () => assert.ok((()=>JSON.stringify(sample(nodes[1],5))===JSON.stringify(sample(nodes[1],5)))()));
