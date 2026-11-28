let months = {};
let current = monthStr();

function shiftMonth(ym, delta) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// Kazanılan süreyi somut bir şeye benzet.
function timeFact(sec) {
  const pick = (key, n) => t(key, { n: fmt(n), count: n });
  if (sec >= 2 * 3600) return pick('fact_movies', Math.floor(sec / 5400));
  if (sec >= 1800) return pick('fact_episodes', Math.round(sec / 1320));
  if (sec >= 300) return pick('fact_songs', Math.round(sec / 210));
  return null;
}

function setStat(id, key, value) {
  $(id).textContent = num(value);
  $(`${id}Label`).textContent = t(key, { count: value });
}

function render() {
  const m = { ...ZERO, ...months[current] };
  const prevM = months[shiftMonth(current, -1)];
  const total = blockedOf(m);
  const saved = savedOf(m);

  $('month').textContent = monthLabel(current);
  $('heroLabel').textContent = current === monthStr()
    ? t('report_this_month')
    : t('report_month', { month: monthLabel(current) });
  $('total').textContent = num(total);
  $('saved').textContent = saved > 0 ? t('time_saved_line', { time: fmtTime(saved) }) : t('report_no_saved');
  setStat('ads', 'unit_ads', adsOf(m));
  setStat('trackers', 'unit_trackers', m.trackers);
  setStat('yt', 'unit_yt_ads', m.youtube);
  setStat('sponsor', 'unit_sponsors', m.sponsor);

  const prevTotal = blockedOf(prevM);
  if (prevM && prevTotal > 0) {
    const pct = Math.round(((total - prevTotal) / prevTotal) * 100);
    $('delta').textContent = t(pct >= 0 ? 'delta_more' : 'delta_less', { n: fmt(Math.abs(pct)) });
  } else {
    $('delta').textContent = '';
  }

  const facts = [];
  const tf = timeFact(saved);
  if (tf) facts.push(tf);
  if (m.trackers > 0) facts.push(t('fact_trackers', { n: fmt(m.trackers), count: m.trackers }));
  if (m.sponsor > 0) facts.push(t('fact_sponsors', { n: fmt(m.sponsor), count: m.sponsor, time: fmtTime(m.sponsorSec) }));
  if (m.cookies > 0) facts.push(t('fact_cookies', { n: fmt(m.cookies), count: m.cookies }));
  const box = $('facts');
  box.textContent = '';
  for (const f of facts) {
    const p = document.createElement('p');
    p.textContent = f;
    box.append(p);
  }

  $('empty').hidden = total > 0;
  $('next').disabled = current >= monthStr();
  const oldest = Object.keys(months).sort()[0] || monthStr();
  $('prev').disabled = current <= oldest;
}

async function init() {
  await azReady;
  document.title = t('report_title');
  ({ months } = await getAll());
  render();

  $('prev').addEventListener('click', () => { current = shiftMonth(current, -1); render(); });
  $('next').addEventListener('click', () => { current = shiftMonth(current, 1); render(); });

  $('copy').addEventListener('click', async () => {
    const m = { ...ZERO, ...months[current] };
    const saved = savedOf(m);
    const total = blockedOf(m);
    const text = t('share_text', { n: fmt(total), count: total, month: monthLabel(current) })
      + (saved > 0 ? t('share_saved', { time: fmtTime(saved) }) : '!');
    await navigator.clipboard.writeText(text);
    $('copied').hidden = false;
    setTimeout(() => { $('copied').hidden = true; }, 2000);
  });

  chrome.storage.onChanged.addListener((c) => {
    if (c.months) { months = c.months.newValue || {}; render(); }
  });
}

init();
