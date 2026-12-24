// node tests/check_velo.mjs — checks the files under velo/ without Wix:
// every file parses as an ES module, jobs.config is valid and its functions exist, every imported name is
// exported, and setupCollections.js defines exactly the fields that the importers write.
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const velo = join(dirname(fileURLToPath(import.meta.url)), '..', 'velo');
const read = (p) => readFileSync(join(velo, p), 'utf8');
let failed = 0;
const check = (ok, what) => { if (!ok) failed++; console.log((ok ? 'OK   ' : 'FAIL ') + what); };

const files = readdirSync(velo, { recursive: true }).filter((f) => f.endsWith('.js'));
for (const f of files) {
  const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: read(f) });
  check(r.status === 0, f + ' parses' + (r.status ? '\n' + r.stderr : ''));
  for (const [, names, from] of read(f).matchAll(/import \{([^}]*)\} from '(public\/[^']+)'/g)) {
    const src = read(from);
    const missing = names.split(',').map((n) => n.trim()).filter((n) => n && !new RegExp(`export (const|function) ${n}\\b`).test(src) && !new RegExp(`export \\{[^}]*\\b${n}\\b`).test(src));
    check(!missing.length, `${f}: names from ${from}${missing.length ? ' missing: ' + missing : ''}`);
  }
}
for (const j of JSON.parse(read('backend/jobs.config')).jobs) {
  check(read('backend' + j.functionLocation).includes(`export async function ${j.functionName}(`), 'job ' + j.functionName);
}
const setup = read('backend/setupCollections.js');
const defined = (id) => {
  const a = setup.indexOf(`create('${id}'`);
  return [...setup.slice(a, setup.indexOf('])', a)).matchAll(/(?:text|rich|date|link|list)\('(\w+)'|key: '(\w+)'/g)].map((m) => m[1] || m[2]).sort().join();
};
const written = (src, start) => {
  const a = src.indexOf(start);
  const block = src.slice(src.indexOf('{', a) + 1, src.indexOf('\n' + ' '.repeat(4) + '}', a));
  return [...block.matchAll(/^ {6}(\w+)(?=[:,]|$)/gm)].map((m) => m[1]).sort().join();
};
for (const [id, file, start] of [['ReviewArticles', 'reviewImport.js', 'const item = {'], ['ReviewEvents', 'eventsImport.js', 'const item = {'], ['ReviewPressReleases', 'reviewImport.js', "insert('ReviewPressReleases', {"]]) {
  const d = defined(id); const w = written(read('backend/' + file), start);
  check(d && d === w, `${id}: fields match the importer${d === w ? '' : `\n  defined ${d}\n  written ${w}`}`);
}
console.log(failed ? failed + ' failures' : 'all passed');
process.exit(failed ? 1 : 0);
