// Validate the saved layouts against the public atlas and derive the inspector's
// proposition-specific qualifications from the same source as the radial map.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');

const read = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');
const sha = (text) => crypto.createHash('sha256').update(text).digest('hex');
const raw = read('../atlas-data.public.js');
const atlasScope = { window: {} };
vm.runInNewContext(raw, atlasScope);
const atlas = atlasScope.window.CFW_ATLAS;
const audit = JSON.parse(read('census.json'));
const coordinates = JSON.parse(read('coordinates.json'));
assert.equal(sha(raw), audit.atlasSHA256, 'Regenerate the layouts for this atlas release.');
assert.equal(atlas.meta.family_generation, audit.familyGeneration);
assert.equal(sha(read('coordinates.json')), 'f7e689f1939ad8f1579c6b48213100c464c3dfa5835f9152df7089a6d3c00edd', 'Unexpected layout revision. Regenerate and review the coordinate sets.');

const records = new Map(atlas.objects.map(record => [record.id, record]));
assert.equal(records.size, atlas.objects.length);
assert.equal(records.size, audit.population.total);
const source = id => records.get(id).class === 'CFW-S';
const question = id => records.get(id).class === 'CFW-Q';
const sourceCount = [...records.keys()].filter(source).length;
assert.equal(sourceCount, audit.population.sources);
assert.equal(records.size - sourceCount, audit.population.primary);
for (const plane of ['registered', 'recorded', 'unedged']) {
  assert.equal(atlas[plane].length, audit.planes[plane]);
  for (const row of atlas[plane]) {
    assert(records.has(row.from) && records.has(row.to), 'Unknown endpoint in ' + plane);
  }
}
// A withdrawn ID keeps its original endpoints and reason as history only.
// Counts and undirected pairs alone cannot detect a relabelled or reassigned ID.
assert.deepEqual(Array.from(atlas.registered, r => [r.id, r.from, r.type, r.to]), [
  ['CFW-R-0001', 'CFW-C-001', 'bears-on', 'CFW-Q-001'],
  ['CFW-R-0002', 'CFW-C-002', 'bears-on', 'CFW-Q-001'],
  ['CFW-R-0006', 'CFW-C-006', 'bears-on', 'CFW-Q-002'],
]);
assert.deepEqual(Array.from(atlas.withdrawn, r => [r.id, r.former_from, r.former_relation, r.former_to]), [
  ['CFW-R-0003', 'CFW-C-003', 'conflicts-with', 'CFW-C-004'],
  ['CFW-R-0004', 'CFW-C-004', 'requires', 'CFW-C-001'],
  ['CFW-R-0005', 'CFW-C-005', 'conflicts-with', 'CFW-N-073'],
  ['CFW-R-0007', 'CFW-C-007', 'challenges', 'CFW-C-001'],
  ['CFW-R-0008', 'CFW-C-008', 'conflicts-with', 'CFW-C-009'],
]);
assert.equal(atlas.census.registered, atlas.registered.length);
assert.equal(atlas.census.withdrawn, atlas.withdrawn.length);
assert.equal(atlas.census.allocated, atlas.registered.length + atlas.withdrawn.length);
assert.equal(audit.withdrawn, atlas.withdrawn.length);
// The same reading can support more than one limb. Preserve every use
// and its event-specific grade, even when the source has a different grade.
const readings = atlas.recorded.filter(r => r.kind === 'claim-evidence' &&
  (r.from === 'CFW-F-001' || r.from === 'CFW-F-002')).map(r => [r.from, r.to, r.note]);
assert.equal(readings.length, 19);
assert.equal(sha(JSON.stringify(readings)), 'a8cc27ae6d585e1614c77275aa79dc12656d33498e17a4c0be76c0492524b46d',
  'Review each F-001 and F-002 reading, its grade and both inspectors.');
// The two propositions share a source event and occupy one undirected pair.
assert.deepEqual(Array.from(atlas.recorded.filter(r => r.from === 'CFW-N-459' ||
  r.to === 'CFW-N-459' || /^CFW-S-51[456]$/.test(r.from) || /^CFW-S-51[456]$/.test(r.to)),
  r => [r.from, r.to, r.kind, r.source_field, r.note]), ['i', 'ii'].map(p => [
  'CFW-N-459', 'CFW-S-514', 'node-evidence', 'node.EXACT SOURCE LINKAGE (adopted at admission, v68)',
  'proposition (' + p + ') · event 1 · CONTENT-VERIFIED · RE-VERIFY-BEFORE-QUOTE'
]));
const pairKey = (a, b) => JSON.stringify([a, b].sort());
const withdrawnPairs = new Set();
for (const row of atlas.withdrawn) {
  assert.equal(row.status, 'withdrawn');
  assert(row.reason.trim() && records.has(row.former_from) && records.has(row.former_to));
  assert(!('from' in row || 'to' in row || 'type' in row), 'Withdrawal shaped as an edge');
  withdrawnPairs.add(pairKey(row.former_from, row.former_to));
}
for (const row of [...atlas.registered, ...atlas.recorded, ...atlas.unedged]) {
  assert(!atlas.withdrawn.some(r => r.id === row.id) && !withdrawnPairs.has(pairKey(row.from, row.to)),
    'Withdrawal entered a relationship plane');
}

for (const basis of ['expanded', 'primary']) {
  const admitted = row => basis === 'expanded' || (!source(row.from) && !source(row.to));
  const all = [...atlas.registered, ...atlas.recorded].filter(admitted);
  const diagnostics = {
    all, registeredOnly: atlas.registered.filter(admitted),
    questionsSuppressed: all.filter(row => !question(row.from) && !question(row.to))
  };
  for (const [name, rows] of Object.entries(diagnostics)) {
    const ids = new Set();
    const pairs = new Set();
    for (const row of rows) {
      ids.add(row.from);
      ids.add(row.to);
      pairs.add(pairKey(row.from, row.to));
    }
    const count = audit.bases[basis][name];
    assert.equal(rows.length, count.rows);
    assert.equal(pairs.size, count.pairs);
    const sortedPairs = [...pairs].sort().map(pair => JSON.parse(pair));
    assert.equal(sha(JSON.stringify(sortedPairs, null, 2) + '\n'), count.pairSetSHA256);
    const linkedSources = [...ids].filter(source).length;
    assert.equal(linkedSources, count.linkedSources);
    const linkedPrimary = ids.size - linkedSources;
    assert.equal(linkedPrimary, count.linkedPrimary);
    assert.equal(count.unlinkedPrimary, audit.population.primary - linkedPrimary);
    assert.equal(count.unlinkedSources, basis === 'expanded' ? sourceCount - linkedSources : null);
    assert.equal(count.sourcesOutsidePlacementPopulation, basis === 'primary' ? sourceCount : 0);
    if (name === 'all') {
      assert.deepEqual(Object.keys(coordinates[basis]).sort(), [...ids].sort(), 'Saved coordinates must cover the full positioned field.');
      for (const point of Object.values(coordinates[basis])) assert(point.length === 2 && point.every(Number.isFinite));
    }
  }
}

const adapter = read('../cfw-map-adapter.js');
const begin = adapter.indexOf('  var ADOPTED_FIELDS =');
const end = adapter.indexOf('  /* the adopted references, per object/source pair', begin);
assert(begin !== -1 && end > begin, 'The radial adapter qualification table has changed.');
const sourceScope = {};
vm.runInNewContext(adapter.slice(begin, end), sourceScope);
const qualified = atlas.recorded.filter(row => sourceScope.ADOPTED_FIELDS.has(row.source_field));
const keyFor = row => [row.from, row.to, row.note].join('|');
assert.deepEqual([...qualified.map(keyFor)].sort(), Object.keys(sourceScope.ADOPTED).sort(), 'Each adopted proposition needs its own qualification.');
const limits = Object.fromEntries(qualified.map(row => {
  const key = keyFor(row);
  const wording = sourceScope.ADOPTED[key];
  return [key, {...wording, quotation: wording.quotation || sourceScope.ADOPTED_QUOTATION}];
}));
const output = JSON.stringify(limits, null, 2) + '\n';
if (process.argv.includes('--check')) {
  require('../check-typography.cjs')(atlas);
  require('../check-navigation.cjs')();
  assert.equal(read('qualifications.json'), output, 'Run build.cjs to refresh the radial qualifications.');
} else {
  fs.writeFileSync(path.join(__dirname, 'qualifications.json'), output);
}
console.log(audit.familyGeneration + ' · ' + records.size + ' searchable records · ' +
  Object.keys(coordinates.expanded).length + ' expanded / ' + Object.keys(coordinates.primary).length +
  ' primary positions · ' + qualified.length + ' qualified references');
