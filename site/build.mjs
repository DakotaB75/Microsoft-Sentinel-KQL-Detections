// Builds docs/index.html, a single file that works offline. Run: node site/build.mjs
import { readFileSync as read, writeFileSync } from 'node:fs';
import text from './rules.mjs';
const root = new URL('../', import.meta.url), get = p => read(new URL(p, root), 'utf8').replace(/\r\n/g, '\n');
const must = (v, what) => { if (!v) throw new Error('Missing ' + what); return v; };

const rules = text.map(t => {
  const y = get(`detections/${t.id}.yaml`), key = k => must(y.match(new RegExp(`^${k}: (.+)$`, 'm')), `${k} in ${t.id}`)[1];
  const list = k => must(y.match(new RegExp(`^${k}:\\n((?: +.*\\n)+)`, 'm')), `${k} in ${t.id}`)[1];
  const query = must(y.match(/^query: \|\n([\s\S]*?)^entityMappings:/m), 'query')[1].replace(/^  /gm, '').trimEnd();
  const gap = +must(query.match(/let maxGap = (\d+)h;/), 'maxGap')[1], lookback = +must(query.match(/let lookback = (\d+)h;/), 'lookback')[1];
  if (!t.gaps.includes(gap)) throw new Error('Tested gap not offered: ' + t.id);
  return { ...t, query, gap, lookback, severity: key('severity'), freq: key('queryFrequency'), period: key('queryPeriod'),
    tactics: list('tactics').match(/[A-Za-z]+/g), techniques: list('relevantTechniques').match(/T[\d.]+/g),
    tables: list('requiredDataConnectors').match(/^      - (\w+)$/gm).map(s => s.trim().slice(2)),
    entities: [...y.split('entityMappings:')[1].matchAll(/entityType: (\w+)|identifier: (\w+)\n +columnName: (\w+)/g)].map(m => m[1] ? '\n' + m[1] : ` · ${m[2]} = ${m[3]}`).join('').trim().split('\n'),
    test: get(`tests/synthetic/${t.id}.kql`).trimEnd() };
});

// Small Markdown converter, only for what the note uses
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\((https:[^)"]+)\)/g, '<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>');
const row = (l, c) => '<tr>' + l.slice(1, -1).split('|').map(x => `<${c}>${inline(x.trim())}</${c}>`).join('') + '</tr>';
const note = get('docs/nota-device-code.md').trim().split(/\n\n(?![^`]*\n```(?:\n|$))/).map(b => {
  const l = b.split('\n');
  if (b.startsWith('```')) return `<pre tabindex="0"><code>${esc(l.slice(1, -1).join('\n'))}</code></pre>`;
  if (b.startsWith('# ')) return `<h2 id="nota">${inline(b.slice(2))}</h2>`;
  if (b.startsWith('## ')) return `<h3>${inline(b.slice(3))}</h3>`;
  if (b.startsWith('- ')) return `<ul>${l.map(x => `<li>${inline(x.slice(2))}</li>`).join('')}</ul>`;
  if (/^\d\. /.test(b)) return `<ol>${l.map(x => `<li>${inline(x.replace(/^\d\. /, ''))}</li>`).join('')}</ol>`;
  if (b.startsWith('|')) return `<div class="scroll"><table><thead>${row(l[0], 'th')}</thead><tbody>${l.slice(2).map(x => row(x, 'td')).join('')}</tbody></table></div>`;
  return `<p>${inline(b)}</p>`;
}).join('\n');

const html = get('site/template.html').replace('<!--NOTE-->', () => note).replace('/*RULES*/[]', () => JSON.stringify(rules).replace(/</g, '\\u003c'));
writeFileSync(new URL('docs/index.html', root), html);
console.log(`OK: ${rules.length} rules, ${Math.round(html.length / 1024)} KB`);
