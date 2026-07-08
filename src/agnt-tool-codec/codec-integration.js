/**
 * AGNT Codec Integration v1.1.0 — CJS build
 * 
 * Drop-in module for toolSelector.js pipeline.
 * Synchronous — safe to call via createRequire() from ESM.
 */

const fs = require('fs');
const path = require('path');

const CAPABILITY_PATH = path.join(__dirname, 'capability-index.json');
const LOG_PATH = path.join(__dirname, 'selection-log.json');

// MINIMAL stopwords — only true filler words, NEVER domain-critical terms
const STOPWORDS = new Set([
  'the','a','an','is','are','was','were','be','been','have','has','had','do','does','did',
  'will','would','could','should','may','might','shall','can','need','to','of','in','for','on',
  'with','at','by','from','as','into','through','during','before','after','above','below',
  'between','out','off','over','under','again','further','then','once','here','there','when',
  'where','why','how','all','each','every','both','few','more','most','other','some','such',
  'no','nor','not','only','own','same','so','than','too','very','just','because','but','and',
  'or','if','while','about','up','that','this','these','those','what','which','who','whom','its',
  'our','also','want','like','make','know','time','come','back','much','show','tell','give','run'
]);

const INTENT_PATTERNS = {
  monitor: ['check','status','health','monitor','watch','track','observe','survey','inspect','diagnose','alert','coherence','drift','anomaly'],
  create: ['create','build','make','generate','write','compose','design','forge','craft','spawn','implement','develop'],
  search: ['find','search','look','locate','discover','query','fetch','retrieve','get','list','browse','explore'],
  analyze: ['analyze','evaluate','assess','review','study','examine','investigate','benchmark','compare','profile','measure'],
  fix: ['fix','repair','resolve','debug','patch','correct','heal','restore','remediate','troubleshoot'],
  deploy: ['deploy','release','publish','push','ship','launch','install','install','activate','submit'],
  configure: ['configure','setup','set','update','change','modify','adjust','tune','optimize','enable','disable']
};

const DOMAINS = {
  system: ['scm','health','monitor','scheduler','workflow','execution','coherence','ecosystem','state','status'],
  finance: ['credit','burn','wallet','balance','transaction','cost','bitcoin','price','fee','bank','trading'],
  development: ['code','git','github','build','test','deploy','ci','neural','model','train','api'],
  data: ['analyze','query','search','index','corpus','dataset','benchmark','spreadmark','database'],
  communication: ['discord','slack','email','telegram','message','send','notify','alert','report'],
  science: ['phi','golden','ratio','fibonacci','pce','chemistry','synthesis','reaction','molecular']
};

function tokenize(msg) {
  return (msg || '').toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1 && !STOPWORDS.has(w));
}

function encodeIntent(msg) {
  const tokens = tokenize(msg);
  const keyword = tokens.filter(t => t.length > 2);
  let bestIntent = 'general';
  let bestScore = 0;
  for (const [intent, patterns] of Object.entries(INTENT_PATTERNS)) {
    const overlap = tokens.filter(t => patterns.includes(t)).length;
    const score = overlap / Math.max(tokens.length, 1);
    if (score > bestScore) { bestScore = score; bestIntent = intent; }
  }
  let bestDomain = 'general';
  let bestDomainScore = 0;
  for (const [domain, patterns] of Object.entries(DOMAINS)) {
    const overlap = tokens.filter(t => patterns.includes(t)).length;
    const score = overlap / Math.max(tokens.length, 1);
    if (score > bestDomainScore) { bestDomainScore = score; bestDomain = domain; }
  }
  return { primaryIntent: bestIntent, primaryDomain: bestDomain, keywords: keyword };
}

function scoreTools(intent, toolList) {
  const scoring = [];
  for (const tool of toolList) {
    let score = 0;
    const tName = (tool.name || tool.title || '').toLowerCase();
    const tDesc = (tool.description || '').toLowerCase();
    const tKeywords = (tool.keywords || []).map(k => k.toLowerCase());
    const tDomain = (tool.domain || 'general').toLowerCase();
    const tIntents = (tool.intents || []).map(i => i.toLowerCase());
    
    // Keyword overlap (0.5)
    const allText = [...tKeywords, ...tName.split(/[-_\s]+/), ...tDesc.split(/\s+/)];
    const kwOverlap = intent.keywords.filter(k => allText.some(t => t.includes(k) || k.includes(t))).length;
    score += (kwOverlap / Math.max(intent.keywords.length, 1)) * 0.5;
    
    // Domain match (0.15)
    if (tDomain === intent.primaryDomain) score += 0.15;
    
    // Intent match (0.2)
    if (tIntents.includes(intent.primaryIntent)) score += 0.2;
    
    // Description similarity (0.3)
    const descWords = tDesc.split(/\s+/);
    const descOverlap = intent.keywords.filter(k => descWords.some(w => w.includes(k))).length;
    score += (descOverlap / Math.max(intent.keywords.length, 1)) * 0.3;
    
    // Title match (0.1)
    const titleWords = tName.split(/[-_\s]+/);
    const titleOverlap = intent.keywords.filter(k => titleWords.some(w => w.includes(k) || k.includes(w))).length;
    score += (titleOverlap / Math.max(intent.keywords.length, 1)) * 0.1;
    
    scoring.push({ tool: tName, score: Math.min(score, 1), domain: tDomain, intents: tIntents });
  }
  return scoring.sort((a, b) => b.score - a.score);
}

function getIndex() {
  try { return JSON.parse(fs.readFileSync(CAPABILITY_PATH, 'utf8')); }
  catch { return { tools: [] }; }
}

function codecSelectTools(userMessage, allSchemas, options = {}) {
  const { maxTools = 8, minTools = 2, threshold = 0.05 } = options;
  const index = getIndex();
  
  // Score all tools
  const scored = scoreTools(encodeIntent(userMessage), index.tools || []);
  
  // Apply threshold and cap
  let ranked = scored.filter(s => s.score >= threshold).slice(0, maxTools);
  
  // Ensure minimum
  if (ranked.length < minTools) ranked = scored.slice(0, minTools);
  
  // Add fallbacks
  const fallbacks = ['execute-javascript-code', 'web-search', 'file-operations'];
  const rankedNames = ranked.map(r => r.tool);
  const extra = scored.filter(s => !rankedNames.includes(s.tool) && fallbacks.includes(s.tool));
  
  // Map back to schemas
  const result = {
    ranked: ranked.map(r => ({
      schema: allSchemas.find(s => (s.function?.name || '').toLowerCase() === r.tool.toLowerCase()) || { function: { name: r.tool } },
      score: r.score
    })),
    fallbacks: [...new Set([...fallbacks.filter(f => !rankedNames.includes(f)), ...extra.map(e => e.tool)])],
    stats: {
      totalScored: scored.length,
      totalSelected: ranked.length,
      tokenEstimate: ranked.length * 1200,
      savings_percent: Math.round((1 - (ranked.length * 1200) / (scored.length * 1200)) * 100)
    }
  };
  
  // Log selection
  try {
    const log = JSON.parse(fs.readFileSync(LOG_PATH, 'utf8') || '[]');
    log.push({
      ts: new Date().toISOString(),
      message: userMessage,
      selected: ranked.slice(0, 5).map(r => ({ tool: r.tool, score: r.score })),
      tokenEstimate: result.stats.tokenEstimate
    });
    fs.writeFileSync(LOG_PATH, JSON.stringify(log.slice(-100), null, 2));
  } catch {}
  
  return result;
}

module.exports = { encodeIntent, scoreTools, getIndex, codecSelectTools };
