const https = require('https');
const fs = require('fs');

const toolDef = JSON.parse(fs.readFileSync(__dirname + '/update-tool.json', 'utf8'));
const body = JSON.stringify(toolDef);

const req = https.request({
  hostname: 'localhost', port: 3333,
  path: '/api/tools/' + toolDef.id,
  method: 'PUT',
  headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
}, res => {
  let d = '';
  res.on('data', c => d += c);
  res.on('end', () => {
    console.log('Status:', res.status);
    console.log('Response:', d.substring(0, 300));
    try { fs.unlinkSync(__dirname + '/do-update.cjs'); } catch {}
    try { fs.unlinkSync(__dirname + '/update-tool.json'); } catch {}
  });
});

req.on('error', e => console.log('Error:', e.message));
req.write(body);
req.end();
