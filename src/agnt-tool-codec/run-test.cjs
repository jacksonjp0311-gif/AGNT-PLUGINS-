const { encodeIntent, scoreTools, getIndex, codecSelectTools } = require('./codec-integration.js');
const fs = require('fs');
const path = require('path');

const index = getIndex();
console.log('Index loaded:', index.tools.length, 'tools');

const tests = [
  ['check system health', 'system-coherence-monitor'],
  ['find unused plugins', 'ecosystem-status'],
  ['fix broken workflows', 'agnt-workflows'],
  ['build a CNN', 'neuralforge-create'],
  ['validate phi claim', 'pce-v3.5-validator'],
  ['search AI news', 'web-search'],
  ['push to github', 'github-plugin'],
  ['bitcoin price', 'get-bitcoin-price'],
  ['discord message', 'discord-api'],
  ['chemical synthesis', 'chemiframe-synthesize'],
];

let passed = 0;
tests.forEach(([q, expect]) => {
  const intent = encodeIntent(q);
  const scored = scoreTools(intent, index.tools || []);
  const top3 = scored.slice(0, 3).map(s => s.tool);
  const ok = top3.includes(expect);
  if (ok) passed++;
  console.log((ok ? 'PASS' : 'MISS') + ' "' + q + '" -> ' + scored[0].tool + ' (' + scored[0].score + ') top3:[' + top3.join(',') + ']');
});

console.log('\n' + passed + '/' + tests.length + ' passed');

// Full pipeline test
console.log('\n--- FULL PIPELINE TEST ---');
const schemas = index.tools.map(t => ({ function: { name: t.name, description: t.description } }));
const result = codecSelectTools('check system health and monitor credit usage', schemas, { maxTools: 8 });
console.log('Stats:', JSON.stringify(result.stats));
console.log('Selected:', result.ranked.map(r => r.schema?.function?.name + '(' + r.score + ')').join(', '));
console.log('Fallbacks:', result.fallbacks.join(', '));

// Write results to file for later reading
fs.writeFileSync(path.join(__dirname, 'test-results.json'), JSON.stringify({
  timestamp: new Date().toISOString(),
  passed: passed,
  total: tests.length,
  fail: tests.length - passed,
  tests: tests.map(([q, expect]) => {
    const intent = encodeIntent(q);
    const scored = scoreTools(intent, index.tools || []);
    return { query: q, expected: expect, top: scored[0].tool, score: scored[0].score, ok: scored.slice(0,3).map(s=>s.tool).includes(expect) };
  })
}, null, 2));

// Clean up this temp file
try { fs.unlinkSync(__filename); } catch {}
