#!/usr/bin/env node
// Claude's side of the editor. Works the same on Windows and Mac.
//   node editor/requests.mjs wait                  wait for the next request (exits when one arrives)
//   node editor/requests.mjs list                  print open requests, in order
//   node editor/requests.mjs show <id>             print one request in full
//   node editor/requests.mjs start <id>            mark as "working"
//   node editor/requests.mjs done <id> "<note>"    mark as done; the open editor reloads and frames the change
//   node editor/requests.mjs open                  open the running editor in the browser again
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { stateDirFor, readRequest, listRequests } from './lib/state.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const STATE = stateDirFor(path.join(HERE, '..', 'page', 'index.html'));
const [cmd = 'list', id = '', note = ''] = process.argv.slice(2);
const fail = (msg) => { console.error(msg); process.exit(1); };

function server() {
  const f = path.join(STATE, 'server.json');
  if (!fs.existsSync(f)) fail('EDITOR_OFF: the editor is not running. Start it: node editor/server.mjs page/index.html');
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}
const open = () => listRequests(STATE, 200).filter((r) => r.status === 'pending' || r.status === 'working').reverse();
const line = (r) => `${r.id} [${r.status}] ${r.text.replace(/\s+/g, ' ')}`;

async function post(route, body = {}) {
  const s = server();
  let res;
  try {
    res = await fetch(`${s.origin}/__pe/${route}`, {
      method: 'POST', headers: { 'x-pe-token': s.token, origin: s.origin, 'content-type': 'application/json' }, body: JSON.stringify(body),
    });
  } catch { fail('EDITOR_OFF: the editor does not answer. Start it again: node editor/server.mjs page/index.html'); }
  if (!res.ok) fail(`FAILED ${res.status} ${await res.text()}`);
  console.log('OK');
}

if (cmd === 'list') {
  const all = open();
  console.log(all.length ? all.map(line).join('\n') : 'NO_OPEN_REQUESTS');
} else if (cmd === 'show') {
  const r = readRequest(STATE, id);
  if (!r) fail('no such request');
  console.log(JSON.stringify(r, null, 2));
} else if (cmd === 'start') {
  await post(`start/${id}`);
} else if (cmd === 'done') {
  if (!note) fail('a short note is required');
  await post(`done/${id}`, { note });
} else if (cmd === 'open') {
  const { url } = server();
  const c = process.platform === 'win32' ? ['cmd', ['/c', 'start', '""', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  spawn(c[0], c[1], { detached: true, stdio: 'ignore' }).unref();
  console.log(url);
} else if (cmd === 'wait') {
  for (;;) {
    const pending = open().filter((r) => r.status === 'pending');
    if (pending.length) { console.log('NEW_REQUESTS\n' + pending.map(line).join('\n')); process.exit(0); }
    const { pid } = server();
    try { process.kill(pid, 0); } catch { fail('EDITOR_OFF: the editor stopped. Start it again: node editor/server.mjs page/index.html'); }
    await new Promise((r) => setTimeout(r, 1000));
  }
} else fail('unknown command: ' + cmd);
