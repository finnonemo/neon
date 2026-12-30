import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { packagePlugin } from '../../scripts/package-plugin.mjs';
import { candidates, options, render } from '../../scripts/lib/finno/artwork.mjs';
import { handle } from '../../scripts/lib/finno/mcp.mjs';
import { TOOLS, VERSION } from '../../scripts/lib/finno/tools.mjs';
import { NPM_PACKAGE, desktopConfigPath, detect, planFor, selfTest, serverCommand, setup } from '../../scripts/lib/finno/setup.mjs';
import { zipDirectory } from '../../scripts/lib/finno/zip.mjs';

const root = join(import.meta.dirname, '../..');
const scratch = () => mkdtemp(join(tmpdir(), 'finno-test-'));
const PNG = [0x89, 0x50, 0x4e, 0x47];
const AD = { format: 'story-9-16', layout: 'headline', headline: 'ลงทุน [ทุกเดือน] with Finnomena' };

test('options lists only what this release draws, and every id it lists is accepted', async () => {
  const listed = await options();
  assert.deepEqual(listed.layouts.map(layout => layout.id), ['pattern', 'headline', 'cover', 'closing']);
  assert.ok(!listed.formats.some(format => format.id === 'custom'));
  assert.equal(listed.colourways.length, 39);
  assert.deepEqual(listed.layouts.find(layout => layout.id === 'cover').text, ['headline', 'secondary', 'label']);
  const out = await scratch();
  for (const format of listed.formats) {
    const drawn = await render({ format: format.id, seed: 'every-format', pngScale: 0.1, out });
    assert.equal(drawn.width, format.width);
  }
});

test('a Candidate set is the same twelve every time, and render draws the one picked', async () => {
  const out = await scratch();
  const first = await candidates({ ...AD, set: 'regression-1', out });
  const again = await candidates({ ...AD, set: 'regression-1', out });
  assert.equal(first.count, 12);
  assert.deepEqual([...first.png.subarray(0, 4)], PNG);
  assert.ok(first.png.equals(again.png), 'the same set and settings must draw the same sheet');
  const other = await candidates({ ...AD, out });
  assert.notEqual(other.set, first.set);

  const picked = await render({ ...AD, set: 'regression-1', pick: 7, out });
  const repeat = await render({ ...AD, set: 'regression-1', pick: 7, out, name: 'repeat' });
  const svg = await readFile(picked.files.svg, 'utf8');
  assert.equal(svg, await readFile(repeat.files.svg, 'utf8'));
  assert.match(svg, /^<svg[^>]* viewBox="0 0 1080 1920"/);
  assert.ok(!svg.includes('<text'), 'text is drawn as outlines, so the SVG needs no font where it is opened');
  assert.deepEqual([...(await readFile(picked.files.png)).subarray(0, 4)], PNG);
  assert.equal(JSON.parse(await readFile(picked.files.document, 'utf8')).app, 'fnm-pattern-builder');
  assert.match(picked.openInBlock, /^https:\/\/block-ten-chi\.vercel\.app\/#p=/);
  assert.notEqual(svg, await readFile((await render({ ...AD, set: 'regression-1', pick: 8, out })).files.svg, 'utf8'));

  // Words and Colourway change the Page, not the Pattern the Candidate holds.
  const recoloured = await render({ ...AD, headline: 'Other words', colourway: 'grey__navy-100', set: 'regression-1', pick: 7, out });
  assert.equal(recoloured.seed, picked.seed);
});

test('render reports the Pattern rules it kept and the Reference Pattern nearest the result', async () => {
  const out = await scratch();
  const drawn = await render({ format: 'screen-16-9', seed: 'reference-1', pngScale: 0.1, out });
  assert.deepEqual(drawn.patternRules, { ok: true, violations: [] });
  assert.ok(drawn.reference.iou > 0 && drawn.reference.iou <= 1);
  assert.ok(['rising', 'hanging', 'mountain'].includes(drawn.reference.family));
});

test('a Density from options draws the Pattern on that Grid: a square avatar on coarse 4x4', async () => {
  const listed = await options();
  assert.deepEqual(listed.formats.find(format => format.id === 'square').densities.map(density => density.grid), ['4x4', '8x8', '16x16', '32x32']);
  assert.ok(!listed.formats.find(format => format.id === 'portrait-4-5').densities.some(density => density.id === 'coarse'));
  const out = await scratch();
  const avatar = await render({ width: 96, height: 96, density: 'coarse', seed: 'person-1', out });
  assert.deepEqual(avatar.patternRules, { ok: true, violations: [] });
  const cells = [...(await readFile(avatar.files.svg, 'utf8')).matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/g)].flat().filter((_, i) => i % 5);
  assert.ok(cells.length > 0 && cells.every(value => Number(value) % 24 === 0), 'every Block edge sits on the 24px cells of a 4x4 Grid');
  await assert.rejects(render({ format: 'portrait-4-5', density: 'coarse', out }), /not supported/);
});

test('a request outside the guideline or this release is refused in words, and nothing is written', async () => {
  const out = join(await scratch(), 'never');
  const refusals = [
    [{ colourway: 'pink' }, /Unknown colourway/],
    [{ layout: 'content' }, /not drawn yet/],
    [{ headline: 'Hello' }, /"pattern" has no text/],
    [{ layout: 'headline', label: 'REPORT' }, /no place for label/],
    [{ pick: 3 }, /give the set/],
    [{ set: 'x' }, /needs a pick/],
    [{ set: 'x', pick: 13 }, /from 1 to 12/],
    [{ format: 'square', width: 500, height: 500 }, /not both/],
    [{ width: 10, height: 10 }, /between 64 and 8000/],
    [{ pngScale: 9 }, /pngScale/],
  ];
  for (const [settings, message] of refusals) await assert.rejects(render({ ...settings, out }), message);
  assert.equal(existsSync(out), false);
});

test('the tool server lists the three tools and answers a refusal as a tool error the agent can read', async () => {
  const out = await scratch();
  const call = (id, method, params) => handle({ jsonrpc: '2.0', id, method, params });
  const started = await call(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } });
  assert.equal(started.result.protocolVersion, '2025-06-18');
  assert.equal(started.result.serverInfo.version, VERSION);
  assert.equal(await handle({ jsonrpc: '2.0', method: 'notifications/initialized' }), undefined);
  const listed = (await call(2, 'tools/list')).result.tools;
  assert.deepEqual(listed.map(tool => tool.name), ['options', 'candidates', 'render']);
  for (const tool of listed) assert.equal(tool.inputSchema.type, 'object');

  const sheet = (await call(3, 'tools/call', { name: 'candidates', arguments: { format: 'link-1-91', out } })).result;
  assert.deepEqual(sheet.content.map(part => part.type), ['text', 'image']);
  assert.deepEqual([...Buffer.from(sheet.content[1].data, 'base64').subarray(0, 4)], PNG);
  const { set } = JSON.parse(sheet.content[0].text);
  const drawn = (await call(4, 'tools/call', { name: 'render', arguments: { format: 'link-1-91', set, pick: 2, out } })).result;
  assert.ok(existsSync(JSON.parse(drawn.content[0].text).files.svg));

  const refused = (await call(5, 'tools/call', { name: 'render', arguments: { colourway: 'pink' } })).result;
  assert.equal(refused.isError, true);
  assert.match(refused.content[0].text, /Unknown colourway/);
  assert.equal((await call(6, 'tools/call', { name: 'render', arguments: { colour: 'red' } })).result.isError, true);
  assert.equal((await call(7, 'tools/call', { name: 'render', arguments: { pick: '3' } })).result.isError, true);
  assert.equal((await call(8, 'nope')).error.code, -32601);
});

test('the packaged plugin draws on its own: no dependencies, no Trek, text in IBM Plex Sans Thai with a warning', async () => {
  const destination = await scratch();
  await packagePlugin({ destination });
  assert.equal(existsSync(join(destination, 'node_modules')), false);
  assert.deepEqual((await readdir(join(destination, 'block/fonts'))).filter(name => name.includes('Trek')), []);
  const out = await scratch();
  const run = spawnSync(process.execPath, [join(destination, 'scripts/finno.mjs'), 'render', '--layout', 'cover', '--headline', 'Annual [Outlook]', '--label', 'REPORT', '--seed', 'packaged', '--out', out, '--json'],
    { encoding: 'utf8', cwd: destination, env: { ...process.env, FINNO_FONTS_DIR: '' } });
  assert.equal(run.status, 0, run.stderr);
  const drawn = JSON.parse(run.stdout);
  assert.equal(drawn.typeface, 'IBM Plex Sans Thai');
  assert.deepEqual(drawn.warnings.map(warning => warning.code), ['finno.plexTypeface']);
  assert.ok(existsSync(drawn.files.svg));
  // The plugin manifest starts this same file as the tool server.
  const manifest = JSON.parse(await readFile(join(destination, '.claude-plugin/plugin.json'), 'utf8'));
  assert.deepEqual(manifest.mcpServers.finno.args, ['${CLAUDE_PLUGIN_ROOT}/scripts/finno.mjs', 'mcp']);
  const answered = await selfTest({ args: [join(destination, 'scripts/finno.mjs'), 'mcp'] });
  assert.deepEqual(answered.tools, TOOLS.map(tool => tool.name));
});

test('the PNG follows quadratic curves, so text in IBM Plex Sans Thai keeps its round letters', async () => {
  // Plex outlines are quadratic, Trek's cubic: an engine that flattens only cubics draws "2027" as "Z Z7".
  const { rasterizeSvg } = await import('../../block/block-engine.mjs');
  const drawn = rasterizeSvg('<svg viewBox="0 0 8 8" width="8" height="8"><path d="M0 8Q0 0 8 0L8 8Z" fill="#ffffff"/></svg>');
  const alpha = (x, y) => drawn.data[(y * drawn.width + x) * 4 + 3];
  assert.deepEqual([alpha(3, 3), alpha(6, 6), alpha(0, 0)], [255, 255, 0]);
});

test('the command line refuses an unknown setting and exits 1 without a stack trace', () => {
  const run = spawnSync(process.execPath, [join(root, 'scripts/finno.mjs'), 'render', '--colour', 'red'], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /takes no --colour/);
  assert.doesNotMatch(run.stderr, /\n\s+at /);
});

test('the npm package is the plugin: one version, the command, and never the Trek font files', async () => {
  const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.name, NPM_PACKAGE);
  assert.deepEqual(Object.keys(pkg.bin), ['finno'], 'one command, so npx runs it whatever the package is called');
  assert.equal(pkg.version, VERSION);
  assert.equal(pkg.version, JSON.parse(await readFile(join(root, '.codex-plugin/plugin.json'), 'utf8')).version);
  assert.ok(existsSync(join(root, pkg.bin.finno)));
  assert.equal(pkg.dependencies, undefined, 'the plugin installs from the repository with no install step');
  assert.ok(pkg.files.includes('!block/fonts/FinnomenaTrek-*'));
  for (const entry of ['.claude-plugin', 'skills', 'theme', 'registry', 'core', 'block', 'scripts']) assert.ok(pkg.files.includes(entry), entry);
});

// The agents' own commands, answered as a computer with all three agents and nothing of Neon would.
function fakeAgents(state = { marketplace: false, plugin: false, server: false }) {
  const calls = [];
  const run = (command, args) => {
    calls.push([command, ...args].join(' '));
    const line = args.join(' ');
    if (command === 'ps') return { ok: true, output: `COMM\nclaude\nClaude Helper\n${state.desktopOpen ? 'Claude\n' : ''}` };
    if (line === '--version') return { ok: true, output: '1.0.0' };
    const version = state.version === undefined ? VERSION : state.version;
    if (command === 'codex' && line === 'plugin marketplace list --json' && state.otherBroken) return { ok: false, output: 'Error: failed to load marketplace(s):\n- `other` at /home/u/.codex/other: marketplace root does not contain a supported manifest' };
    if (command === 'codex' && line === 'plugin marketplace list --json') return { ok: true, output: JSON.stringify({ marketplaces: state.marketplace ? [{ name: 'finnomena-plugins', marketplaceSource: { sourceType: state.folder ? 'local' : 'git' } }] : [] }) };
    if (line === 'plugin list --json --marketplace finnomena-plugins') return { ok: true, output: JSON.stringify({ installed: state.plugin ? [{ pluginId: 'neon@finnomena-plugins', version }] : [] }) };
    if (line === 'plugin list --json --available --marketplace finnomena-plugins') {
      const entry = { pluginId: 'neon@finnomena-plugins', marketplaceName: 'finnomena-plugins', version, marketplaceSource: { sourceType: state.folder ? 'local' : 'git' } };
      return { ok: true, output: JSON.stringify({ installed: state.plugin ? [entry] : [], available: state.marketplace && !state.plugin ? [entry] : [] }) };
    }
    if (line === 'plugin marketplace list --json') return { ok: true, output: JSON.stringify(state.marketplace ? [{ name: 'finnomena-plugins', ...(state.folder ? { source: 'directory', path: state.folder } : { source: 'github', repo: 'finnonemo/neon' }) }] : []) };
    if (line === 'plugin list --json') return { ok: true, output: JSON.stringify(state.plugin ? [{ id: 'neon@finnomena-plugins', version }] : []) };
    if (line === 'mcp list') return { ok: true, output: `Name Command\n${state.server ? 'finno npx\n' : ''}` };
    if (/marketplace add/.test(line)) state.marketplace = true;
    if (/plugin (install|add) neon@/.test(line)) state.plugin = true;
    if (/^mcp add finno/.test(line)) state.server = true;
    if (/^mcp remove finno/.test(line)) state.server = false;
    return { ok: true, output: '' };
  };
  return { run, calls, state };
}

test('setup shows its plan and changes nothing until told to', async () => {
  const home = await scratch();
  await mkdir(join(home, 'Library/Application Support/Claude'), { recursive: true });
  const { run, calls } = fakeAgents();
  const lines = [];
  const code = await setup([], { run, home, platform: 'darwin', log: line => lines.push(line), interactive: false });
  const shown = lines.join('\n');
  assert.equal(code, 0);
  assert.match(shown, /claude plugin marketplace add finnonemo\/neon/);
  assert.match(shown, /claude plugin install neon@finnomena-plugins/);
  assert.match(shown, /codex plugin add neon@finnomena-plugins/);
  assert.match(shown, /codex mcp add finno/);
  assert.match(shown, /claude_desktop_config\.json/);
  assert.match(shown, /Nothing has been changed/);
  assert.ok(calls.every(call => /--version| list|^ps /.test(call)), `setup ran a changing command before approval: ${calls.join('; ')}`);
  assert.equal(existsSync(desktopConfigPath({ home, platform: 'darwin' })), false);
});

test('setup --yes installs through each agent\'s own commands, keeps a backup of the Desktop file and verifies', async () => {
  const home = await scratch();
  const config = desktopConfigPath({ home, platform: 'darwin' });
  await mkdir(join(config, '..'), { recursive: true });
  const before = `${JSON.stringify({ theme: 'dark', mcpServers: { other: { command: 'x' } } })}\n`;
  await writeFile(config, before);
  const { run, calls } = fakeAgents();
  const lines = [];
  const code = await setup(['--yes'], { run, home, platform: 'darwin', log: line => lines.push(line), interactive: false, test: async () => ({ tools: ['options', 'candidates', 'render'], formats: 7, colourways: 39 }) });
  assert.equal(code, 0, lines.join('\n'));
  assert.ok(calls.includes('claude plugin marketplace add finnonemo/neon'));
  assert.ok(calls.includes('claude plugin install neon@finnomena-plugins'));
  assert.ok(calls.some(call => call.startsWith('codex mcp add finno')));
  const after = JSON.parse(await readFile(config, 'utf8'));
  assert.equal(after.theme, 'dark');
  assert.deepEqual(after.mcpServers.other, { command: 'x' });
  assert.equal(after.mcpServers.finno.args.at(-1), 'mcp');
  const backups = (await readdir(join(config, '..'))).filter(name => name.includes('.finno-backup-'));
  assert.equal(backups.length, 1);
  assert.equal(await readFile(join(config, '..', backups[0]), 'utf8'), before);
});

test('setup leaves the Desktop file alone while Claude Desktop is open, and says how to register once it is quit', async () => {
  const home = await scratch();
  const config = desktopConfigPath({ home, platform: 'darwin' });
  await mkdir(join(config, '..'), { recursive: true });
  const before = `${JSON.stringify({ preferences: { theme: 'dark' } })}\n`;
  await writeFile(config, before);
  const { run, calls } = fakeAgents({ marketplace: false, plugin: false, server: false, desktopOpen: true });
  const selfTest = async () => ({ tools: ['options', 'candidates', 'render'], formats: 7, colourways: 39 });

  const plan = [];
  await setup([], { run, home, platform: 'darwin', log: line => plan.push(line), interactive: false });
  assert.match(plan.join('\n'), /Claude Desktop is open, so setup will leave this file as it is/);
  assert.match(plan.join('\n'), /setup --agent claude-desktop --yes/);

  const lines = [];
  const code = await setup(['--yes'], { run, home, platform: 'darwin', log: line => lines.push(line), interactive: false, test: selfTest });
  const shown = lines.join('\n');
  assert.equal(code, 0, shown);
  assert.equal(await readFile(config, 'utf8'), before, 'the open app would write over the entry, so the file stays as it was');
  assert.deepEqual((await readdir(join(config, '..'))).filter(name => name.includes('.finno-backup-')), []);
  assert.match(shown, /Claude Desktop is open, so its finno tools are not registered\. Quit it, then run:\n {2}.*setup --agent claude-desktop --yes/);
  assert.doesNotMatch(shown, /✔ Claude Desktop/);
  assert.match(shown, /Done, except Claude Desktop/);
  assert.ok(calls.some(call => call.startsWith('codex mcp add finno')), 'the other agents are still set up');

  const alone = [];
  assert.equal(await setup(['--yes', '--agent', 'claude-desktop'], { run, home, platform: 'darwin', log: line => alone.push(line), interactive: false, test: selfTest }), 0);
  assert.match(alone.join('\n'), /Nothing has been changed\./);
});

test('setup leaves a Desktop file it cannot read as it is, says so, and exits 1', async () => {
  const home = await scratch();
  const config = desktopConfigPath({ home, platform: 'darwin' });
  await mkdir(join(config, '..'), { recursive: true });
  await writeFile(config, '{ not json');
  const lines = [];
  const code = await setup(['--yes', '--agent', 'claude-desktop'], { run: () => ({ ok: false, output: '' }), home, platform: 'darwin', log: line => lines.push(line), interactive: false, test: async () => ({ tools: [], formats: 0, colourways: 0 }) });
  assert.equal(code, 1);
  assert.match(lines.join('\n'), /not valid JSON, so it was left as it is/);
  assert.equal(await readFile(config, 'utf8'), '{ not json');
});

test('setup updates what is already there, and registers the published package through npx at this version', () => {
  const { run } = fakeAgents({ marketplace: true, plugin: true, server: true });
  const found = detect({ run, home: '/nowhere', platform: 'linux', env: {} });
  const published = serverCommand({ root: '/home/u/.npm/_npx/abc/node_modules/finnomena', platform: 'linux', execPath: '/usr/bin/node', env: { PATH: '' } });
  // `npm:` keeps npx from taking a Neon checkout, whose package has this name and version, for the package itself.
  assert.deepEqual(published.args, ['-y', `npm:finnomena@${VERSION}`, 'mcp']);
  assert.ok(published.env.PATH.startsWith('/usr/bin'));
  assert.deepEqual(serverCommand({ root: 'C:\\x\\node_modules\\finnomena'.split('\\').join(require_sep()), platform: 'win32' }).args.slice(0, 3), ['/c', 'npx', '-y']);
  const commands = planFor(found, { server: published }).map(step => step.command.join(' '));
  assert.deepEqual(commands.slice(0, 2), ['claude plugin marketplace update finnomena-plugins', 'claude plugin update neon@finnomena-plugins']);
  // Codex installs from its own copy of the marketplace, so an old copy is refreshed first; a folder cannot be.
  assert.ok(commands.indexOf('codex plugin marketplace upgrade finnomena-plugins') >= 0);
  assert.ok(commands.indexOf('codex plugin marketplace upgrade finnomena-plugins') < commands.indexOf('codex plugin add neon@finnomena-plugins'));
  const folder = detect({ run: fakeAgents({ marketplace: true, plugin: true, server: true, folder: '/Users/u/neon' }).run, home: '/nowhere', platform: 'linux', env: {} });
  assert.ok(!planFor(folder, { server: published }).some(step => step.command.includes('upgrade')));
  assert.ok(commands.includes('codex mcp remove finno'));
  assert.ok(commands.at(-1).endsWith(`-- ${published.command} -y npm:finnomena@${VERSION} mcp`));
  assert.ok(!commands.some(command => command.includes('marketplace add')));
});

test('setup still refreshes the Finnomena marketplace in Codex while another marketplace there fails to load', () => {
  const codexSteps = (state) => planFor(detect({ run: fakeAgents({ server: false, otherBroken: true, ...state }).run, home: '/nowhere', platform: 'linux', env: {} }))
    .filter(step => step.agent === 'codex').map(step => step.command.slice(0, 4).join(' '));
  for (const plugin of [true, false]) assert.equal(codexSteps({ marketplace: true, plugin })[0], 'codex plugin marketplace upgrade', `plugin installed: ${plugin}`);
  assert.equal(codexSteps({ marketplace: false, plugin: false })[0], 'codex plugin marketplace add');
  assert.equal(codexSteps({ marketplace: true, plugin: true, folder: '/Users/u/neon' })[0], 'codex plugin add neon@finnomena-plugins');
});

function require_sep() { return process.platform === 'win32' ? '\\' : '/'; }

test('the registered npx is the one PATH links to this Node, not a directory named after the Node version', { skip: process.platform === 'win32' }, async () => {
  const home = realpathSync(await scratch());
  const versioned = join(home, 'Cellar/node/26.7.0/bin');
  const linked = join(home, 'bin');
  await mkdir(versioned, { recursive: true });
  await mkdir(linked);
  for (const name of ['node', 'npx']) {
    await writeFile(join(versioned, name), '');
    await symlink(join(versioned, name), join(linked, name));
  }
  const root = '/home/u/.npm/_npx/abc/node_modules/finnomena';
  const upgradeProof = serverCommand({ root, platform: 'darwin', execPath: join(versioned, 'node'), env: { PATH: `/nowhere:${versioned}:${linked}` } });
  assert.equal(upgradeProof.command, join(linked, 'npx'));
  assert.ok(upgradeProof.env.PATH.startsWith(`${linked}:`));
  assert.ok(!upgradeProof.env.PATH.includes('26.7.0'), upgradeProof.env.PATH);
  // With no such link on PATH (nvm, a plain install), Node's own directory is all there is.
  assert.equal(serverCommand({ root, platform: 'darwin', execPath: join(versioned, 'node'), env: { PATH: '/nowhere' } }).command, join(versioned, 'npx'));
});

test('setup reads which release each agent has: an older one or an unnamed one fails, this one or a newer one passes', async () => {
  const outcome = async (version) => {
    const lines = [];
    const { run } = fakeAgents({ marketplace: true, plugin: true, server: true, version });
    const code = await setup(['--yes', '--agent', 'claude-code,codex'], { run, home: '/nowhere', platform: 'linux', log: line => lines.push(line), interactive: false, test: async () => ({ tools: ['options', 'candidates', 'render'], formats: 7, colourways: 39 }) });
    return { code, shown: lines.join('\n') };
  };
  const stale = await outcome('1.10.0');
  assert.equal(stale.code, 1);
  for (const [agent, command] of [['Claude Code', 'claude'], ['Codex', 'codex']]) {
    assert.ok(stale.shown.includes(`✖ ${agent} still has the neon plugin at 1.10.0, not ${VERSION}. Run "${command} plugin marketplace remove finnomena-plugins"`), stale.shown);
  }
  for (const unnamed of [await outcome(null), await outcome('unknown')]) {
    assert.equal(unnamed.code, 1);
    assert.match(unnamed.shown, /✖ Claude Code lists the neon plugin but not its version/);
    assert.match(unnamed.shown, /✖ Codex lists the neon plugin but not its version/);
  }
  for (const version of [VERSION, '99.0.0']) {
    const current = await outcome(version);
    assert.equal(current.code, 0, current.shown);
    assert.ok(current.shown.includes(`✔ Claude Code has the neon plugin at ${version}.`) && current.shown.includes(`✔ Codex has the neon plugin at ${version}.`), current.shown);
  }
});

test('setup names the step it is running, and warns when Claude Code would copy a marketplace folder', async () => {
  const { run } = fakeAgents({ marketplace: true, plugin: false, server: false, folder: '/Users/u/neon' });
  const lines = [];
  const order = [];
  const watched = (command, args) => { order.push(`run ${args.join(' ')}`); return run(command, args); };
  const code = await setup(['--yes', '--agent', 'claude-code'], { run: watched, home: '/nowhere', platform: 'linux', log: line => { lines.push(line); order.push(line); }, interactive: false, test: async () => ({ tools: ['options', 'candidates', 'render'], formats: 7, colourways: 39 }) });
  assert.equal(code, 0, lines.join('\n'));
  assert.match(lines[0], /This marketplace is a folder on this computer \(\/Users\/u\/neon\)/);
  assert.match(lines[0], /claude plugin marketplace remove finnomena-plugins/);
  const announced = order.indexOf('… 2. Claude Code: Install the neon plugin (its skills and the finno tools)');
  assert.ok(announced >= 0 && announced < order.indexOf('run plugin install neon@finnomena-plugins'), order.join('\n'));

  const fromGitHub = [];
  await setup(['--agent', 'claude-code'], { run: fakeAgents({ marketplace: true, plugin: false, server: false }).run, home: '/nowhere', platform: 'linux', log: line => fromGitHub.push(line), interactive: false });
  assert.doesNotMatch(fromGitHub.join('\n'), /is a folder/);
});

test('the plugin zip holds the packaged plugin, readable by any unzip', async () => {
  const directory = await scratch();
  await mkdir(join(directory, 'skills/neon-block'), { recursive: true });
  await writeFile(join(directory, 'skills/neon-block/SKILL.md'), '# ภาพ\n'.repeat(50));
  await writeFile(join(directory, 'a.txt'), 'a');
  const zip = await zipDirectory(directory);
  assert.equal(zip.readUInt32LE(0), 0x04034b50);
  assert.equal(zip.readUInt16LE(zip.length - 22 + 10), 2, 'two entries in the central directory');
  const nameLength = zip.readUInt16LE(26);
  assert.equal(zip.subarray(30, 30 + nameLength).toString(), 'a.txt');
  assert.equal(inflateRawSync(zip.subarray(30 + nameLength, 30 + nameLength + zip.readUInt32LE(18))).toString(), 'a');
  const file = join(await scratch(), 'plugin.zip');
  await writeFile(file, zip);
  const unzip = spawnSync('unzip', ['-tq', file], { encoding: 'utf8' });
  if (!unzip.error) assert.equal(unzip.status, 0, unzip.stdout + unzip.stderr);
});
