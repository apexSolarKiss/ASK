// Release checks use only Node. The separate browser pass takes the owner
// checker and Playwright by path. See relationships/README.md.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {pathToFileURL} = require('node:url');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const pages = ['index.html', 'figures/index.html', 'map/index.html', 'relationships/index.html'];

module.exports = function checkTypography(atlas) {
  const window = {};
  vm.runInNewContext(read('cfw-typography.js'), {window});
  const {record, prose, citation} = window.CFWType;
  const compiled = [];
  for (const original of atlas.objects) {
    const displayed = record(original);
    assert.equal(displayed.id, original.id);
    assert.equal(displayed.work, original.work);
    assert.equal(displayed.ask_ruled, original.ask_ruled);
    for (const [field, raw] of Object.entries(original)) {
      if (typeof raw !== 'string') continue;
      const value = displayed[field];
      if (raw !== value) {
        assert.equal(raw.length, value.length);
        for (let i = 0; i < raw.length; i++) {
          if (raw[i] !== value[i]) assert(/["']/.test(raw[i]) && /[“”‘’]/.test(value[i]));
        }
      }
      if (/["'“”‘’]/.test(raw)) compiled.push([original.id, field, raw, value]);
    }
    if (original.class === 'CFW-S') assert.equal(citation(original.work), displayed.label);
  }

  // Include only fields that can trigger conversion, independent of the
  // release number. New punctuation in the source needs editorial review.
  function inspect(value, key) {
    if (typeof value === 'string') {
      if (/["'“”‘’]/.test(value)) compiled.push([key, value]);
    } else if (value && typeof value === 'object') {
      for (const [name, child] of Object.entries(value)) inspect(child, key + '.' + name);
    }
  }
  for (const key of Object.keys(atlas)) {
    if (key.startsWith('ask_') || key === 'withdrawn') inspect(atlas[key], key);
  }
  const digest = crypto.createHash('sha256').update(JSON.stringify(compiled)).digest('hex');
  assert.equal(digest, 'd5d2b49e86a132c19eb0e03acec05d7004b7e58c4d98fdf08d4eb7c88fc68df0',
    'Review changed quotation roles, exact literals and visible results before updating this digest. Got ' + digest);

  assert.equal(prose('"They called it \'free won\'t\'."'), '“They called it ‘free won’t’.”');
  assert.equal(prose("'Tis a 'word'"), '’Tis a “word”');
  assert.equal(prose("use `say('hello')`"), "use `say('hello')`");
  assert.equal(citation('"A title with O\'Connor" (author\'s copy)'), '“A title with O\'Connor” (author’s copy)');
  assert.equal(citation('Scan "cottp d\'etat"'), 'Scan “cottp d\'etat”');
  assert.equal(citation("“Frankfurt's Will”"), "“Frankfurt's Will”");
  assert.equal(citation('https://example.org/a\'b'), "https://example.org/a'b");
  window.CFW_ATLAS = atlas;
  vm.runInNewContext(read('cfw-map-adapter.js'), {window});
  const {search} = window.CFW_RADIAL.adapter.facets;
  assert.equal(search.foldQuotes, true, 'Normalize quotes before the radial search ranks labels');
  assert.equal(search.limit, 40);

  for (const name of pages) {
    const page = read(name);
    // Quick source gate for these static pages, including metadata and
    // accessible names. The browser pass below checks parsed text.
    const html = page.replace(/<!--[\s\S]*?-->/g, '');
    const text = html.replace(/<[^>]*>/g, ' ');
    assert.doesNotMatch(text, /["']|&(?:quot|apos|#0*3[49]|#x0*2[27]);/i, name);
    for (const [, value] of html.matchAll(/\s(?:alt|title|aria-label|content|placeholder)="([^"]*)"/gi)) {
      assert.doesNotMatch(value, /['"]|&(?:quot|apos|#0*3[49]|#x0*2[27]);/i, name);
    }
    if (name !== 'figures/index.html') {
      assert(page.indexOf('atlas-data.public.js') >= 0 &&
        page.indexOf('cfw-typography.js') > page.indexOf('atlas-data.public.js'), name);
    }
  }
  console.log('CFW typography · ' + compiled.length + ' reviewed fields · ' + pages.length + ' static pages');
};

async function radialRanking(page, input) {
  // The same name can be a title prefix, part of a label or a field
  // match. Compare ordered IDs in the actual drawer, including its cap.
  const groups = [
    ['"free will"', '“free will”', '“free will"', '"free will”'],
    ["'s", '’s', '‘s'],
    ["'free won't'", '‘free won’t’', "'free won’t’"]
  ];
  const visible = [];
  for (const queries of groups) {
    let first;
    for (const query of queries) {
      await input.fill(query);
      const ids = await page.locator('.radial-drawer-rs').allTextContents();
      if (first) assert.deepEqual(ids, first, 'Radial order for ' + query);
      else first = ids;
    }
    visible.push(first);
  }
  assert.deepEqual(visible[0], ['CFW-S-237', 'CFW-N-237', 'CFW-S-404']);
  assert.equal(visible[1].length, 40);
  assert.deepEqual(visible[2], ['CFW-N-357']);

  // Remount the same map with room for every result. Check both sides
  // of the boundary and compare the full ranked order across spellings.
  const all = await page.evaluate(groups => {
    const {adapter, data, modules} = window.CFW_RADIAL;
    window.CFW_MAP.destroy();
    const search = {...adapter.facets.search, limit: data.nodes.length + data.records.length};
    const map = window.DIAGRAM_RADIAL.mount({
      host: document.querySelector('[data-radial]'), data, modules,
      adapter: {...adapter, facets: {...adapter.facets, search}}
    });
    const facets = map.service('facets');
    const results = groups.map(queries => queries.map(q => facets.search(q).map(e => e.key)));
    map.destroy();
    return results;
  }, groups);
  assert(all[1][0].length > 40, 'Apostrophe regression must exercise truncation');
  assert(all[1][0].includes('CFW-S-201'), 'The released single-quoted Śaṅkara title remains searchable');
  all.forEach(([first, ...others], i) => {
    assert.deepEqual(first.slice(0, 40), visible[i]);
    for (const ids of others) assert.deepEqual(ids, first);
  });
}

async function browserCheck(checkerPath, playwrightPath) {
  const {checkPublicProse} = await import(pathToFileURL(checkerPath));
  const {chromium} = await import(pathToFileURL(playwrightPath));
  const browser = await chromium.launch({channel: 'chrome'});
  const base = '/apex-solar-kiss/consciousness-free-will/';
  const site = path.resolve(__dirname, '../..');
  const errors = [];
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      const file = path.resolve(site, '.' + url.pathname);
      if (url.origin !== 'https://cfw.invalid' || !file.startsWith(site + path.sep)) return route.abort();
      return route.fulfill({path: path.extname(file) ? file : path.join(file, 'index.html')});
    });
    for (const name of pages) {
      await page.goto('https://cfw.invalid' + base + name);
      if (name === 'index.html') {
        await page.waitForSelector('.cfw-inline-diagram figure', {state: 'attached'});
        assert.equal(await page.locator('.askc-error').count(), 0);
        assert.equal(await page.locator('figure').count(), 4);
        assert.equal(await page.locator('.wave-turn').count(), 6);
        assert.match(await page.locator('#intro p.doc-lede').first().innerText(), /how I know that “I” am conscious\./);
        assert.match(await page.locator('#askc').innerText(), /emitting “I think, therefore I am”/);
        assert(await page.evaluate(() => {
          const blocks = window.CFW_ATLAS.ask_simulation.sections[3].blocks;
          const quotes = document.querySelectorAll('#simulation blockquote');
          if (quotes.length !== 3 || ![4, 6, 8].every((index, i) =>
            blocks[index].spans.map(s => s.v).join('') === quotes[i].textContent)) return false;
          const questions = window.CFW_ATLAS.objects.filter(o => o.class === 'CFW-Q');
          return questions.length === 6 && questions.every(o => {
            const slot = document.querySelector('[data-ruling="' + o.id + '"]');
            return Object.values(o.ask_ruled).every(v => slot.textContent.includes(v));
          });
        }));
      }
      if (name === 'figures/index.html') assert.equal(await page.locator('figure').count(), 13);

      // Use complete clauses across emphasis and link boundaries. Code,
      // verbatim readings and raw records have separate fidelity checks.
      const prose = await page.evaluate(() => {
        const result = [];
        const labels = new Set((window.CFW_ATLAS?.objects || []).map(o => window.CFWType.record(o).label + ' · ' + o.id));
        for (const node of document.querySelectorAll('p, li, dt, dd, h1, h2, h3, h4, h5, summary, figcaption')) {
          if (node.closest('[data-ruling], blockquote, pre, code, #inspector, #plain')) continue;
          const copy = node.cloneNode(true);
          copy.querySelectorAll('pre, code').forEach(part => part.replaceWith('literal'));
          result.push(copy.textContent);
        }
        for (const node of document.querySelectorAll('[aria-label], [alt], [title], [placeholder], meta[content]')) {
          for (const key of ['aria-label', 'alt', 'title', 'placeholder', 'content']) {
            const value = node.getAttribute(key);
            // The graph's record names contain the same protected title
            // interiors and code as their reviewed labels.
            if (value && !labels.has(value)) result.push(value);
          }
        }
        return result;
      });
      for (const text of prose) {
        const code = ['`authority`', '`legitimate`', '`authorit | jurisdict`'].map(literal =>
          ({index: text.indexOf(literal), text: literal})).filter(span => span.index >= 0);
        assert.deepEqual(checkPublicProse(text, code), [], name + ' ' + text.slice(0, 160));
      }
      if (name === 'figures/index.html') continue;

      const radial = name === 'map/index.html', network = name === 'relationships/index.html';
      if (radial) {
        // The About caption shares space with the census on the exported page.
        await page.evaluate(async () => {
          await document.fonts.ready;
          const plate = await window.CFW_MAP.service('export').run('page', {download: false});
          if (!plate.ok || !plate.blob.size) throw new Error('Empty radial page export');
        });
        await page.locator('.radial-drawer-trigger').click();
      }
      if (network) {
        await page.waitForSelector('#record-heading', {state: 'attached'});
        const residual = await page.evaluate(() => window.CFW_ATLAS.objects.find(o => o.id === 'CFW-Q-001').ask_ruled.residual);
        assert((await page.locator('#inspector p.smallcopy').allTextContents()).includes(residual));
        await page.locator('#find').click();
      }
      const input = page.locator(radial ? '.radial-drawer-q' : network ? '#query' : '#oq');
      const hits = page.locator(radial ? '.radial-drawer-r' : network ? '#results .record-button' : '.ores-r');
      for (const [id, ...queries] of [
        ['C-009', '"easy"', '“easy”'],
        ['N-357', "'free won't'", '"free won\'t"', '“free won’t”', '“free won\'t”'],
        ['S-247', "O'Connor", 'O’Connor'],
        ['S-232', '"Compatibilism"', '“Compatibilism”'],
        ['S-003', "'Attention schema theory'", '“Attention schema theory”']
      ]) {
        let previous;
        for (const query of queries) {
          await input.fill(query);
          const results = await hits.allTextContents();
          assert(results.some(text => text.includes(id)), name + ' ' + query);
          if (previous) assert.deepEqual(results, previous, name + ' ' + query);
          previous = results;
        }
      }
      await input.fill('CFW-S-134');
      const title = '“Comment on "Detecting Awareness in the Vegetative State."”';
      assert((await hits.first().textContent()).includes(title));
      if (radial || network) {
        await hits.first().click();
        const inspector = page.locator(radial ? '[data-radial-slot="inspector"]' : '#inspector');
        await inspector.getByText(title, {exact: false}).first().waitFor({state: 'attached'});
        const work = await page.evaluate(() => window.CFW_ATLAS.objects.find(o => o.id === 'CFW-S-134').work);
        assert((await inspector.textContent()).includes(work), 'Released work must remain exact');
      }
      if (radial) {
        // Selecting a source can close the drawer at this viewport.
        if (!await input.isVisible()) await page.locator('.radial-drawer-trigger').click();
        await radialRanking(page, input);
      }
    }
    assert.deepEqual(errors, []);
    console.log('CFW browser typography · four routes, three searches, both inspectors');
  } finally {
    await browser.close();
  }
}

if (require.main === module) browserCheck(...process.argv.slice(2)).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
