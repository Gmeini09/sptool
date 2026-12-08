// The F01 sets mapped as reload up to 1.11.0 are the suppressed shots: a reload written there made the suppressor
// sound like a reload in the game. They are suppressor slots now, and old reload entries can't come back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); }, key: () => null, length: 0,
};
const { loadMapping, streamsFor, SUPPRESSED_NOT_RELOAD, SERVER_MAPPING_KEY } = await import('../src/formats/mapping');

test('shipped: no reload on the suppressor streams, every pistol has a suppressor mapping', () => {
  const m = loadMapping();
  for (const w of ['pistol', 'pistol_mk2', 'pistol50'] as const) assert.ok(streamsFor(m, w, 'suppressed_fire').length >= 2, w);
  assert.equal(m.entries.filter((e) => SUPPRESSED_NOT_RELOAD.has(e.stream) && e.slot !== 'suppressed_fire').length, 0);
  assert.equal(SUPPRESSED_NOT_RELOAD.size, 14);
});

test('an old local copy or published mapping with the reload entries does not bring them back', () => {
  const [id] = [...SUPPRESSED_NOT_RELOAD];
  const old = { version: 1, updatedAt: 1, entries: [{ file: 'F01', stream: id, weapon: 'pistol', slot: 'mag_out' }, { file: 'F03', stream: 277856074, weapon: 'pistol', slot: 'fire' }] };
  store.set('sptool:mapping', JSON.stringify({ ...old, removed: [] }));
  store.set(SERVER_MAPPING_KEY, JSON.stringify(old));
  const m = loadMapping();
  const e = m.entries.find((x) => x.file === 'F01' && x.stream === id)!;
  assert.equal(e.slot, 'suppressed_fire');
  assert.ok(m.entries.some((x) => x.file === 'F03' && x.slot === 'fire'), 'other entries stay');
});
