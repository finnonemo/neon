import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { SIDEBAR_HIDDEN_BELOW, expectedLeads, layoutLeads, neonLeads, reportLine } from '../../scripts/probe-page.mjs';

const runner = join(import.meta.dirname, '../../scripts/probe-page.mjs');
const notRun = /^Browser probe: not run; recheck at 375px and 1440px$/m;

const temps = [];
const tempDir = prefix => {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  temps.push(dir);
  return dir;
};
after(() => temps.forEach(dir => rmSync(dir, { recursive: true, force: true })));

// Runs the runner with its own temp dir and an app dir as cwd, so leftovers in either show.
function probe(args, { timeout = 30000 } = {}) {
  const temp = tempDir('neon-probe-test-tmp-');
  const app = tempDir('neon-probe-test-app-');
  writeFileSync(join(app, 'package.json'), '{}');
  const result = spawnSync(process.execPath, [runner, ...args], { cwd: app, env: { ...process.env, TMPDIR: temp, CHROME_PATH: '' }, encoding: 'utf8', timeout });
  return { ...result, temp, app };
}

function fakeChrome(body) {
  const dir = tempDir('neon-fake-chrome-');
  const path = join(dir, 'chrome');
  writeFileSync(path, `#!/bin/sh\necho $$ > "${dir}/pid"\n${body}\n`);
  chmodSync(path, 0o755);
  return { path, pid: () => Number(readFileSync(join(dir, 'pid'), 'utf8')) };
}

const alive = pid => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

test('missing Chrome is reported as not run and does not block delivery', () => {
  const result = probe(['http://127.0.0.1:9/', '--chrome', '/nonexistent/chrome']);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Chrome not found at \/nonexistent\/chrome\. Browser checks stay unverified\./);
  assert.match(result.stdout, notRun);
  assert.deepEqual(readdirSync(result.temp), []);
  assert.deepEqual(readdirSync(result.app), ['package.json']);
});

test('a Chrome that fails to launch is reported with its error, not run, and leaves no profile', { skip: process.platform === 'win32' }, () => {
  const chrome = fakeChrome('echo "sandbox initialization failed" >&2\nexit 1');
  const result = probe(['http://127.0.0.1:9/', '--chrome', chrome.path]);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Chrome exited with code 1 before measuring \(sandbox initialization failed\)\. Browser checks stay unverified\./);
  assert.match(result.stdout, notRun);
  assert.deepEqual(readdirSync(result.temp), []);
  assert.deepEqual(readdirSync(result.app), ['package.json']);
});

test('a Chrome that never answers times out as not run and is killed', { skip: process.platform === 'win32' }, () => {
  const chrome = fakeChrome('exec sleep 30');
  const result = probe(['http://127.0.0.1:9/', '--chrome', chrome.path, '--timeout', '1'], { timeout: 15000 });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /timed out after 1s\. Browser checks stay unverified\./);
  assert.match(result.stdout, notRun);
  assert.equal(alive(chrome.pid()), false);
  assert.deepEqual(readdirSync(result.temp), []);
});

// The measured path needs a Chrome; where none launches (CI without one, a sandbox) these skip with the runner's reason.
const fixture = name => pathToFileURL(join(import.meta.dirname, name)).href;
function probeWithChrome(t, args) {
  const result = probe([...args, '--widths', '375', '--timeout', '30'], { timeout: 60000 });
  const reason = result.stdout.match(/^Not measured: (.*)$/m)?.[1];
  if (reason && !/did not load/.test(reason)) t.skip(reason);
  assert.equal(result.status, 0, `stderr: ${result.stderr}\nstdout: ${result.stdout}`);
  return { ...result, skipped: Boolean(reason && !/did not load/.test(reason)) };
}

test('a page that does not load is reported as not run, with Chrome closed cleanly', t => {
  const result = probeWithChrome(t, ['http://127.0.0.1:9/']);
  if (result.skipped) return;
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Not measured: http:\/\/127\.0\.0\.1:9\/ did not load: net::ERR_[A-Z_]+\./);
  assert.match(result.stdout, /^Browser probe: not run; recheck at 375px$/m);
  assert.deepEqual(readdirSync(result.temp), [], `stderr: ${result.stderr}`);
});

test('the Neon rules name the elements: Plex text, logos by how they matched, and the source brand', t => {
  const result = probeWithChrome(t, [fixture('probe-fixture.html'), '--source-brand', 'Lumora']);
  if (result.skipped) return;
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /viewportWidth 375 /);
  assert.match(result.stdout, /Thai text in IBM Plex Sans Thai: 1 \(p#thai-plex "งานออกแบบ"\); not in it: 1 \(p#thai-fallback/);
  assert.match(result.stdout, /Finnomena logo: img#logo-data "Finnomena" \(by alt, asset shape\); img#logo-base64 \(by asset shape\)/);
  assert.match(result.stdout, /Source brand: Lumora found in meta\[name="description"\] "A Lumora-style event page"; img#brand-alt "Lumora logo" \[alt\]$/m);
  // Body text that names the reference, such as a credit, is not scanned.
  assert.doesNotMatch(result.stdout, /brand-text/);
  // Screenshots go to the OS temp dir; the app is untouched.
  const shot = result.stdout.match(/Screenshot: (.*)$/m)[1];
  assert.ok(realpathSync(shot).startsWith(realpathSync(result.temp)), shot);
  assert.deepEqual(readdirSync(result.app), ['package.json']);
  assert.deepEqual(readdirSync(result.temp).filter(name => name.startsWith('neon-probe-profile-')), []);
});

test('with no Plex face, no logo and the brand absent, each is said, and absence names what was checked', t => {
  const result = probeWithChrome(t, [fixture('probe-fixture-no-plex.html'), '--source-brand', 'Halcyon']);
  if (result.skipped) return;
  assert.match(result.stdout, /Font faces: no IBM Plex Sans Thai face loaded/);
  assert.match(result.stdout, /Latin text in IBM Plex Sans Thai: 0; not in it: 1 \(p#latin "Design Day"\)/);
  assert.match(result.stdout, /Finnomena logo: none found/);
  assert.match(result.stdout, /Source brand: Halcyon absent from title, 1 meta and 1 alt text/);
  assert.match(result.stdout, /^Browser probe: 375px no IBM Plex Sans Thai face loaded, .*no Finnomena logo$/m);
});

test('text on a filled block below 4.5:1 is a lead, through transparent wrappers, and on-token text is not', t => {
  const result = probeWithChrome(t, [fixture('probe-fixture-text-on-fill.html'), '--json']);
  if (result.skipped) return;
  const { measured: [{ result: probed }], reportLine } = JSON.parse(result.stdout);
  const found = Object.fromEntries(probed.lowContrastTextOnFill.map(({ element, fill, fg, bg, contrast }) => [element.match(/#([\w-]+)/)[1], { fill: fill.match(/#([\w-]+)/)[1], fg, bg, contrast }]));
  // Measured against the nearest filled block, not the transparent wrappers or the canvas behind them.
  assert.deepEqual(found, {
    'canvas-text-on-tint': { fill: 'tint-block', fg: 'rgb(255,255,255)', bg: 'rgb(192,197,202)', contrast: 1.74 },
    wrapped: { fill: 'tint-50-block', fg: 'rgb(255,255,255)', bg: 'rgb(128,139,149)', contrast: 3.47 },
    // Inside a dark control that passes; the failing control's own label stays under darkBackgroundControls only.
    'black-in-button': { fill: 'save', fg: 'rgb(0,0,0)', bg: 'rgb(43,43,43)', contrast: 1.48 },
  });
  assert.match(reportLine, /, low contrast text on fill p#canvas-text-on-tint "[^"]*"; p#wrapped "[^"]*" \+1 more,/);
});

test('a pane whose content is wider than it is a lead; a board or table asked to scroll sideways is not', t => {
  const result = probeWithChrome(t, [fixture('probe-fixture-wide-pane.html'), '--json']);
  if (result.skipped) return;
  const { measured: [{ result: probed }], reportLine } = JSON.parse(result.stdout);
  // The shell clips the page, so the document never shows it.
  assert.equal(probed.horizontalOverflow, false);
  assert.deepEqual(probed.widePanes.map(({ element }) => element.match(/#([\w-]+)/)[1]), ['wide']);
  assert.match(reportLine, /pane content wider than its pane section#wide/);
});

test('--serve measures a production build on its own port, falling back to index.html for app routes', t => {
  const dist = tempDir('neon-probe-test-dist-');
  writeFileSync(join(dist, 'index.html'), '<!doctype html><title>Built</title><link rel="stylesheet" href="/assets/app.css"><p id="built">Built page</p>');
  mkdirSync(join(dist, 'assets'));
  writeFileSync(join(dist, 'assets/app.css'), '#built { font-family: Georgia; }');
  const result = probeWithChrome(t, ['--serve', dist, '/events/2026']);
  if (result.skipped) return;
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^375px {2}http:\/\/127\.0\.0\.1:\d+\/events\/2026 {2}viewportWidth 375/m);
  // The stylesheet was served with its type, so the serif face applied.
  assert.match(result.stdout, /serif text p#built "Built page"/);
});

// Each runs from a directory outside the app, as an agent in a parent folder or the Neon root would.
function probeFrom(args) {
  return spawnSync(process.execPath, [runner, ...args, '--chrome', '/nonexistent/chrome'], { cwd: tempDir('neon-probe-test-cwd-'), encoding: 'utf8' });
}

test('--out inside the app that holds the served build is refused, from any directory', () => {
  const parent = tempDir('neon-probe-test-parent-');
  mkdirSync(join(parent, 'app/dist'), { recursive: true });
  writeFileSync(join(parent, 'app/dist/index.html'), '<p>Built</p>');
  writeFileSync(join(parent, 'app/package.json'), '{}');
  const result = probeFrom(['--serve', join(parent, 'app/dist'), '--out', join(parent, 'app/shots')]);
  assert.equal(result.status, 2, result.stdout);
  assert.match(result.stderr, /Refusing --out .*shots: it is inside the app/);
  assert.deepEqual(readdirSync(join(parent, 'app')).sort(), ['dist', 'package.json']);
});

test('--out inside the served build is refused even without a package.json', () => {
  const parent = tempDir('neon-probe-test-parent-');
  mkdirSync(join(parent, 'dist'));
  writeFileSync(join(parent, 'dist/index.html'), '<p>Built</p>');
  const result = probeFrom(['--serve', join(parent, 'dist'), '--out', join(parent, 'dist/shots')]);
  assert.equal(result.status, 2, result.stdout);
  assert.match(result.stderr, /Refusing --out .*shots: it is inside the served build/);
  assert.deepEqual(readdirSync(join(parent, 'dist')), ['index.html']);
  // Beside the build, outside any app, is allowed.
  const beside = probeFrom(['--serve', join(parent, 'dist'), '--out', join(parent, 'shots')]);
  assert.equal(beside.status, 0, beside.stderr);
  assert.match(beside.stdout, /Browser probe: not run/);
});

test('screenshots are never written inside the app', () => {
  const app = tempDir('neon-probe-test-app-');
  const result = spawnSync(process.execPath, [runner, 'http://127.0.0.1:9/', '--out', 'shots', '--chrome', '/nonexistent/chrome'], { cwd: app, encoding: 'utf8' });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Refusing --out shots: it is inside the current directory/);
  assert.deepEqual(readdirSync(app), []);
});

// A dev server's page: an HMR websocket that stays open, a fetch that never answers and a
// price poll that repeats, so the page never goes network-idle.
async function devServer() {
  const html = `<!doctype html><title>Dev</title><p>Dashboard</p><script>
    new WebSocket('ws://' + location.host + '/hmr');
    fetch('/long-poll').catch(() => {});
    setInterval(() => fetch('/price').catch(() => {}), 100);
    if (location.search.includes('hang') && innerWidth > 1000) for (;;) {}
  </script>`;
  const server = createServer((request, response) => {
    if (request.url.startsWith('/long-poll')) return response.writeHead(200, { 'content-type': 'text/plain' }).write('.');
    if (request.url.startsWith('/price')) return response.writeHead(200, { 'content-type': 'text/plain' }).end('1');
    response.writeHead(200, { 'content-type': 'text/html' }).end(html);
  });
  server.on('upgrade', (request, socket) => {
    const accept = createHash('sha1').update(`${request.headers['sec-websocket-key']}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest('base64');
    socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => { server.closeAllConnections(); server.close(); } };
}

// Async, because the dev server above answers in this process.
const runProbe = args => new Promise(done => {
  const temp = tempDir('neon-probe-test-tmp-');
  const app = tempDir('neon-probe-test-app-');
  writeFileSync(join(app, 'package.json'), '{}');
  const child = spawn(process.execPath, [runner, ...args], { cwd: app, env: { ...process.env, TMPDIR: temp, CHROME_PATH: '' } });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', chunk => { stdout += chunk; });
  child.stderr.on('data', chunk => { stderr += chunk; });
  child.on('close', status => done({ status, stdout, stderr, temp }));
});

test('a page that keeps a websocket and polls open still settles at every width', async t => {
  const server = await devServer();
  t.after(server.close);
  const started = Date.now();
  const result = await runProbe([server.url, '--widths', '375,1440', '--timeout', '30', '--json']);
  const reason = result.stdout.match(/"notRun": "(.*)"/)?.[1];
  if (reason && !/timed out/.test(reason)) return t.skip(reason);
  assert.equal(result.status, 0, result.stderr);
  const { measured, notRun, timedOut } = JSON.parse(result.stdout);
  assert.deepEqual(measured.map(entry => entry.width), [375, 1440]);
  assert.equal(notRun, null);
  assert.deepEqual(timedOut, []);
  assert.ok(Date.now() - started < 25000, `took ${Date.now() - started}ms`);
});

test('a width that times out is named, the widths that finished are still written, and the rest still run', async t => {
  const server = await devServer();
  t.after(server.close);
  const out = join(tempDir('neon-probe-test-out-'), 'shots');
  const result = await runProbe([`${server.url}?hang`, '--widths', '375,1440,320', '--timeout', '6', '--out', out]);
  const reason = result.stdout.match(/^Not measured: (.*)$/m)?.[1];
  if (reason && !/timed out/.test(reason)) return t.skip(reason);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^Not measured \(only 375px, 320px finished\): 1440px timed out after 6s\. Browser checks stay unverified\.$/m);
  assert.match(result.stdout, /^Browser probe: 375px .*; 1440px not run \(timed out\); 320px /m);
  const written = JSON.parse(readFileSync(join(out, 'probe.json'), 'utf8'));
  assert.deepEqual(written.measured.map(entry => entry.width), [375, 320]);
  assert.deepEqual(written.timedOut, [1440]);
  assert.equal(written.notRun, '1440px timed out after 6s');
  assert.deepEqual(readdirSync(out).sort(), ['320.png', '375.png', 'probe.json']);
});

test('the Sidebar rule in probe-page.mjs is the layout breakpoint: hidden at the sm tier only', () => {
  const config = readFileSync(join(import.meta.dirname, '../../registry/theme/breakpoints.config.ts'), 'utf8');
  const tiers = [...config.matchAll(/name: "(\w+)", minWidth: (\d+), maxWidth: (\d+), sidebarWidth: (\d+)/g)].map(([, name, min, max, sidebar]) => ({ name, min: Number(min), max: Number(max), sidebar: Number(sidebar) }));
  const hidden = tiers.filter(tier => tier.sidebar === 0);
  assert.deepEqual(hidden.map(tier => tier.name), ['sm']);
  assert.equal(hidden[0].max + 1, SIDEBAR_HIDDEN_BELOW);
});

// The probe result fields the leads read.
const bare = (overrides = {}) => ({
  viewportWidth: 375, documentScrollWidth: 375, horizontalOverflow: false,
  overflowingElements: [], scrolledOnLoad: { page: 0, elements: [] }, sidewaysScrollers: [], widePanes: [],
  darkBackgroundControls: [], lowContrastTextOnFill: [], sameAsParentFill: [], underlinedNavLinks: [], dialogs: [], serifSamples: [],
  plexThai: { loadedFaces: ['400 normal Thai+Latin'], failedFaces: 0, thai: { notInPlex: [] }, latin: { notInPlex: [] } },
  finnomenaLogo: { visible: [], hidden: [] }, sourceBrand: null,
  layout: { functional: true, sidebarVisible: false },
  ...overrides,
});
const tableScroll = { element: 'div#orders-scroll', scrollWidth: 900, clientWidth: 375, tableScrollBox: true };
const tableCell = { element: 'td#cell "Wide table cell"', left: 0, right: 900, inTableScrollBox: true };
const notLogo = line => !line.startsWith('no Finnomena');

test('no Finnomena logo is expected, not a lead, where a functional layout hides the Sidebar', () => {
  const hidden = bare();
  assert.deepEqual(neonLeads(hidden), []);
  assert.deepEqual(expectedLeads(hidden), ['no Finnomena logo: the layout hides the Sidebar below 500px']);
  assert.match(reportLine([375], [{ width: 375, result: hidden }]), /^Browser probe: 375px clean$/);
  // At 500 the Sidebar is back, so a missing logo is a lead again.
  const wider = bare({ viewportWidth: 500 });
  assert.deepEqual(neonLeads(wider), ['no Finnomena logo']);
  assert.deepEqual(expectedLeads(wider), []);
  assert.deepEqual(neonLeads(bare({ viewportWidth: 1440 })), ['no Finnomena logo']);
  // Outside a functional layout, or with a Sidebar showing and no logo in it: a lead.
  assert.deepEqual(neonLeads(bare({ layout: { functional: false, sidebarVisible: false } })), ['no Finnomena logo']);
  assert.deepEqual(neonLeads(bare({ layout: { functional: true, sidebarVisible: true } })), ['no Finnomena logo']);
  // A result from before the probe reported the layout keeps the lead.
  const { layout, ...older } = bare();
  assert.deepEqual(neonLeads(older), ['no Finnomena logo']);
});

test("a table's own sideways scroll is expected while the page does not overflow, and a page that overflows keeps the leads", () => {
  const contained = bare({ sidewaysScrollers: [tableScroll], overflowingElements: [tableCell] });
  assert.deepEqual(layoutLeads(contained), []);
  assert.deepEqual(expectedLeads(contained).filter(notLogo), [
    'overflowing inside a table scroll box td#cell "Wide table cell"',
    'table scroll boxes scrolling sideways div#orders-scroll',
  ]);
  const overflowing = bare({ horizontalOverflow: true, documentScrollWidth: 900, sidewaysScrollers: [tableScroll], overflowingElements: [tableCell] });
  assert.deepEqual(layoutLeads(overflowing), ['page overflow to 900px', 'overflowing td#cell "Wide table cell"', 'sideways scrollers div#orders-scroll']);
  assert.deepEqual(expectedLeads(overflowing).filter(notLogo), []);
  // A scroller that is not a table's box stays a lead.
  const board = { element: 'section#board', scrollWidth: 900, clientWidth: 375, tableScrollBox: false };
  assert.deepEqual(layoutLeads(bare({ sidewaysScrollers: [tableScroll, board] })), ['sideways scrollers section#board']);
});

test('on a rendered functional layout at 375, the logo and a table scroll box are expected; with the page overflowing they are leads', t => {
  const fixtureUrl = fixture('probe-fixture-table-scroll.html');
  const contained = probeWithChrome(t, [fixtureUrl, '--json']);
  if (contained.skipped) return;
  const { measured: [{ result, expected }], reportLine: containedLine } = JSON.parse(contained.stdout);
  assert.equal(result.layout.functional, true);
  assert.equal(result.horizontalOverflow, false);
  assert.equal(result.sidewaysScrollers[0].tableScrollBox, true);
  assert.ok(result.overflowingElements.length && result.overflowingElements.every(entry => entry.inTableScrollBox));
  assert.doesNotMatch(containedLine, /overflow|sideways|Finnomena logo/);
  assert.equal(expected.length, 3, expected.join(' | '));
  const human = probeWithChrome(t, [fixtureUrl]);
  assert.match(human.stdout, /^ {2}Finnomena logo: none found \(expected: the layout hides the Sidebar below 500px\)$/m);
  assert.match(human.stdout, /^ {2}Expected, not leads: .*table scroll boxes scrolling sideways div#orders-scroll/m);
  assert.doesNotMatch(human.stdout.match(/^ {2}Other leads: .*$/m)[0], /overflow|sideways/);

  const real = probeWithChrome(t, [`${fixtureUrl}?overflow`, '--json']);
  const { reportLine: realLine } = JSON.parse(real.stdout);
  assert.match(realLine, /page overflow to 900px, overflowing table#orders.*sideways scrollers div#orders-scroll/);
});
