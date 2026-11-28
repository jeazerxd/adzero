// Test aracı: gerçek Chrome'u görünmez ve sessiz başlatır, eklentiyi CDP Extensions.loadUnpacked ile yükler.
// ext verilmezse eklentisiz açar (karşılaştırma için). Chrome 137+ --load-extension'ı kabul etmediği için
// --remote-debugging-pipe + --enable-unsafe-extension-debugging kullanılır.
import { spawn, execSync } from 'node:child_process';
export async function launchChrome({ exe, ext, profile, tag }) {
  const proc = spawn(exe, ['--headless=new', '--mute-audio', '--remote-debugging-pipe', '--enable-unsafe-extension-debugging',
    `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', `--adzero-tag=${tag}`, 'about:blank'],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const out = proc.stdio[3], inp = proc.stdio[4];
  let id = 0, buf = '';
  const pend = new Map(); const events = [];
  inp.on('data', (d) => {
    buf += d.toString('utf8');
    let i;
    while ((i = buf.indexOf('\0')) >= 0) {
      const msg = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
      if (msg.id && pend.has(msg.id)) { pend.get(msg.id)(msg); pend.delete(msg.id); } else events.push(msg);
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((r) => {
    const i = ++id; pend.set(i, r);
    out.write(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) }) + '\0');
  });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let extId = null;
  if (ext) {
    const loaded = await send('Extensions.loadUnpacked', { path: ext });
    if (loaded.error) throw new Error('loadUnpacked: ' + JSON.stringify(loaded.error));
    extId = loaded.result.id;
  }
  async function attach(targetId) {
    const r = await send('Target.attachToTarget', { targetId, flatten: true });
    const sid = r.result.sessionId;
    const s = (m, p) => send(m, p, sid);
    const ev = async (expr) => { const x = await s('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      return x.result?.result?.value ?? x.result?.exceptionDetails?.exception?.description ?? x; };
    return { sid, send: s, ev, events: () => events.filter((e) => e.sessionId === sid) };
  }
  async function serviceWorker() {
    for (let i = 0; i < 40; i++) {
      const { result } = await send('Target.getTargets');
      const t = result.targetInfos.find((x) => x.type === 'service_worker' && x.url.startsWith(`chrome-extension://${extId}/`));
      if (t) return attach(t.targetId);
      await sleep(250);
    }
    throw new Error('no service worker');
  }
  async function open(url) {
    const { result } = await send('Target.createTarget', { url: 'about:blank' });
    const p = await attach(result.targetId);
    await p.send('Runtime.enable'); await p.send('Network.enable');
    await p.send('Page.navigate', { url });
    return { ...p, targetId: result.targetId };
  }
  function kill() {
    try { execSync(`powershell -c "Get-CimInstance Win32_Process -Filter \\"Name='chrome.exe'\\" | ? { $_.CommandLine -like '*adzero-tag=${tag}*' } | % { Stop-Process -Id $_.ProcessId -Force -EA SilentlyContinue }"`, { stdio: 'ignore' }); } catch {}
  }
  return { send, extId, serviceWorker, open, attach, kill, sleep };
}
