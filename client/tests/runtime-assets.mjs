// Run against a running QueueNova server. Read-only requests; no database mutation.
import assert from 'node:assert/strict';
const origin = new URL(process.argv[2] || 'http://localhost:5000');
if (!['http:', 'https:'].includes(origin.protocol)) throw Error('Use a local HTTP(S) server URL');
async function read(path, contentType) {
  const response = await fetch(new URL(path, origin), {signal:AbortSignal.timeout(10000)});
  assert.ok(response.ok, `${path}: HTTP ${response.status}`);
  assert.match(response.headers.get('content-type') || '', contentType, `${path}: unexpected content type`);
  const body = await response.text();
  assert.ok(body.trim(), `${path}: empty response`);
  console.log(`PASS ${path}`);
  return body;
}
try {
  const html = await read('/', /text\/html/i);
  const entry = html.match(/src=["'](\/react-assets\/[^"']+\.js)["']/);
  assert.ok(entry, 'Production React entry not found in server response. Rebuild first.');
  await read(entry[1], /(?:java|ecma)script/i);
  for (const file of ['/css/tailwind.css','/css/main.css']) { assert.ok(html.includes(file), `${file} missing from HTML`); await read(file,/text\/css/i); }
  for (const file of ['/vendor/chart.js','/vendor/scanner.js','/socket.io/socket.io.js']) { assert.ok(html.includes(file), `${file} missing from HTML`); await read(file,/(?:java|ecma)script/i); }
  await read('/assets/logo.svg', /image\/svg\+xml/i);
  const health = JSON.parse(await read('/api/health', /application\/json/i));
  assert.equal(health.status,'ok');
  assert.equal(health.aiConfigured,true,'AI configuration missing on server');
  console.log('PASS AI configuration present (no Gemini API request made)');
  console.log('Runtime asset checks passed. Browser interaction and authenticated workflows still require manual tests.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
