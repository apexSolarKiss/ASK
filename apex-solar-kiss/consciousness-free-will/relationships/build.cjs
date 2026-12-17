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
assert.equal(sha(read('coordinates.json')), '86337dcea6555cd31e3d7d2d8096e58fa511b1f2661cc8834ab70a43fa8c5592', 'Unexpected layout revision. Regenerate and review the coordinate sets.');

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
      pairs.add(JSON.stringify([row.from, row.to].sort()));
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
  assert.equal(read('qualifications.json'), output, 'Run build.cjs to refresh the radial qualifications.');
} else {
  fs.writeFileSync(path.join(__dirname, 'qualifications.json'), output);
}
console.log(audit.familyGeneration + ' · ' + records.size + ' searchable records · ' +
  Object.keys(coordinates.expanded).length + ' expanded / ' + Object.keys(coordinates.primary).length +
  ' primary positions · ' + qualified.length + ' qualified references');
