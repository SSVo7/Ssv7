// Sealed activity log: each entry carries the SHA-256 of its content plus the previous entry's hash.
// Editing, reordering or deleting an entry in the middle breaks the chain and verifyChain reports where.
// This makes tampering evident on this device; it does not prevent it. A server-side signature is
// needed before a log can serve as proof to a third party.

export async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function canonical(entry) {
  const { hash, ...rest } = entry;
  return JSON.stringify(rest, Object.keys(rest).sort());
}

export async function seal(entry, prevHash) {
  const e = { ...entry, prev: prevHash || 'GENESIS' };
  e.hash = await sha256Hex(canonical(e));
  return e;
}

// entries: newest first. Returns { ok: true, count, head } or { ok: false, index, reason }.
export async function verifyChain(entries) {
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    if (!e.hash || (await sha256Hex(canonical(e))) !== e.hash) return { ok: false, index: i, reason: 'content' };
    const older = entries[i + 1];
    if (older && e.prev !== older.hash) return { ok: false, index: i, reason: 'link' };
  }
  return { ok: true, count: entries.length, head: entries.length ? entries[0].hash : null };
}
