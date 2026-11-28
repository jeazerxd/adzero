// AdZero: Adblock Plus biçimindeki filtre listelerini (EasyList, EasyPrivacy)
// Chrome'un declarativeNetRequest kurallarına ve sayfa içi gizleme verisine çevirir.
// Hem derleme aracında (Node, tools/build-lists.mjs) hem eklentinin arka planında
// (haftalık liste güncellemesi) aynı kod çalışır.
(function (root) {
  const TYPE_MAP = {
    script: ['script'],
    image: ['image'],
    stylesheet: ['stylesheet'],
    object: ['object'],
    xmlhttprequest: ['xmlhttprequest'],
    xhr: ['xmlhttprequest'],
    subdocument: ['sub_frame'],
    frame: ['sub_frame'],
    ping: ['ping'],
    beacon: ['ping'],
    media: ['media'],
    font: ['font'],
    websocket: ['websocket'],
    other: ['other'],
    webrtc: ['webtransport'],
  };
  const ALL_TYPES = ['sub_frame', 'stylesheet', 'script', 'image', 'font', 'object', 'xmlhttprequest',
    'ping', 'csp_report', 'media', 'websocket', 'webtransport', 'webbundle', 'other'];
  // Bu seçeneklerden biri varsa kural DNR'ye çevrilemez ya da riskli: atla.
  const UNSUPPORTED = new Set(['popup', 'popunder', 'rewrite', 'redirect', 'redirect-rule', 'csp', 'removeparam',
    'header', 'permissions', 'replace', 'urltransform', 'cname', 'denyallow', 'to', 'genericblock', 'empty', 'mp4',
    'inline-script', 'inline-font', 'badfilter', 'method', 'strict1p', 'strict3p', 'all', 'redirect-url', 'sitekey']);

  const ASCII = /^[\x20-\x7e]*$/;
  const HOST = /^[a-z0-9.-]+$/;
  const ALLOW_ID_BASE = 1000000; // bu numaranın üstündeki kurallar izin kuralıdır
  const PROCEDURAL = /:(-abp-|has-text|contains|xpath|matches-css|matches-attr|matches-prop|matches-path|upward|remove|style|min-text-length|watch-attr|others|if|if-not|nth-ancestor|properties)\b|\{|\}/;

  function splitOptions(line) {
    // Normal ifadelerde ($ ile biten /.../ kalıplar) yanlış bölmemek için son $'ı kullan.
    if (line.startsWith('/') && /\/(\$|$)/.test(line.slice(1))) {
      const end = line.lastIndexOf('/');
      const rest = line.slice(end + 1);
      return { pattern: line.slice(0, end + 1), opts: rest.startsWith('$') ? rest.slice(1) : '' };
    }
    const i = line.lastIndexOf('$');
    if (i <= 0) return { pattern: line, opts: '' };
    return { pattern: line.slice(0, i), opts: line.slice(i + 1) };
  }

  function parseDomains(value) {
    const inc = [], exc = [];
    for (let d of value.split('|')) {
      d = d.trim().toLowerCase();
      if (!d) continue;
      const neg = d.startsWith('~');
      if (neg) d = d.slice(1);
      if (!HOST.test(d) || d.includes('*')) continue; // joker alan adları desteklenmiyor
      (neg ? exc : inc).push(d);
    }
    return { inc, exc };
  }

  // Tek bir ağ filtresini çözümle. Desteklenmiyorsa null.
  function parseNetwork(raw) {
    let line = raw;
    const allow = line.startsWith('@@');
    if (allow) line = line.slice(2);
    const { pattern, opts } = splitOptions(line);
    const r = { allow, pattern, types: null, excTypes: [], party: null, inc: [], exc: [], important: false,
      matchCase: false, doc: false, elemhide: false, generichide: false };
    const types = new Set();
    for (let o of opts ? opts.split(',') : []) {
      o = o.trim().toLowerCase();
      if (!o) continue;
      const [name, value] = o.split('=');
      const neg = name.startsWith('~');
      const key = neg ? name.slice(1) : name;
      if (UNSUPPORTED.has(key)) return null;
      if (key === 'third-party' || key === '3p') r.party = neg ? 'firstParty' : 'thirdParty';
      else if (key === 'first-party' || key === '1p') r.party = neg ? 'thirdParty' : 'firstParty';
      else if (key === 'domain' || key === 'from') Object.assign(r, parseDomains(value || ''));
      else if (key === 'important') r.important = true;
      else if (key === 'match-case') r.matchCase = true;
      else if (key === 'document' || key === 'doc') { if (neg) return null; r.doc = true; }
      else if (key === 'elemhide' || key === 'ehide') r.elemhide = true;
      else if (key === 'generichide' || key === 'ghide') r.generichide = true;
      else if (TYPE_MAP[key]) {
        for (const t of TYPE_MAP[key]) (neg ? r.excTypes.push(t) : types.add(t));
      }
      else return null; // bilinmeyen seçenek: güvenli tarafta kal
    }
    if (types.size) r.types = [...types];
    return r;
  }

  // Ağ filtresi listesini DNR kurallarına çevir.
  // Saf alan adı kuralları (||alan.adi^ + aynı seçenekler) tek kuralda birleştirilir.
  // Kural numaraları: engelleme blockIdStart..., izin allowIdStart... (sayaç izinleri saymasın diye ayrı).
  function convert(texts, { blockIdStart = 1, allowIdStart = ALLOW_ID_BASE + 1, maxRules = 30000 } = {}) {
    const grouped = new Map(); // imza -> { base, domains:Set }
    const single = [];
    const cosmetic = { generic: new Set(), specific: new Map(), exceptions: new Map(), generichide: new Set(), elemhide: new Set() };
    let skipped = 0;

    for (const text of texts) {
      for (let line of text.split(/\r?\n/)) {
        line = line.trim();
        if (!line || line.startsWith('!') || line.startsWith('[')) continue;

        // --- Sayfa içi gizleme kuralları ---
        const ci = line.indexOf('#');
        const cm = line.match(/^([^#]*)(##|#@#)(.+)$/);
        if (ci >= 0 && /#[@?$%+]?[#?$]/.test(line)) {
          if (!cm || PROCEDURAL.test(cm[3]) || !ASCII.test(cm[3])) { skipped++; continue; }
          const [, hosts, sep, sel] = cm;
          const hostList = hosts ? parseDomains(hosts.replace(/,/g, '|')) : { inc: [], exc: [] };
          if (sep === '#@#') {
            for (const h of hostList.inc) {
              if (!cosmetic.exceptions.has(h)) cosmetic.exceptions.set(h, new Set());
              cosmetic.exceptions.get(h).add(sel);
            }
          } else if (!hostList.inc.length) {
            if (!hostList.exc.length) cosmetic.generic.add(sel);
            else skipped++;
          } else {
            for (const h of hostList.inc) {
              if (!cosmetic.specific.has(h)) cosmetic.specific.set(h, new Set());
              cosmetic.specific.get(h).add(sel);
            }
          }
          continue;
        }

        // --- Ağ kuralları ---
        const r = parseNetwork(line);
        if (!r) { skipped++; continue; }
        if (r.allow && (r.generichide || r.elemhide)) {
          const m = r.pattern.match(/^\|\|([a-z0-9.-]+)\^?$/i);
          if (m) (r.elemhide ? cosmetic.elemhide : cosmetic.generichide).add(m[1].toLowerCase());
          if (!r.doc && !r.types) continue;
        }
        let p = r.pattern;
        if (p.startsWith('/') && p.endsWith('/') && p.length > 2) { skipped++; continue; } // düzenli ifade: atla
        if (!p || p === '*' || p === '|' || p === '||' || !ASCII.test(p)) { skipped++; continue; }
        if (!r.matchCase) p = p.toLowerCase();
        if (p.startsWith('||*')) p = p.slice(3);

        const action = r.allow ? { type: r.doc ? 'allowAllRequests' : 'allow' } : { type: 'block' };
        const priority = r.allow ? (r.important ? 5 : 3) : (r.important ? 4 : 2);
        const condition = {};
        if (r.doc) condition.resourceTypes = ['main_frame', 'sub_frame'];
        else if (r.types) condition.resourceTypes = r.types;
        else if (r.excTypes.length) condition.excludedResourceTypes = r.excTypes;
        if (r.doc && !r.allow) { skipped++; continue; } // sayfanın kendisini engelleme: atla
        if (r.party) condition.domainType = r.party;
        if (r.inc.length) condition.initiatorDomains = r.inc;
        if (r.exc.length) condition.excludedInitiatorDomains = r.exc;
        if (r.matchCase) condition.isUrlFilterCaseSensitive = true;

        const pureDomain = p.match(/^\|\|([a-z0-9.-]+\.[a-z0-9-]+)\^?$/);
        if (pureDomain && !r.doc) {
          const key = JSON.stringify([action, priority, condition]);
          if (!grouped.has(key)) grouped.set(key, { action, priority, condition, domains: new Set() });
          grouped.get(key).domains.add(pureDomain[1]);
        } else {
          single.push({ priority, action, condition: { urlFilter: p, ...condition } });
        }
      }
    }

    const rules = [];
    let bid = blockIdStart, aid = allowIdStart;
    const nextId = (a) => (a.type === 'block' ? bid++ : aid++);
    for (const g of grouped.values()) {
      const doms = [...g.domains];
      // Çok büyük gruplar parçalara bölünür (tek kural için makul boyut).
      for (let i = 0; i < doms.length; i += 5000) {
        rules.push({ id: nextId(g.action), priority: g.priority, action: g.action,
          condition: { requestDomains: doms.slice(i, i + 5000), ...g.condition } });
      }
    }
    // Önce izin kuralları (siteleri bozmamak için), sonra engelleme kuralları.
    single.sort((a, b) => (b.action.type !== 'block') - (a.action.type !== 'block'));
    let dropped = 0;
    for (const s of single) {
      if (rules.length >= maxRules) { dropped++; continue; }
      rules.push({ id: nextId(s.action), ...s });
    }

    const toObj = (m) => Object.fromEntries([...m].map(([k, v]) => [k, [...v]]));
    return {
      rules,
      cosmetic: {
        generic: [...cosmetic.generic],
        specific: toObj(cosmetic.specific),
        exceptions: toObj(cosmetic.exceptions),
        generichide: [...cosmetic.generichide],
        elemhide: [...cosmetic.elemhide],
      },
      stats: { rules: rules.length, grouped: grouped.size, singles: single.length, skipped, dropped },
    };
  }

  root.AZ_ABP = { convert, parseNetwork, ALL_TYPES, ALLOW_ID_BASE };
})(typeof self !== 'undefined' ? self : globalThis);
