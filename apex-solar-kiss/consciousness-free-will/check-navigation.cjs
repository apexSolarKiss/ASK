// The release check below has no external dependencies. Pass a Playwright
// module path on the command line for the interactive cases.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const sections = ['conclusion', 'axis', 'consciousness-as-simulation',
  'boundary-self-maintenance-and-felt-need', 'survey', 'questions', 'evidence'];

function checkContents() {
  const toc = html.match(/<nav [^>]*aria-label="On this page"[^>]*>([\s\S]*?)<\/nav>/);
  assert(toc, 'Missing inline contents');
  const links = [...toc[1].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)];
  assert.deepEqual(links.map(m => m[1]), sections.map(id => '#' + id));
  assert.equal((toc[1].match(/<a\b/g) || []).length, sections.length);
  for (const id of sections) {
    const target = 'id="' + id + '"';
    assert.equal(html.split(' ' + target).length, 2, 'Expected one target for ' + id);
    assert(html.includes('<div class="doc-titled" ' + target + ' tabindex="-1">'));
  }
  assert.equal(html.split('data-surface-nav-current').length, 2);
  assert.match(html, /<li data-surface-nav-current><\/li>/);
  assert(html.indexOf('/cfw-release.js"') > 0 && html.indexOf('/cfw-release.js"') < html.indexOf('/surface-shell.js"'));
  // Run the actual menu builder without an atlas or a browser. Record only
  // the nodes appended to the marker. The browser cases check the shell DOM.
  function node(tag) {
    return {tag, children: [], appendChild(n) { this.children.push(n); },
      setAttribute(key, value) { this[key] = value; }};
  }
  const marker = node('li');
  const contents = {querySelectorAll: () => links.map(([, href, textContent]) =>
    ({textContent, getAttribute: key => key === 'href' ? href : null}))};
  const source = {content: {querySelector: () => marker}};
  const document = {
    querySelector: selector => selector === 'template.surface-nav-source' ? source : contents,
    getElementById: id => sections.includes(id) ? {id} : null,
    createElement: node, addEventListener() {}
  };
  const script = fs.readFileSync(path.join(__dirname, 'cfw-release.js'), 'utf8');
  require('node:vm').runInNewContext(script, {document, window: {addEventListener() {}}});
  assert.deepEqual(marker.children.map(n => n.tag), ['ul']);
  assert.deepEqual(marker.children[0].children.map(li => {
    assert.equal(li.tag, 'li');
    assert.deepEqual(li.children.map(n => n.tag), ['a']);
    const [a] = li.children;
    return [a.href, a.textContent];
  }), links.map(m => m.slice(1)));
}

module.exports = checkContents;

async function checkPage(page, width, reducedMotion) {
  const site = path.resolve(__dirname, '../..');
  const origin = 'https://cfw.invalid';
  const url = origin + '/apex-solar-kiss/consciousness-free-will?contents=1';
  await page.route('**/*', route => {
    const request = new URL(route.request().url());
    const file = path.resolve(site, '.' + request.pathname);
    if (request.origin !== origin || !file.startsWith(site + path.sep)) return route.abort();
    return route.fulfill({path: path.extname(file) ? file : path.join(file, 'index.html')});
  });
  page.setDefaultTimeout(5000);
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  const inline = page.locator('nav[aria-label="On this page"]');
  const dialog = page.locator('#surface-nav-panel');
  const current = dialog.locator('[aria-current="page"]');
  const children = dialog.locator('[aria-current="page"] + ol');
  const entries = root => root.locator('a').evaluateAll(links =>
    links.map(link => [link.textContent.trim(), link.getAttribute('href')]));
  assert.equal(await current.count(), 1);
  assert.equal(await current.innerText(), 'conclusions');
  assert.deepEqual(await entries(children), await entries(inline));
  assert.equal(await page.locator('.askc-error').count(), 0);
  for (const id of sections) assert.equal(await page.locator('#' + id).count(), 1);
  for (const [id, previous] of [['three-readings-of-self-awareness', 'P'], ['three-questions-about-machine-consciousness', 'H4']]) {
    const list = page.locator('ol[aria-labelledby="' + id + '"]');
    assert.equal(await page.locator('#' + id).count(), 1);
    assert.deepEqual(await list.evaluate(ol => {
      const rail = ol.parentElement, style = getComputedStyle(rail);
      return [ol.children.length, rail.children.length, rail.matches('.surface-emphasis-rail.surface-emphasis--magenta'),
        style.borderLeftWidth, style.paddingLeft, rail.previousElementSibling.tagName, rail.nextElementSibling.tagName];
    }), [3, 1, true, '2px', '16px', previous, 'P']);

    await list.evaluate(ol => {
      const previous = ol.style.fontSize;
      ol.style.fontSize = 2 * parseFloat(getComputedStyle(ol).fontSize) + 'px';
      const style = getComputedStyle(ol);
      const fits = parseFloat(style.paddingLeft) >= 1.3 * parseFloat(style.fontSize);
      ol.style.fontSize = previous;
      if (!fits) throw new Error('Enlarged numerals need room inside the rail');
    });
  }

  const trigger = page.locator('button.surface-mark:not([disabled])').first();
  async function open(keyboard) {
    if (keyboard) await trigger.press('Enter');
    else await trigger.tap();
    await page.waitForSelector('dialog.is-open[open]');
    await dialog.evaluate(d => Promise.all(d.getAnimations().map(a => a.finished)));
    if (width < 600) {
      const geometry = await dialog.evaluate(d => {
        const head = d.querySelector('.surface-nav-head');
        const handle = d.querySelector('.surface-nav-handle').getBoundingClientRect();
        return [head.scrollWidth - head.clientWidth, Math.round(handle.x + handle.width / 2 - innerWidth / 2)];
      });
      assert.deepEqual(geometry, [0, 0]);
    }
  }

  async function landing(id, pointer) {
    await page.waitForFunction(id => location.hash === '#' + id && !document.querySelector('dialog[open]') &&
      !document.documentElement.hasAttribute('data-surface-nav-locked'), id);
    const actual = await page.evaluate(id => {
      const target = document.getElementById(id);
      const heading = target.querySelector(':scope > h2');
      const top = heading.getBoundingClientRect().top;
      const mark = document.querySelector('button.surface-mark:not([disabled])');
      const mobile = document.documentElement.dataset.surfaceNavMode === 'mobile';
      return [location.search, document.activeElement.id, getComputedStyle(target).outlineStyle,
        getComputedStyle(heading).outlineStyle, target.hasAttribute('data-cfw-pointer-entry'),
        top >= (mobile ? 0 : mark.getBoundingClientRect().bottom) && top < innerHeight];
    }, id);
    assert.deepEqual(actual, ['?contents=1', id, 'none', pointer ? 'none' : 'solid', pointer, true],
      JSON.stringify({width, reducedMotion, id, pointer, actual}));
  }

  for (const menu of [inline, children]) {
    for (const id of sections) {
      const link = menu.locator('a[href="#' + id + '"]');
      if (menu === children) await open(false);
      await link.tap();
      await landing(id, true);
      await page.keyboard.press('ArrowRight');
      await landing(id, false);
      if (menu === children) await open(true);
      await link.press('Enter');
      await landing(id, false);
      await page.keyboard.press('Tab');
      assert.equal(await page.locator('[data-cfw-pointer-entry]').count(), 0);
    }
  }
}

async function run(modulePath, engine) {
  const pw = await import(pathToFileURL(modulePath));
  const browser = await pw[engine].launch(engine === 'chromium' ? {channel: 'chrome'} : {});
  try {
    for (const reducedMotion of ['reduce', 'no-preference']) {
      for (const [width, height] of [[320, 568], [390, 844], [1440, 880]]) {
        const page = await browser.newPage({viewport: {width, height}, hasTouch: true,
          isMobile: width < 600, colorScheme: width === 390 ? 'light' : 'dark', reducedMotion});
        await checkPage(page, width, reducedMotion);
        await page.close();
        console.log(engine, browser.version(), width, reducedMotion, '14 contents cases passed');
      }
    }
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  checkContents();
  if (process.argv[2]) run(process.argv[2], process.argv[3] || 'chromium').catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
