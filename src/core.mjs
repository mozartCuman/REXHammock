/* REXHammock standalone simulation. Synthetic observations only. */
export const nodes = [
  {
    "id": "rj",
    "name": "Rio de Janeiro",
    "region": "Brazil",
    "x": 355,
    "y": 330,
    "base": 22
  },
  {
    "id": "sp",
    "name": "São Paulo",
    "region": "Brazil",
    "x": 333,
    "y": 365,
    "base": 32
  },
  {
    "id": "ba",
    "name": "Bahia",
    "region": "Brazil",
    "x": 373,
    "y": 282,
    "base": 45
  },
  {
    "id": "sc",
    "name": "Santa Catarina",
    "region": "Brazil",
    "x": 323,
    "y": 394,
    "base": 48
  },
  {
    "id": "us",
    "name": "Virginia",
    "region": "USA",
    "x": 206,
    "y": 130,
    "base": 125
  },
  {
    "id": "pt",
    "name": "Lisbon",
    "region": "Portugal",
    "x": 467,
    "y": 143,
    "base": 170
  }
];

export function sample(node,tick,scenario="normal"){
  const missing=scenario==="missing" && node.id==="pt";
  const down=scenario==="outage" && node.id==="ba";
  const delay=scenario==="degraded" && node.id==="sc";
  const latency=missing||down?null:Math.round(node.base+6*Math.sin(tick*.57+node.base)+(delay?190:0));
  return {id:node.id,tick,state:missing?"unknown":down?"down":delay?"degraded":"up",latency};
}

export function summarize(rows){
  const known=rows.filter(r=>r.state!=="unknown");
  const responded=known.filter(r=>r.state==="up"||r.state==="degraded");
  const latencies=responded.map(r=>r.latency).filter(Number.isFinite);
  return {availability:known.length?100*responded.length/known.length:null,coverage:rows.length?100*known.length/rows.length:null,meanLatency:latencies.length?latencies.reduce((a,b)=>a+b,0)/latencies.length:null,known:known.length,total:rows.length};
}

export function transitions(previous,current,tick){
  const byId=new Map(previous.map(r=>[r.id,r.state]));
  return current.filter(r=>byId.has(r.id)&&byId.get(r.id)!==r.state).map(r=>({id:r.id,tick,from:byId.get(r.id),to:r.state}));
}

export function advance(state,tick,scenario="normal",limit=60){
  if(!Number.isInteger(limit)||limit<1)throw new RangeError("limit must be a positive integer");
  const current=nodes.map(n=>sample(n,tick,scenario));
  const previous=state.history.at(-1)?.rows??[];
  return {history:[...state.history,{tick,rows:current}].slice(-limit),events:[...transitions(previous,current,tick),...state.events].slice(0,100)};
}
