// Capturas de verificación con Chrome sin interfaz (protocolo DevTools). Sin dependencias: Node 22+ y Chrome instalado.
// Uso: node capturas.mjs <url> <carpeta> [pasosJSON]
// Sin pasos, recorre la temporada en 320, 390, 820, 1440, apaisado, movimiento reducido y fuera de temporada.
// Pasos: [{w,h,mobile?,reduced?,dpr?,url?,load?,actions:[{wait}|{scroll}|{scrollTo:sel}|{click:sel}|{eval:js}|{shot:'nombre'}]}]
import {spawn} from 'node:child_process';
import {writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {join, resolve} from 'node:path';

const [url = 'http://127.0.0.1:3000/', outDir = './capturas', stepsArg] = process.argv.slice(2);
const base = url.replace(/[?#].*$/, '');
const tour = (w, h, name, extra = {}) => ({w, h, ...extra, actions: [
  {shot: `${name}-portada`},
  {scrollTo: '#coleccion', after: 1800}, {shot: `${name}-guia`},
  {click: '#products .product .product-image', after: 1500}, {shot: `${name}-detalle`},
  {click: '#product-dialog .close', after: 800},
  {scrollTo: '.closing', after: 1600}, {shot: `${name}-cierre`},
]});
const steps = stepsArg ? JSON.parse(stepsArg) : [
  tour(320, 640, 's320'), tour(390, 844, 'm390'), tour(820, 1180, 't820'), tour(1440, 900, 'd1440'),
  {w: 844, h: 390, mobile: true, actions: [{shot: 'apaisado-portada'}, {scrollTo: '#coleccion', after: 1600}, {shot: 'apaisado-guia'}]},
  {w: 390, h: 844, reduced: true, actions: [{shot: 'reducido-portada'}]},
  {w: 390, h: 844, url: base + '?temporada=off', actions: [{shot: 'fuera-portada'}, {scrollTo: '#coleccion', after: 1600}, {shot: 'fuera-coleccion'}]},
];
const chromePath = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(existsSync);
if (!chromePath) { console.error('No se encontró Chrome.'); process.exit(1); }
mkdirSync(outDir, {recursive: true});
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${resolve(outDir, '.perfil')}`,
  '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(), logs = [];
const send = (method, params = {}) => new Promise((ok, ko) => { const n = ++id; pending.set(n, {ok, ko}); ws.send(JSON.stringify({id: n, method, params})); });
try {
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    try { target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, {method: 'PUT'})).json(); } catch { await sleep(250); }
  }
  if (!target) throw new Error('Chrome no respondió');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r, {once: true}));
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.ko(new Error(JSON.stringify(m.error))) : p.ok(m.result); }
    else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) logs.push(`${m.params.type}: ${m.params.args.map(a => a.value ?? a.description).join(' ')}`);
    else if (m.method === 'Runtime.exceptionThrown') logs.push('excepción: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  });
  await send('Page.enable'); await send('Runtime.enable');
  for (const step of steps) {
    const {w = 390, h = 844, mobile = w < 768, actions = []} = step;
    await send('Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: step.dpr || 1, mobile});
    await send('Emulation.setTouchEmulationEnabled', mobile ? {enabled: true, maxTouchPoints: 5} : {enabled: false});
    await send('Emulation.setEmulatedMedia', {features: step.reduced ? [{name: 'prefers-reduced-motion', value: 'reduce'}] : []});
    await send('Page.navigate', {url: step.url || url});
    await sleep(step.load || 5000);
    for (const a of actions) {
      if (a.wait) await sleep(a.wait);
      if (a.scroll !== undefined) { await send('Runtime.evaluate', {expression: `scrollTo({top:${a.scroll},behavior:'instant'})`}); await sleep(a.after ?? 1200); }
      if (a.scrollTo) { await send('Runtime.evaluate', {expression: `document.querySelector(${JSON.stringify(a.scrollTo)})?.scrollIntoView({block:'start',behavior:'instant'})`}); await sleep(a.after ?? 1400); }
      if (a.click) { const r = await send('Runtime.evaluate', {expression: `(()=>{const e=document.querySelector(${JSON.stringify(a.click)});if(!e)return 'falta';e.click();return 'ok'})()`, userGesture: true}); if (r.result.value !== 'ok') logs.push('no se encontró ' + a.click); await sleep(a.after ?? 1000); }
      if (a.eval) { const r = await send('Runtime.evaluate', {expression: a.eval, returnByValue: true, awaitPromise: true, userGesture: true}); console.log('eval:', JSON.stringify(r.result.value ?? r.exceptionDetails?.exception?.description)); }
      if (a.shot) { const {data} = await send('Page.captureScreenshot', {format: 'png'}); const file = join(outDir, a.shot + '.png'); writeFileSync(file, Buffer.from(data, 'base64')); console.log('captura', file); }
    }
  }
} catch (e) { console.error('ERROR', e.message); process.exitCode = 1; }
finally {
  console.log(logs.length ? 'CONSOLA:\n' + logs.join('\n') : 'Consola sin errores.');
  try { ws?.close(); } catch {}
  chrome.kill();
}
