let toastTimer = null;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}
const saved = () => toast(t('toast_saved'));

function renderAllowlist(list) {
  const ul = $('allowlist');
  ul.textContent = '';
  $('allowEmpty').hidden = list.length > 0;
  for (const host of list) {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = host;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = t('btn_unpause');
    btn.addEventListener('click', async () => {
      const { allowlist } = await chrome.storage.local.get({ allowlist: [] });
      await chrome.storage.local.set({ allowlist: allowlist.filter((h) => h !== host) });
      toast(t('toast_unpaused', { host }));
    });
    li.append(name, btn);
    ul.append(li);
  }
}

// "{sb}" ve "{ryd}" yer tutucularını bağlantıya çevir.
function renderAbout() {
  const links = {
    sb: ['SponsorBlock', 'https://sponsor.ajay.app'],
    ryd: ['Return YouTube Dislike', 'https://returnyoutubedislike.com'],
  };
  const p = $('about');
  p.textContent = '';
  for (const part of t('about_text').split(/(\{sb\}|\{ryd\})/)) {
    const key = part.slice(1, -1);
    if (links[key] && part.startsWith('{')) {
      const a = document.createElement('a');
      [a.textContent, a.href] = links[key];
      a.target = '_blank';
      a.rel = 'noopener';
      p.append(a);
    } else {
      p.append(part);
    }
  }
}

function renderLangSelect(current) {
  const sel = $('lang');
  const auto = document.createElement('option');
  auto.value = 'auto';
  auto.textContent = t('lang_auto', { lang: AZ_LANGS[azDetectLang()] });
  sel.append(auto);
  for (const [code, name] of Object.entries(AZ_LANGS)) {
    if (!AZ_LOCALES[code]) continue;
    const o = document.createElement('option');
    o.value = code;
    o.textContent = name;
    o.lang = code;
    sel.append(o);
  }
  sel.value = AZ_LOCALES[current] ? current : 'auto';
  sel.addEventListener('change', () => chrome.storage.local.set({ lang: sel.value }));
}

async function init() {
  await azReady;
  document.title = t('opt_title');
  $('version').textContent = t('opt_version', { v: VERSION });
  renderAbout();
  const s = await getAll();
  renderLangSelect(s.lang);

  for (const id of ['trackers', 'sponsor', 'dislikes', 'hideShorts', 'hideComments', 'hideEndscreen', 'hideHome']) {
    $(id).checked = s[id];
    $(id).addEventListener('change', async (e) => {
      await chrome.storage.local.set({ [id]: e.target.checked });
      if (id === 'sponsor') $('sponsorCats').disabled = !e.target.checked;
      saved();
    });
  }

  $('sponsorCats').disabled = !s.sponsor;
  const catBoxes = [...$('sponsorCats').querySelectorAll('input')];
  catBoxes.forEach((box) => {
    box.checked = s.sponsorCats.includes(box.value);
    box.addEventListener('change', async () => {
      await chrome.storage.local.set({ sponsorCats: catBoxes.filter((b) => b.checked).map((b) => b.value) });
      saved();
    });
  });

  for (const name of ['theme', 'accent']) {
    document.querySelectorAll(`input[name="${name}"]`).forEach((r) => {
      r.checked = r.value === s[name];
      r.addEventListener('change', async () => {
        await chrome.storage.local.set({ [name]: r.value });
        saved();
      });
    });
  }

  renderAllowlist(s.allowlist);
  chrome.storage.onChanged.addListener((c) => { if (c.allowlist) renderAllowlist(c.allowlist.newValue || []); });

  $('openReport').addEventListener('click', () => chrome.tabs.create({ url: chrome.runtime.getURL('report/report.html') }));
  $('donate').addEventListener('click', () => { if (!openDonate()) $('donateNote').hidden = false; });

  $('reset').addEventListener('click', async () => {
    if (!confirm(t('reset_confirm'))) return;
    await chrome.storage.local.set({ stats: { ...ZERO }, today: { date: '', ...ZERO }, months: {} });
    toast(t('toast_reset'));
  });
}

init();
