const http = require('http');
const fs = require('fs');

// Read the tool def from JSON file
const toolDef = JSON.parse(fs.readFileSync(__dirname + '/update-tool.json', 'utf8'));

// The API expects the tool_definition as a JSON string inside the body
// Based on the PCE tool structure, parameters should be a stringified JSON
const apiBody = JSON.stringify({
  tool_definition: JSON.stringify(toolDef),
  tool_id: toolDef.id
});

const req = http.request({
  hostname: 'localhost', port: 3333,
  path: '/api/tools/' + toolDef.id + '/update',
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(apiBody) }
}, res => {
  let d = '';
  res.on('data', c => d += c);
  res.on('end', () => {
    console.log('Status:', res.status);
    console.log('Response:', d.substring(0, 500));
    try { fs.unlinkSync(__filename); } catch {}
  });
});

req.on('error', e => console.log('Error:', e.message));
req.write(apiBody);
req.end();
