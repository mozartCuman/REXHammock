// Synthetic batches contain 100 attempts per known observer and tick.
export function quality(rows) {
  let attempts = 0, lost = 0, delta = 0, pairs = 0, previous = null;
  for (const row of rows) {
    if (row.state !== 'unknown') {
      attempts += 100;
      lost += row.state === 'down' ? 100 : row.state === 'degraded' ? 8 : 0;
    }
    if (previous != null && row.latency != null) {
      delta += Math.abs(row.latency - previous);
      pairs++;
    }
    previous = row.latency;
  }
  return {loss: attempts ? 100 * lost / attempts : null, jitter: pairs ? delta / pairs : null};
}

export function reconcile(open, rows) {
  const next = new Map(open);
  for (const row of rows) {
    if (row.state === 'up') next.delete(row.id);
    else if (!next.has(row.id)) next.set(row.id, {since: row.tick, acknowledged: false});
  }
  return next;
}

export function linksFor(ids, mode) {
  if (mode === 'mesh') return ids.flatMap((id,i) => ids.slice(i+1).map(other => [id,other]));
  if (mode === 'hub') return ids.slice(1).map(id => [ids[0], id]);
  return [['rj','sp'],['rj','ba'],['sp','sc'],['sp','us'],['ba','pt']];
}

export async function measure(request = fetch) {
  const start = performance.now();
  try {
    const response = await request('./assets/logo.svg', {
      method: 'HEAD', cache: 'no-store', redirect: 'error', credentials: 'omit',
      signal: AbortSignal.timeout(3000)
    });
    return {status: response.status, ok: response.ok, ms: performance.now() - start};
  } catch {
    return {status: null, ok: false, ms: null};
  }
}
