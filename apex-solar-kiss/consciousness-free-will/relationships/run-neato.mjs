// Pin the installed Quarto runtime so rebuilding cannot silently switch Graphviz engines.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const share = process.env.QUARTO_SHARE_PATH;
assert(share, 'Set QUARTO_SHARE_PATH to the share directory of Quarto 1.7.33.');
function checked(relative, expected) {
  const bytes = fs.readFileSync(path.join(share, relative));
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), expected, 'Graphviz dependency mismatch: '+relative);
  return bytes;
}
const wrapper = checked('js/graphviz-wasm.js', '8d6c1517a55aea0aa05c1fae0eb221a6473bdc018e0c9e10e3e893ec4832ad4f');
const wasm = checked('wasm/graphvizlib.wasm', '75d33c9c6e0f3972b7fa064e67d03ce09c68a453f0adefdacd1c4dc1ed3ed943');
globalThis.Deno = {
  env: {get: () => share},
  readFileSync(p) {assert.equal(path.resolve(p),path.resolve(share,'wasm/graphvizlib.wasm'));return new Uint8Array(wasm);}
};
const {graphviz} = await import('data:text/javascript;base64,'+wrapper.toString('base64'));
const requests = JSON.parse(fs.readFileSync(0,'utf8'));
const engine = graphviz();
const results = [];
for (const {size,edges,seed} of requests) {
  assert(Number.isInteger(size) && size>=2 && Number.isInteger(seed));
  const dot = [
    'strict graph G {',
    'graph [mode=major, model=shortpath, start="random'+seed+'", maxiter=240, epsilon=0.000001, overlap=true, splines=false];',
    'node [shape=point, width=0, height=0, label=""];',
    'edge [len=1];',
    ...Array.from({length:size}, (_,i)=>'n'+i+';'),
    ...edges.map(([a,b])=>{assert(Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&a<b&&b<size);return 'n'+a+' -- n'+b+';';}),
    '}'
  ].join('\n');
  const out = await engine.layout(dot,'plain','neato');
  const xy = Array(size).fill(null);
  for(const line of out.split('\n')) {
    const match = /^node n(\d+) (\S+) (\S+) /.exec(line);
    if(!match)continue;
    const i = Number(match[1]);
    assert(i<size && !xy[i], 'invalid node index in Graphviz output');
    const point = [Number(match[2]), -Number(match[3])]; // Graphviz Y up -> SVG Y down
    assert(point.every(Number.isFinite));
    xy[i] = point;
  }
  assert(xy.every(p=>p !== null),'missing Graphviz coordinates');
  results.push(xy);
}
console.log(JSON.stringify(results));
