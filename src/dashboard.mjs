
import {nodes,advance,summarize} from './core.mjs';
import {quality,reconcile,linksFor,measure} from './metrics.mjs';
let incidents=new Map();
/** @returns {any} */
const $=id=>document.getElementById(id);
let state={history:[],events:[]},tick=0,running=true;
const fmt=(n,suffix)=>n===null?'—':n.toFixed(1)+suffix;
const colors={up:'#4ed2a0',down:'#f17f7f',degraded:'#e8b85c',unknown:'#93a3b7'};
for(const node of nodes) $('region').add(new Option(node.name,node.id));
$('region').onchange=$('layout').onchange=render;
function render(){
 const current=state.history.at(-1)?.rows??[],all=state.history.flatMap(x=>x.rows),m=summarize(all);
 $('availability').textContent=fmt(m.availability,'%');$('coverage').textContent=fmt(m.coverage,'%');$('latency').textContent=fmt(m.meanLatency,' ms');$('affected').textContent=current.filter(x=>x.state!=='up').length;
 $('clock').textContent='Tick '+(tick-1)+' · '+state.history.length+'/60 samples per observer';
 $('observers').innerHTML=nodes.map(n=>{const s=current.find(x=>x.id===n.id);const q=quality(all.filter(x=>x.id===n.id));const a=summarize(all.filter(x=>x.id===n.id));return '<tr><td>'+n.name+'</td><td class="'+s.state+'">'+s.state.toUpperCase()+'</td><td>'+(s.latency===null?'—':s.latency+' ms')+'</td><td>'+fmt(a.availability,'%')+'</td><td>'+fmt(q.loss,'%')+'</td><td>'+fmt(q.jitter,' ms')+'</td></tr>'}).join('');
 $('events').innerHTML=state.events.length?state.events.map(e=>'<tr><td>'+e.tick+'</td><td>'+nodes.find(n=>n.id===e.id).name+'</td><td class="'+e.from+'">'+e.from+'</td><td class="'+e.to+'">'+e.to+'</td></tr>').join(''):'<tr><td colspan="4" class="muted">No state transitions observed yet.</td></tr>';
 const links=linksFor(nodes.map(n=>n.id),$('layout').value);
 const samples=all.filter(x=>x.id===$('region').value);
 const peak=Math.max(0,...samples.map(x=>x.latency??0));
 $('peak').textContent='Peak: '+(peak?peak+' ms':'—')+' · Red ticks indicate no response or missing data';
 $('trend').innerHTML=samples.map((x,i)=>{
   const height=x.latency==null?4:80*x.latency/peak;
   return '<rect width="7" x="'+(i*10)+'" y="'+(84-height)+'" height="'+height+'" fill="'+(x.latency==null?colors.down:'#d3ac63')+'"><title>Tick '+x.tick+' · '+fmt(x.latency,' ms')+'</title></rect>';
 }).join('');
 $('open').textContent=incidents.size?'':'No open incidents';
 for(const [id,incident] of incidents){
   const button=document.createElement('button');
   button.textContent=nodes.find(n=>n.id===id).name+' · since '+incident.since+' · '+(incident.acknowledged?'Acknowledged':'Acknowledge');
   button.disabled=incident.acknowledged;
   button.onclick=()=>{incident.acknowledged=true;render()};
   $('open').append(button);
 }
 let svg='<g stroke="#243951" stroke-width="1">';
 for(let x=0;x<660;x+=40)svg+='<path d="M'+x+' 0V430"/>';
 for(let y=0;y<430;y+=40)svg+='<path d="M0 '+y+'H660"/>';
 svg+='</g><g fill="#20354c" stroke="#354e67" stroke-width="1.3"><path d="M86 72L166 40 263 55 290 112 258 150 226 166 215 213 178 193 147 141 103 115Z"/><path d="M239 218L310 210 390 258 384 331 345 390 310 420 284 350 269 285Z"/><path d="M432 82L509 68 586 91 603 128 541 155 520 196 477 174 445 139Z"/><path d="M454 188L527 186 567 225 539 308 492 332 457 268Z"/></g>';
 for(const [a,b] of links){const p=nodes.find(n=>n.id===a),q=nodes.find(n=>n.id===b);const bad=[a,b].some(i=>current.find(r=>r.id===i).state!=='up');svg+='<path d="M'+p.x+' '+p.y+'L'+q.x+' '+q.y+'" fill="none" stroke="'+(bad?'#9a7950':'#4d789b')+'" stroke-width="2" stroke-dasharray="5 4"/>'}
 for(const n of nodes){const s=current.find(r=>r.id===n.id);svg+='<circle cx="'+n.x+'" cy="'+n.y+'" r="7" fill="'+colors[s.state]+'" stroke="#0b1628" stroke-width="2"/><text x="'+(n.x+12)+'" y="'+(n.y+4)+'" fill="#e5edf7" font-size="12">'+n.name+'</text>'}
 $('map').innerHTML=svg;
}
function step(){state=advance(state,tick++,$('scenario').value);incidents=reconcile(incidents,state.history.at(-1).rows);render()}
$('pause').onclick=()=>{running=!running;$('pause').textContent=running?'Pause':'Resume'};
$('step').onclick=step;$('reset').onclick=()=>{incidents.clear();state={history:[],events:[]};tick=0;$('scenario').value='normal';step()};
$('scenario').onchange=step;step();setInterval(()=>{if(running)step()},1500);

$('export').onclick=()=>{
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([JSON.stringify({source:'synthetic',...state})],{type:'application/json'}));
 link.download='observations.json';
 link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
let generation=0;
$('probe').onclick=()=>{
 const run=++generation;
 const active=run%2===1;
 $('probe').textContent=active?'Stop checks':'Start checks';
 $('result').textContent=active?'Checking…':'Stopped';
 async function check(){
   if(run!==generation)return;
   const result=await measure();
   if(run!==generation)return;
   $('result').textContent=result.status===null?'Request failed':'HTTP '+result.status+' · '+fmt(result.ms,' ms');
   setTimeout(check,5000);
 }
 if(active)void check();
};
