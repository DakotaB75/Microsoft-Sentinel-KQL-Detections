// Parses every rule with Microsoft's Kusto language service. Run: npm test
// 1. The query has no errors against the documented table schemas (tests/schemas.json).
// 2. Every mapped entity column exists in the query result.
// 3. The query also has no errors on top of its synthetic events.
// It does not run the queries, so it cannot tell whether they return the right rows.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { load } from 'js-yaml';

const require = createRequire(import.meta.url);
require('@kusto/language-service-next/bridge.js');
require('@kusto/language-service-next/Kusto.Language.Bridge.js');
const { GlobalState, KustoCode, Symbols } = globalThis.Kusto.Language;

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const tables = Object.entries(JSON.parse(read('tests/schemas.json'))).map(([name, columns]) =>
  Symbols.TableSymbol.From('(' + Object.entries(columns).map(([c, t]) => `${c}:${t}`).join(',') + ')').WithName(name));
const globals = GlobalState.Default.WithDatabase(new Symbols.DatabaseSymbol.ctor('workspace', tables));

export function check(query) {
  const code = KustoCode.ParseAndAnalyze(query, globals), found = code.GetDiagnostics(), errors = [];
  for (let i = 0; i < found.Count; i++) {
    const d = found.getItem(i);
    if (d.Severity === 'Error') errors.push(`line ${query.slice(0, d.Start).split('\n').length}: ${d.Message}`);
  }
  const columns = [], result = code.ResultType?.Columns;
  for (let i = 0; i < (result?.Count ?? 0); i++) columns.push(result.getItem(i).Name);
  return { errors, columns };
}

const failures = [];
const expectError = (query, what) => { if (!check(query).errors.length) failures.push(`The checker missed ${what}`); };
expectError('SigninLogs | where NoSuchColumn == 1', 'an unknown column');
expectError('SigninLogs | where (ResultType == "0"', 'a syntax error');

const files = readdirSync(new URL('../detections/', import.meta.url)).filter(f => f.endsWith('.yaml'));
if (!files.length) failures.push('No rules found');
for (const file of files) {
  const name = file.replace('.yaml', ''), rule = load(read('detections/' + file));
  const live = check(rule.query);
  live.errors.forEach(e => failures.push(`${name}: ${e}`));
  for (const entity of rule.entityMappings) for (const { columnName } of entity.fieldMappings)
    if (!live.columns.includes(columnName)) failures.push(`${name}: mapped column ${columnName} is not in the result`);
  check(read(`tests/synthetic/${name}.kql`).trimEnd() + '\n' + rule.query).errors
    .forEach(e => failures.push(`${name} with synthetic events: ${e}`));
}

if (failures.length) { failures.forEach(f => console.error('FAIL ' + f)); process.exit(1); }
console.log(`OK: ${files.length} queries`);
