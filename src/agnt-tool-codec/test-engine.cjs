const { codecSelectTools, encodeIntent, scoreTools, getIndex } = require('./codec-integration.js');

console.log('=== AGNT Tool Codec Engine Test ===\n');

// Test the index loaded
const index = getIndex();
console.log('Index loaded:', index.tools?.length, 'tools');

// Test encoding
const tests = [
  'check system health',
  'monitor credit usage', 
  'build a CNN for image classification',
  'validate the golden ratio claim',
  'find unused plugins',
  'search for AI news',
  'fix broken workflows',
  'push to github',
  'detect drift in system state',
  'bitcoin price',
  'send a discord message',
  'run chemical synthesis',
];

console.log('\n=== ENCODING TESTS ===\n');
tests.forEach(q => {
  const intent = encodeIntent(q);
  const scored = scoreTools(intent, index.tools || []);
  const top = scored.slice(0, 5);
  console.log('Query: "' + q + '"');
  console.log('  Intent: ' + intent.primaryIntent + ' | Domain: ' + intent.primaryDomain + ' | Keywords: ' + intent.keywords.slice(0,5).join(','));
  console.log('  Top: ' + top.map(t => t.tool + '(' + t.score + ')').join(', '));
  console.log('');
});

// Test full pipeline with mock schemas
console.log('\n=== FULL PIPELINE TEST ===\n');
const mockSchemas = index.tools.map(t => ({ function: { name: t.name, description: t.description } }));
const result = codecSelectTools('check system health and monitor credit usage', mockSchemas, { maxTools: 8 });
console.log('Stats:', JSON.stringify(result.stats));
console.log('Selected:', result.ranked.map(r => r.schema?.function?.name + '(' + r.score + ')').join(', '));
console.log('Fallbacks:', result.fallbacks.join(', '));
