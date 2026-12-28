#!/usr/bin/env node
// Prepares the version for the website. Changes nothing online and never touches page/index.html.
//   node tools/build-live.mjs            stops while required items in "להשלמה.md" are open
//   node tools/build-live.mjs --draft    builds anyway, for a private WordPress draft only
// Output: live/index.html (full page) and live/embed.html (style + page + script, for an HTML widget).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const draft = process.argv.includes('--draft');
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8').replace(/\r\n/g, '\n');
let html = read('page', 'index.html');
const problems = [];

// 1. Required items that are still open
for (const l of read('להשלמה.md').split('\n')) if (/^- \[ \] \*\*חובה/.test(l)) problems.push('פתוח ברשימה: ' + l.slice(6).replace(/\*\*/g, '').slice(0, 110));
const body = html.replace(/<(style|script)\b[\s\S]*?<\/\1>/g, '');
const left = (body.match(/mp-todo/g) || []).length;
if (left) problems.push(`בדף נשארו ${left} סימוני "להשלמה"`);

// 2. Reconnect what is switched off locally: each replacement must match exactly once
function swap(from, to, what) {
  const n = html.split(from).length - 1;
  if (n !== 1) { console.error(`ERROR: ${what}: expected 1 match, found ${n}. Nothing was written.`); process.exit(2); }
  html = html.replace(from, () => to);
}
const pixel = `if(typeof window.fbq!=='function'){
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init','783195865520480'); fbq('track','PageView');
}`;
const m1 = html.match(/\/\* LOCAL: פיקסל[^\n]*\n[^\n]*\n/);
const m2 = html.match(/ *\/\* LOCAL: הטופס[^\n]*\n[^\n]*\n/);
const m3 = html.match(/<!-- LOCAL COPY[^\n]*\n/);
if (!m1 || !m2 || !m3) { console.error('ERROR: a LOCAL mark is missing in page/index.html. Nothing was written.'); process.exit(2); }
swap(m1[0], '/* pixel */\n' + pixel + '\n', 'pixel');
swap(m2[0], "  fetch(MP.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),keepalive:true})\n", 'form');
swap(m3[0], '', 'local comment');
html = html.replace(/<title>[^<]*<\/title>/, (t) => t.replace(' (עותק מקומי לעריכה)', ''));
if (/LOCAL/.test(html)) { console.error('ERROR: LOCAL code is still in the page. Nothing was written.'); process.exit(2); }

// 3. Media: local file name -> address on the website
const map = JSON.parse(read('tools', 'media-map.json'));
const missing = new Set();
html = html.replace(/assets\/([\w./-]+)/g, (all, name) => {
  if (map[name]) return map[name];
  missing.add(name);
  return all;
});

const report = (title, list) => { if (list.length) console.log(`\n${title}\n` + list.map((x) => '  - ' + x).join('\n')); };
report('חסר לפני עלייה לאוויר:', problems);
report('קבצים להעלות לספריית המדיה, ואז לרשום את הכתובת שלהם ב-tools/media-map.json:', [...missing].sort());
if (problems.length && !draft) { console.log('\nNOT_READY: לא נבנתה גרסה. לטיוטה פרטית בלבד: --draft'); process.exit(1); }

const style = html.match(/<style>[\s\S]*?<\/style>/g) || [];
const start = html.search(/<body[^>]*>/);
const inner = html.slice(start).replace(/^<body[^>]*>/, '').replace(/<\/body>[\s\S]*$/, '').trim();
const headStyles = style.filter((s) => html.indexOf(s) < start);
fs.mkdirSync(path.join(ROOT, 'live'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'live', 'index.html'), html);
fs.writeFileSync(path.join(ROOT, 'live', 'embed.html'), headStyles.join('\n') + '\n' + inner + '\n');
console.log(`\n${problems.length || missing.size ? 'DRAFT_ONLY' : 'READY'}: live/index.html, live/embed.html`);
