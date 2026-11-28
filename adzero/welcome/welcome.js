// İlk kurulumda açılan hoş geldin sayfası: ikonu sabitleme ve birkaç tercih.
async function init() {
  await azReady;
  document.title = t('welcome_title');
  const s = await getAll();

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
  sel.value = AZ_LOCALES[s.lang] ? s.lang : 'auto';
  sel.addEventListener('change', () => chrome.storage.local.set({ lang: sel.value }));

  for (const id of ['cookies', 'sponsor', 'dislikes', 'hideShorts']) {
    $(id).checked = s[id];
    $(id).addEventListener('change', (e) => chrome.storage.local.set({ [id]: e.target.checked }));
  }

  $('done').addEventListener('click', () => window.close());
}

init();
