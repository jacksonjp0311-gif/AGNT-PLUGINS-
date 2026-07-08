const { encodeIntent, scoreTools, getIndex } = require('./codec-integration.js');

console.log('=== Post-Enrichment Test ===\n');

const index = getIndex();
const tests = [
  {q: 'check system health', expect: 'system-coherence-monitor'},
  {q: 'monitor credit usage', expect: 'bankr-fee-monitor'},
  {q: 'find unused plugins', expect: 'ecosystem-status'},
  {q: 'fix broken workflows', expect: 'agnt-workflows'},
  {q: 'build a CNN', expect: 'neuralforge-create'},
  {q: 'validate phi claim', expect: 'pce-v3.5-validator'},
  {q: 'search AI news', expect: 'web-search'},
  {q: 'push to github', expect: 'github-plugin'},
  {q: 'detect drift', expect: 'ecosystem-status'},
  {q: 'bitcoin price', expect: 'get-bitcoin-price'},
  {q: 'discord message', expect: 'discord-api'},
  {q: 'chemical synthesis', expect: 'chemiframe-synthesize'},
];

let passed = 0;
tests.forEach(t => {
  const intent = encodeIntent(t.q);
  const scored = scoreTools(intent, index.tools || []);
  const top = scored[0]?.tool || 'none';
  const ok = top === t.expect || scored.slice(0, 3).some(s => s.tool === t.expect);
  if (ok) passed++;
  console.log((ok ? '✅' : '⚠️') + ' "' + t.q + '" → ' + top + ' (expected: ' + t.expect + ')');
});

console.log('\n' + passed + '/' + tests.length + ' passed');
