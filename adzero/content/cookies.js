// AdZero (tüm siteler, tüm çerçeveler): çerez / onay (consent) pencerelerinden kurtulur.
//  - Bilinen CMP'lerde (OneTrust, Cookiebot, Didomi, ...) "reddet / yalnızca gerekli" düğmesine basar,
//    gerekirse iki adımda (ayarlar -> tümünü reddet / kaydet).
//  - Bilinmeyen pencerelerde, yalnızca açıkça çerez penceresi olan (sabit/yapışkan ya da diyalog,
//    metni çerez/onay/KVKK... içeren) bir kapsayıcı içindeki "reddet" düğmesine basar.
//  - Reddetme seçeneği yoksa (yalnızca "Kabul Et"/"Tamam") ASLA kabul etmez: pencereyi CSS ile gizler,
//    sayfanın kaydırma kilidini açar.
//  - Ele aldığı her sayfa için bir kez { type:'count', kind:'cookies', n:1 } gönderir.
// Sayfaya "adzero" adlı hiçbir id/sınıf eklemez; işaretçiler yalnızca yalıtılmış dünyada tutulur.
(() => {
  const GUARD = '__czRejectGuard';
  if (globalThis[GUARD]) return; // yalıtılmış dünyadaki global: sayfa (ana dünya) göremez
  globalThis[GUARD] = true;

  const IS_TOP = window === window.top;
  const T0 = Date.now();

  // --- Metin normalleştirme ------------------------------------------------
  // Türkçe I/İ/ı ve aksanlar (ç, é, ü ...) yok sayılır; desenler de aynı işlemden geçer.
  const norm = (s) => String(s || '')
    .replace(/[İIı]/g, 'i')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC')
    .replace(/[’`´]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  const rx = (list) => new RegExp(list.map(norm).join('|'));

  // "Reddet / yalnızca gerekli / kabul etmeden devam" (14 dil). KABUL'den önce denetlenir.
  const REJECT = rx([
    // en
    'reject', 'decline', 'deny', 'refuse', 'disagree', 'do not accept', "don't accept", 'not accept',
    'do not agree', "don't agree", 'do not allow', "don't allow", 'do not consent', "don't consent",
    'necessary only', 'only necessary', 'necessary cookies only', 'strictly necessary only',
    'essential only', 'only essential', 'essential cookies only', 'required only', 'only required',
    'use necessary', 'allow necessary', 'allow essential', 'allow only', 'accept necessary',
    'accept essential', 'accept required', 'accept only', 'continue without', 'without accepting',
    'without agreeing', 'opt out', 'opt-out',
    // tr
    'reddet', 'reddediyorum', 'kabul etme', 'kabul etmiyorum', 'onaylamiyorum', 'izin verme',
    'istemiyorum', 'yalnızca zorunlu', 'sadece zorunlu', 'yalnızca gerekli', 'sadece gerekli',
    'yalnızca temel', 'sadece temel', 'zorunlu olanlar', 'gerekli olanlar', 'zorunlu çerezler',
    'onay vermeden', 'kabul etmeden',
    // es
    'rechazar', 'rechazo', 'rechaza', 'denegar', 'no acepto', 'no aceptar', 'solo necesarias',
    'solo las necesarias', 'unicamente necesarias', 'solo esenciales', 'sin aceptar', 'no consiento',
    // pt
    'rejeitar', 'recusar', 'rejeito', 'recuso', 'não aceito', 'não aceitar', 'apenas necessários',
    'apenas os necessários', 'somente necessários', 'só necessários', 'apenas essenciais',
    'sem aceitar', 'negar',
    // fr
    'refuser', 'je refuse', 'ne pas accepter', "n'accepte pas", 'sans accepter',
    'uniquement nécessaires', 'seulement nécessaires', 'strictement nécessaires',
    'nécessaires uniquement', 'essentiels uniquement', 'uniquement les cookies nécessaires',
    // de
    'ablehnen', 'ablehnung', 'nicht akzeptieren', 'nicht zustimmen', 'nicht einverstanden',
    'verweigern', 'nur notwendige', 'nur erforderliche', 'nur essenzielle', 'nur essentielle',
    'nur technisch notwendige', 'ohne zustimmung', 'ohne einwilligung', 'weiter ohne',
    // it
    'rifiuta', 'rifiuto', 'rifiutare', 'non accetto', 'non accettare', 'solo necessari',
    'solo i necessari', 'solo essenziali', 'solo tecnici', 'senza accettare',
    // ru
    'отклонить', 'отказаться', 'отказ', 'не принимать', 'не согласен', 'запретить',
    'только необходимые', 'только обязательные', 'только основные', 'продолжить без',
    // ar
    'رفض', 'ارفض', 'أرفض', 'لا أوافق', 'لا اوافق', 'الضرورية فقط', 'الأساسية فقط', 'دون موافقة',
    'متابعة دون', 'المتابعة دون',
    // hi
    'अस्वीकार', 'अस्वीकृत', 'केवल आवश्यक', 'सिर्फ़ आवश्यक', 'सिर्फ आवश्यक', 'मना करें', 'इनकार',
    // id
    'tolak', 'menolak', 'jangan izinkan', 'tidak setuju', 'hanya yang diperlukan', 'hanya diperlukan',
    'hanya yang penting', 'hanya penting', 'hanya esensial', 'lanjutkan tanpa',
    // ja
    '拒否', '拒絶', '同意しない', '同意しません', '許可しない', '受け入れない', '必要なもののみ',
    '必須のみ', '必要なcookieのみ', '必須cookieのみ', '必要最低限', '辞退',
    // ko
    '거부', '거절', '동의하지 않', '동의 안', '허용 안', '필수만', '필수 쿠키만', '필수 항목만',
    '필요한 쿠키만',
    // zh
    '拒绝', '拒絕', '不同意', '不接受', '不允许', '不允許', '仅必要', '僅必要', '仅限必要', '只接受必要',
    '仅接受必要', '仅必需', '僅必需', '只允许必要',
  ]);

  // "Reddet ve abone ol" (pay-or-ok) gibi ödeme/abonelik düğmeleri: reddet SAYILMAZ, tıklanmaz.
  const PAY = rx([
    'subscri', 'abonn', 'abbona', 'abonnier', '(^|[^a-z])abo([^a-z]|$)', 'suscri', 'assin', 'abone',
    'подпис', 'اشتراك', 'اشترك', 'सदस्यता', 'langganan', '購読', '구독', '订阅', '訂閱',
    '(^|[^a-z])pay([^a-z]|$)', 'bezahl', 'payer', 'pagar', 'pagare', 'öde',
  ]);

  // Kabul / izin / tamam anlamına gelenler: bunlara ASLA tıklanmaz (REJECT eşleşmiyorsa).
  const ACCEPT = rx([
    'accept', 'agree', 'allow', '^consent', 'i consent', 'got it', 'understand', 'understood', '^ok([^a-z]|$)',
    'okay', 'continue', 'sounds good', '^yes', 'enable all', 'i\'m fine',
    'kabul', 'tamam', 'anladım', 'onayla', 'onaylıyorum', 'izin ver', 'devam', '^evet', 'peki',
    'acept', 'de acuerdo', 'permitir', 'entendido', '^vale', 'consiento', 'continuar',
    'aceit', 'concordo', 'entendi', 'prosseguir',
    "d'accord", 'autoriser', 'compris', 'continuer', '^oui', 'consentir',
    'akzeptier', 'zustimm', 'stimme zu', 'einverstanden', 'erlauben', 'zulassen', 'annehmen',
    'verstanden', 'einwilligen', '^weiter', 'alles klar',
    'accett', 'consenti', 'acconsento', 'ho capito', "d'accordo", 'continua', 'permetti', 'va bene',
    'принять', 'принимаю', 'согласен', 'согласна', 'соглашаюсь', 'разрешить', 'понятно', 'хорошо',
    'продолжить', '^ок', 'понял',
    'قبول', 'أقبل', 'اقبل', 'موافق', 'أوافق', 'اوافق', 'السماح', 'حسنا', 'فهمت', 'متابعة',
    'स्वीकार', 'सहमत', 'अनुमति', 'ठीक', 'समझ गया', 'जारी रखें',
    'terima', 'setuju', 'izinkan', 'mengerti', '^oke', 'lanjutkan',
    '同意', '許可', '受け入れ', '承諾', '了解', 'わかりました', '分かりました',
    '동의', '수락', '허용', '확인', '알겠습니다',
    '接受', '允许', '允許', '好的', '知道了', '确定', '確定', '我明白',
  ]);

  // Yalnızca "kabul-dışı tek seçenek kapatmak mı?" anlamak için (asla tıklanmaz).
  const CLOSE = rx([
    'close', 'dismiss', 'kapat', 'cerrar', 'fechar', 'fermer', 'schließen', 'chiudi', 'закрыть',
    'إغلاق', 'बंद', 'tutup', '閉じる', '닫기', '关闭', '關閉', '^[x×✕✖]$',
  ]);

  // Bilinen CMP içinde 2. adım için: "ayarlar / tercihler / yönet".
  const SETTINGS = rx([
    'settings', 'preferences', 'customi', 'manage', 'more options', 'options', 'configure',
    'ayarlar', 'tercih', 'yönet', 'özelleştir', 'seçenek',
    'configur', 'preferencias', 'gestionar', 'personaliz', 'opciones', 'ajustes',
    'preferências', 'gerenciar', 'gerir', 'opções', 'definições',
    'paramètr', 'paramétrer', 'personnalis', 'gérer', 'préférences', 'réglages',
    'einstellung', 'anpassen', 'verwalten', 'präferenzen', 'optionen', 'individuell', 'konfigurieren',
    'impostazioni', 'personalizza', 'gestisci', 'preferenze', 'opzioni',
    'настро', 'управл', 'параметр',
    'إعدادات', 'الإعدادات', 'تخصيص', 'إدارة', 'التفضيلات', 'خيارات',
    'सेटिंग', 'प्राथमिकता', 'प्रबंधित', 'अनुकूलित', 'विकल्प',
    'pengaturan', 'kelola', 'preferensi', 'sesuaikan', 'opsi',
    '設定', '管理', 'カスタマイズ', 'オプション',
    '설정', '관리', '맞춤', '옵션',
    '设置', '自定义', '自訂', '偏好', '选项', '選項',
  ]);

  // Ayarlar panelinde seçimi kaydetmek için (toggle'lar kapatıldıktan sonra).
  const SAVE = rx([
    'save', 'confirm', 'submit', 'apply', 'kaydet', 'seçimi', 'seçimleri', 'uygula',
    'guardar', 'confirmar', 'aplicar', 'salvar', 'enregistrer', 'valider', 'confirmer', 'sauvegarder',
    'speichern', 'bestätigen', 'übernehmen', 'auswahl', 'salva', 'conferma', 'applica',
    'сохранить', 'подтвердить', 'применить', 'حفظ', 'تأكيد', 'सहेजें', 'सेव', 'पुष्टि',
    'simpan', 'konfirmasi', 'terapkan', '保存', '確認', '選択を', '저장', '선택', '确认', '儲存',
    // "seçimi kaydet / allow selection" (anahtarlar kapatıldıktan sonra = yalnızca gerekli)
    'selection', 'selected', 'sélection', 'selección', 'seleção', 'selezione', 'выбранн', 'المحدد',
    'चयन', 'pilihan', '選択', '所选', '选择',
  ]);
  // "Tümünü ..." anlamındaki kaydetme düğmeleri (ör. "Alle bestätigen") kabul demektir.
  const ALL = rx([
    '(^|[^a-z])all([^a-z]|$)', 'tüm', 'hepsi', 'todo', 'todas', 'tout', 'tous', 'alle', 'tutti', 'все',
    'всё', 'جميع', 'الكل', 'सभी', 'semua', 'すべて', '全て', '모두', '전체', '全部', '所有',
  ]);

  // Kapsayıcının çerez penceresi olduğunu gösteren kelimeler.
  const COOKIE_STRONG = rx([
    'cookie', 'çerez', 'kvkk', 'gdpr', 'rgpd', 'dsgvo', 'lgpd', 'ccpa', 'consent', 'consentimiento',
    'consentimento', 'consentement', 'einwilligung', 'consenso', 'куки', 'файлы cookie',
    'ملفات تعريف الارتباط', 'الكوكيز', 'كوكيز', 'कुकी', 'kuki', 'persetujuan', 'クッキー', '쿠키',
    'traceurs', 'tracking technolog',
  ]);
  const COOKIE_WEAK = rx([
    'privacy', 'gizlilik', 'kişisel veri', 'privacidad', 'privacidade', 'confidentialité',
    'datenschutz', 'конфиденциальн', 'персональных данных', 'الخصوصية', 'गोपनीयता', 'privasi',
    'プライバシー', '個人情報', '개인정보', '隐私', '隱私', '同意', '동의', 'موافقة', 'सहमति',
  ]);
  const COOKIE_ATTR = /cookie|consent|gdpr|cerez|kvkk|cmp|privacy/i;

  // Kapsayıcı adayları (ucuz seçici; metin taraması yok).
  const ATTR_CANDIDATES = ['cookie', 'consent', 'gdpr', 'cerez', 'kvkk']
    .flatMap((w) => [`[id*="${w}" i]`, `[class*="${w}" i]`])
    .concat('[aria-label*="cookie" i]', '[aria-label*="çerez" i]', '[aria-describedby*="cookie" i]')
    .join(',');
  const TRIGGER = ATTR_CANDIDATES + ',[id*="privacy" i],[class*="privacy" i],[id*="cmp" i],[class*="cmp" i],[role="dialog"],[aria-modal="true"],dialog';
  const CLICKABLE = 'button, a, [role="button"], input[type="button"], input[type="submit"], [onclick], [tabindex]:not([tabindex="-1"]), [class*="btn" i], [class*="button" i]';
  const INNER_CLICKABLE = 'button, a, [role="button"], input[type="button"], input[type="submit"]';

  // --- Bilinen CMP kuralları ------------------------------------------------
  // d: pencere (görünürse etkin)  r: reddet  s: ayarlar (2. adım)  sv: kaydet
  // p: ayarlar paneli (toggle'lar ve metin araması için)  h: gizleme seçicileri (CSS)
  // host: yalnızca bu alan adlarında  frame: yalnızca alt çerçevede  shadow: gölge DOM sahibi
  // up: kapsayıcı = en yakın sabit/diyalog atası  rt: r düğmesi metni de "reddet" demeli
  // kw: kapsayıcı metni çerez kelimesi içermeli  text:false metinle arama yapma
  // grace: reddet bulunamazsa gizlemeden önce bekleme (ms)  nohide: asla gizleme
  // nocount: bu çerçeve saymaz (üst çerçeve sayar)  vanish: pencere kaybolunca (iframe'deki betiğimiz
  // reddettiği için) üst çerçeve ele alınmış sayar
  const RULES = [
    { n: 'onetrust', d: '#onetrust-banner-sdk, #onetrust-pc-sdk',
      r: '#onetrust-reject-all-handler, #onetrust-pc-sdk .ot-pc-refuse-all-handler, .ot-pc-refuse-all-handler',
      s: '#onetrust-pc-btn-handler', sv: '#onetrust-pc-sdk .save-preference-btn-handler', p: '#onetrust-pc-sdk',
      h: '#onetrust-consent-sdk, #onetrust-banner-sdk, #onetrust-pc-sdk, .onetrust-pc-dark-filter' },
    { n: 'cookiebot', d: '#CybotCookiebotDialog',
      r: '#CybotCookiebotDialogBodyButtonDecline, #CybotCookiebotDialogBodyLevelButtonLevelOptinDeclineAll, #CybotCookiebotDialogBodyButtonDeclineAll',
      s: '#CybotCookiebotDialogBodyLevelButtonCustomize, #CybotCookiebotDialogNavDetails, #CybotCookiebotDialogBodyButtonDetails',
      sv: '#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowallSelection, #CybotCookiebotDialogBodyButtonAcceptSelected',
      p: '#CybotCookiebotDialog', h: '#CybotCookiebotDialog, #CybotCookiebotDialogBodyUnderlay' },
    { n: 'didomi', d: '#didomi-notice, #didomi-popup .didomi-popup-container, #didomi-host .didomi-popup-notice, #didomi-host .didomi-consent-popup-preferences',
      r: '#didomi-notice-disagree-button, .didomi-continue-without-agreeing, #didomi-popup .didomi-continue-without-agreeing',
      s: '#didomi-notice-learn-more-button', p: '#didomi-host',
      h: '#didomi-host, #didomi-popup, #didomi-notice, .didomi-popup-backdrop' },
    { n: 'quantcast', d: '#qc-cmp2-ui, .qc-cmp2-container #qc-cmp2-ui, .qc-cmp2-summary-buttons',
      r: '.qc-cmp2-summary-buttons button[mode="secondary"], .qc-cmp2-header-links button', rt: true,
      s: '.qc-cmp2-summary-buttons button[mode="secondary"]', p: '#qc-cmp2-ui',
      h: '.qc-cmp2-container, #qc-cmp2-container, #qc-cmp2-main' },
    { n: 'trustarc', d: '#truste-consent-track, #truste-consent-content, .truste_box_overlay, .truste_popframe, #consent_blackbar #truste-consent-buttons', vanish: true,
      r: '#truste-consent-required, .truste-consent-required, #truste-consent-button-reject',
      s: '#truste-show-consent',
      h: '#truste-consent-track, .truste_overlay, .truste_box_overlay, .truste_popframe, #consent_blackbar' },
    // TrustArc tercih penceresi (consent-pref.trustarc.com iframe'i)
    { n: 'trustarc-frame', host: /(^|\.)trustarc\.com$/, frame: true, nocount: true, d: 'body',
      r: '.rejectAll, #rejectAll, a.rejectAll', sv: '.submit, .pdynamicbutton .call', nohide: true },
    { n: 'usercentrics', shadow: '#usercentrics-root, #usercentrics-cmp-ui',
      d: '[data-testid="uc-accept-all-button"], [data-testid="uc-deny-all-button"], [data-testid="uc-more-button"], button[data-action-type="accept"], button[data-action-type="deny"], button#accept, button#deny',
      r: '[data-testid="uc-deny-all-button"], button[data-action-type="deny"], button#deny, button.deny',
      s: '[data-testid="uc-more-button"], button[data-action-type="more"], button#more',
      sv: '[data-testid="uc-save-button"], button[data-action-type="save"], button#save',
      h: '#usercentrics-root, #usercentrics-cmp-ui' },
    { n: 'cookieyes', d: '.cky-consent-container:not(.cky-hide), .cky-modal.cky-modal-open',
      r: '.cky-btn-reject', s: '.cky-btn-customize', sv: '.cky-btn-preferences', p: '.cky-modal',
      h: '.cky-consent-container, .cky-overlay, .cky-modal' },
    { n: 'cookielawinfo', d: '#cookie-law-info-bar, .cli-modal.cli-show',
      r: '#cookie_action_close_header_reject, [data-cli_action="reject"]',
      h: '#cookie-law-info-bar, .cli-modal-backdrop, .cli-modal' },
    { n: 'complianz', d: '.cmplz-cookiebanner:not(.cmplz-hidden), #cmplz-cookiebanner-container .cmplz-cookiebanner',
      r: '.cmplz-btn.cmplz-deny, .cmplz-deny', s: '.cmplz-btn.cmplz-view-preferences',
      sv: '.cmplz-btn.cmplz-save-preferences',
      h: '#cmplz-cookiebanner-container, .cmplz-cookiebanner, .cmplz-soft-cookiewall' },
    { n: 'osano', d: '.osano-cm-dialog:not(.osano-cm-dialog--hidden), .osano-cm-info-dialog--open',
      r: '.osano-cm-denyAll, .osano-cm-button--type_denyAll, .osano-cm-deny',
      s: '.osano-cm-manage, .osano-cm-button--type_manage', sv: '.osano-cm-button--type_save, .osano-cm-save',
      h: '.osano-cm-dialog, .osano-cm-info-dialog' },
    { n: 'cookieconsent', d: '.cc-window:not(.cc-invisible)', r: '.cc-deny', h: '.cc-window' },
    { n: 'iubenda', d: '#iubenda-cs-banner, #iubenda-iframe.iubenda-iframe-visible', p: '#iubenda-iframe',
      r: '.iubenda-cs-reject-btn, #iubenda-cs-banner .iubenda-cs-close-btn, #iubenda-iframe .iub-btn-reject',
      s: '.iubenda-cs-customize-btn', sv: '#iubenda-iframe #iubFooterBtn',
      h: '#iubenda-cs-banner, #iubenda-iframe' },
    { n: 'klaro', d: '.klaro .cookie-notice:not(.cookie-notice-hidden), .klaro .cookie-modal',
      r: '.klaro .cn-decline, .klaro .cm-btn-decline, .klaro .cm-btn-danger',
      h: '.klaro .cookie-notice, .klaro .cookie-modal' },
    { n: 'borlabs', d: '#BorlabsCookieBox ._brlbs-box, #BorlabsCookieBox [role="dialog"], .brlbs-cmpnt-dialog',
      r: '#BorlabsCookieBox [data-cookie-refuse], ._brlbs-refuse-btn a, a._brlbs-refuse, .brlbs-btn-accept-only-essential, .brlbs-cmpnt-dialog [data-borlabs-cookie-actions="reject"]',
      h: '#BorlabsCookieBox, #BorlabsCookieBoxWrap, .brlbs-cmpnt-container, ._brlbs-bg-dark' },
    { n: 'termly', d: '[data-tid="banner-decline"], [data-tid="banner-accept"]', up: true,
      r: '[data-tid="banner-decline"]', h: '#termly-code-snippet-support' },
    // Sourcepoint: iletinin kendisi ayrı bir iframe'de; reddet orada (alt çerçeve) aranır.
    { n: 'sourcepoint-frame', frame: true, nocount: true,
      d: '.message-container [class*="sp_choice_type"], [class*="sp_choice_type_"]',
      r: '.sp_choice_type_REJECT_ALL, .sp_choice_type_13', s: '.sp_choice_type_12',
      sv: '.sp_choice_type_SAVE_AND_EXIT', nohide: true },
    // Üst çerçevede yalnızca kap görünür; iframe reddedemezse bir süre sonra gizlenir.
    { n: 'sourcepoint', d: '[id^="sp_message_container_"]', text: false, grace: 8000, vanish: true,
      h: '[id^="sp_message_container_"]' },
    { n: 'google-consent', host: /^consent\.(google|youtube)\.[a-z.]+$/, d: 'body',
      r: 'form[action*="/save"]:has(input[name="set_eom"][value="true"]) button, form[action*="/save"]:has(input[name="set_eom"][value="true"]) input[type="submit"]',
      nohide: true, grace: 6000 },
    { n: 'google', host: /(^|\.)google\.[a-z.]+$/, d: '#W0wltc, #L2AGLb', up: true, r: '#W0wltc', rt: true },
    { n: 'youtube', host: /(^|\.)youtube\.com$/,
      d: 'ytd-consent-bump-v2-lightbox tp-yt-paper-dialog, ytm-consent-bump-v2-renderer',
      r: 'ytd-consent-bump-v2-lightbox .eom-buttons .eom-button-row:first-child ytd-button-renderer:first-child button', rt: true,
      h: 'ytd-consent-bump-v2-lightbox, ytm-consent-bump-v2-renderer, tp-yt-iron-overlay-backdrop' },
    { n: 'meta', host: /(^|\.)(facebook|instagram|messenger|threads)\.(com|net)$/,
      d: '[data-testid="cookie-policy-manage-dialog"], [data-cookiebanner], div[role="dialog"]', kw: true, up: true,
      r: '[data-cookiebanner="accept_only_essential_button"], [data-testid="cookie-policy-manage-dialog-decline-button"]' },
    { n: 'fundingchoices', d: '.fc-consent-root .fc-dialog-container, .fc-consent-root .fc-dialog',
      r: '.fc-cta-do-not-consent, .fc-button.fc-cta-do-not-consent', s: '.fc-cta-manage-options',
      sv: '.fc-confirm-choices', p: '.fc-consent-root', h: '.fc-consent-root, .fc-dialog-overlay' },
    { n: 'consentmanager', d: '#cmpbox, #cmpbox2',
      r: '#cmpbox .cmpboxbtnno, #cmpwelcomebtnno a, #cmpbox .cmpboxbtnreject', s: '#cmpbox .cmpboxbtncustom',
      sv: '#cmpbox .cmpboxbtnsave', p: '#cmpbox', h: '#cmpbox, #cmpbox2' },
    { n: 'axeptio', d: '#axeptio_overlay .axeptio_widget, #axeptio_overlay [class*="axeptio_widget"]',
      r: '#axeptio_btn_dismiss', h: '#axeptio_overlay' },
    { n: 'axeptio-shadow', shadow: '.axeptio_mount', d: '#axeptio_btn_dismiss, #axeptio_btn_acceptAll',
      r: '#axeptio_btn_dismiss', s: '#axeptio_btn_configure', h: '.axeptio_mount' },
    { n: 'cookiescript', d: '#cookiescript_injected', r: '#cookiescript_reject',
      h: '#cookiescript_injected, #cookiescript_injected_wrapper' },
    { n: 'civic', d: '#ccc-notify, #ccc-module, #ccc-overlay', r: '#ccc-notify-reject, #ccc-reject-settings',
      h: '#ccc, #ccc-overlay' },
    { n: 'moove', d: '#moove_gdpr_cookie_info_bar:not(.moove-gdpr-info-bar-hidden)',
      r: '.moove-gdpr-infobar-reject-btn', h: '#moove_gdpr_cookie_info_bar' },
    { n: 'cookienotice', d: '#cookie-notice.cookie-notice-visible, #cookie-notice.cn-animated',
      r: '#cn-refuse-cookie', h: '#cookie-notice' },
    { n: 'hubspot', d: '#hs-eu-cookie-confirmation', r: '#hs-eu-decline-button', h: '#hs-eu-cookie-confirmation' },
    { n: 'shopify', d: '#shopify-pc__banner, .shopify-pc__banner__dialog',
      r: '#shopify-pc__banner__btn-decline, .shopify-pc__banner__btn-decline', h: '#shopify-pc__banner' },
    { n: 'commandersact', d: '#tc-privacy-wrapper #footer_tc_privacy, #footer_tc_privacy, #popin_tc_privacy',
      r: '#footer_tc_privacy_button_2, #popin_tc_privacy_button_2, #footer_tc_privacy_button_3, #popin_tc_privacy_button_3', rt: true,
      h: '#tc-privacy-wrapper, #footer_tc_privacy, #popin_tc_privacy, #popin_tc_privacy_container_button' },
    { n: 'cookiefirst', d: '.cookiefirst-root [data-cookiefirst-widget], .cookiefirst-root',
      r: '[data-cookiefirst-action="reject"]', h: '.cookiefirst-root' },
    { n: 'cookieinformation', d: '#coiOverlay, #cookie-information-template-wrapper',
      r: '#declineButton, .coi-banner__decline, #coiOverlay .coi-banner__nextpage + button',
      rt: true, h: '#coiOverlay, #cookie-information-template-wrapper' },
    { n: 'ketch', d: '#lanyard_root [role="dialog"], #lanyard_root > div', kw: true, h: '#lanyard_root' },
    { n: 'evidon', d: '#_evidon_banner, #_evidon-barrier-wrapper',
      r: '#_evidon-decline-button, #evidon-banner-decline-button',
      h: '#_evidon_banner, #_evidon-barrier-wrapper, #evidon-prefdiag-overlay' },
    { n: 'wix', d: '[data-hook="consent-banner-root"]', r: '[data-hook="consent-banner-decline-button"]',
      h: '[data-hook="consent-banner-root"]' },
    { n: 'orestbida', d: '#cc-main .cm, #cc_div #cm',
      r: '#cc-main .cm__btn[data-role="necessary"], #cc_div #c-s-bn', rt: true,
      h: '#cc-main .cm, #cc-main .cm-wrapper, #cc-main .pm-wrapper, #cc_div #cm, #cc_div #cm-ov' },
    { n: 'ezoic', d: '#ez-cookie-dialog-wrapper', kw: true, h: '#ez-cookie-dialog-wrapper' },
  ];

  // --- Yardımcılar ----------------------------------------------------------
  function topHost() {
    try {
      return window.top.location.hostname;
    } catch {
      const origins = location.ancestorOrigins;
      if (origins && origins.length) {
        try { return new URL(origins[origins.length - 1]).hostname; } catch { /* yok say */ }
      }
      return location.hostname;
    }
  }
  const matchesHost = (host, entry) => host === entry || host.endsWith('.' + entry);

  function visible(el) {
    if (!el || !el.isConnected) return false;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  }
  // Pencere ekranda mı? (ekran dışına kaydırılarak "gizlenmiş" eski pencerelere dokunma)
  function onScreen(el) {
    if (!visible(el)) return false;
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  }
  function label(el) {
    let t = el.textContent;
    if (!t || !t.trim()) t = el.value || el.getAttribute('aria-label') || el.title || '';
    return norm(t);
  }
  const isReject = (t) => REJECT.test(t) && !PAY.test(t);
  const isAccept = (t) => !REJECT.test(t) && ACCEPT.test(t);
  const parentOf = (el) => el.parentElement || (el.getRootNode && el.getRootNode().host) || null;

  // Başka sayfaya giden bağlantılar (ör. "çerez politikası") tıklanmaz.
  function navigatesAway(el) {
    if (el.tagName !== 'A') return false;
    const href = el.getAttribute('href');
    if (!href || href[0] === '#' || /^javascript:/i.test(href)) return false;
    try {
      const u = new URL(href, location.href);
      return u.host !== location.host || u.pathname !== location.pathname || el.target === '_blank';
    } catch { return true; }
  }
  function disabled(el) {
    return el.disabled || el.getAttribute('aria-disabled') === 'true';
  }

  // Seçici listesindeki (sırayla) görünür ve etkin öğeler.
  function* allVisible(root, sel) {
    if (!sel) return;
    for (const part of sel.split(/,(?![^()]*\))/)) {
      let list;
      try { list = root.querySelectorAll(part.trim()); } catch { continue; }
      for (const el of list) if (visible(el) && !disabled(el)) yield el;
    }
  }
  function firstVisible(root, sel, ok) {
    for (const el of allVisible(root, sel)) if (!ok || ok(el)) return el;
    return null;
  }

  // İçinde aynı metne uyan daha küçük tıklanabilir varsa sarmalayıcıyı değil onu seç.
  function hasBetterChild(el, test) {
    for (const c of el.querySelectorAll(CLICKABLE)) {
      const t = label(c);
      if (t && test(t)) return true;
    }
    return false;
  }

  // Kapsam içinde metni desene uyan, görünür, kısa etiketli tıklanabilir öğe.
  // Reddet aranırken önce "tümünü reddet" gibi ALL içerenler (amaç başına "Reddet" yerine).
  function findByText(scopes, test) {
    if (test === isReject) return findText(scopes, (t) => isReject(t) && ALL.test(t)) || findText(scopes, isReject);
    return findText(scopes, test);
  }
  function findText(scopes, test) {
    for (const scope of scopes) {
      let list;
      try { list = scope.querySelectorAll(CLICKABLE); } catch { continue; }
      let n = 0;
      for (const el of list) {
        if (++n > 1500) break;
        const t = label(el);
        if (!t || t.length > 60 || !test(t)) continue;
        if (disabled(el) || navigatesAway(el) || !visible(el)) continue;
        if (hasBetterChild(el, test)) continue;
        return el;
      }
    }
    return null;
  }

  function click(el) {
    try {
      el.click();
      return true;
    } catch { return false; }
  }

  // --- CSS ve gizleme -------------------------------------------------------
  let styleEl = null;
  const cssRules = new Set();
  function addCss(rule) {
    if (cssRules.has(rule)) return;
    cssRules.add(rule);
    if (!styleEl) styleEl = document.createElement('style');
    styleEl.textContent = [...cssRules].join('\n');
    ensureStyle();
  }
  function ensureStyle() {
    if (styleEl && !styleEl.isConnected) (document.head || document.documentElement).appendChild(styleEl);
  }
  const hidden = new Set();
  function hideEl(el) {
    if (!el) return;
    hidden.add(el);
    try { if (el.tagName === 'DIALOG' && el.open && el.matches(':modal')) el.close(); } catch { /* yok say */ }
    el.style.setProperty('display', 'none', 'important');
  }
  function reapplyHidden() {
    for (const el of hidden) {
      if (!el.isConnected) { hidden.delete(el); continue; }
      if (el.style.getPropertyValue('display') !== 'none') el.style.setProperty('display', 'none', 'important');
    }
  }

  // Pencerenin bıraktığı kaydırma kilidini aç (overflow:hidden / body position:fixed).
  function unlockScroll() {
    const de = document.documentElement, b = document.body;
    if (!b) return;
    // Yalnızca bir pencereyi ele aldıktan sonra çağrılır; kilit büyük olasılıkla pencereye aitti.
    for (const el of [de, b]) {
      const cs = getComputedStyle(el);
      if (cs.overflowY === 'hidden' || cs.overflowY === 'clip') el.style.setProperty('overflow-y', 'auto', 'important');
      if (el === b && cs.position === 'fixed') {
        const top = parseInt(b.style.top, 10);
        b.style.setProperty('position', 'static', 'important');
        if (top < 0) { b.style.removeProperty('top'); window.scrollTo(0, -top); }
      }
    }
  }

  // --- Sayım ------------------------------------------------------------------
  let counted = false;
  function report() {
    if (counted) return;
    counted = true;
    try {
      const p = chrome.runtime.sendMessage({ type: 'count', kind: 'cookies', n: 1 });
      if (p && p.catch) p.catch(() => {});
    } catch { /* eklenti yenilendi */ }
  }

  // --- Genel (bilinmeyen) pencere tespiti -------------------------------------
  function isFixedLike(el) {
    if (el.tagName === 'DIALOG') return true;
    const role = el.getAttribute('role');
    if (role === 'dialog' || role === 'alertdialog' || el.getAttribute('aria-modal') === 'true') return true;
    const pos = getComputedStyle(el).position;
    return pos === 'fixed' || pos === 'sticky';
  }
  const textLen = (el) => (el.textContent || '').length;
  const attrOf = (el) => (el.id || '') + ' ' + (el.getAttribute('class') || '');

  // Bağlantı/düğme dışındaki düz metin: "Çerez ayarları" bağlantısı olan bir site başlığı
  // çerez penceresi sayılmasın diye anahtar kelime burada aranır.
  function prose(box) {
    let out = '';
    const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n && out.length < 8000; n = w.nextNode()) {
      const p = n.parentElement;
      if (!p || p.closest('a, button, [role="button"], script, style, noscript, label')) continue;
      out += n.data + ' ';
    }
    return norm(out);
  }

  let fixedCache = new WeakMap();
  function fixedLikeCached(el) {
    let v = fixedCache.get(el);
    if (v === undefined) { v = isFixedLike(el); fixedCache.set(el, v); }
    return v;
  }

  // Öğeden yukarı çıkarak çerez penceresi kapsayıcısını bul; yoksa null.
  // Sabit/diyalog bir kutu çerez penceresi sayılır mı?
  function qualify(box, attrEls) {
    const total = textLen(box);
    if (total > 7000 || total < 15) return null;
    const text = prose(box);
    if (text.length < 20) return null; // yalnızca düğmeler (ör. pencere içindeki yapışkan alt şerit)
    // id/class ipucu yalnızca kutunun büyük kısmını kapsayan öğede geçerli (küçük bir bağlantıda değil).
    const attrHit = attrEls.some((a) => box.contains(a) && textLen(a) >= total * 0.6);
    const strong = attrHit || COOKIE_STRONG.test(text);
    if (!strong && !COOKIE_WEAK.test(text)) return null;
    return { box, strong, text };
  }

  // Öğeden yukarı çıkarak çerez penceresi kapsayıcısını bul; yoksa null.
  // Uygun olan EN İÇTEKİ sabit/diyalog ata seçilir (pencere içindeki yapışkan düğme şeridi atlanır,
  // ama yapışkan bir site başlığının içindeki çerez şeridi başlığın kendisine genişletilmez).
  function bannerContainer(start) {
    const attrEls = [];
    let found = null;
    for (let el = start, depth = 0; el && depth < 25; depth++, el = parentOf(el)) {
      if (el === document.body || el === document.documentElement) break;
      if (textLen(el) > 7000) break;
      if (COOKIE_ATTR.test(attrOf(el))) attrEls.push(el);
      if (fixedLikeCached(el)) {
        found = qualify(el, attrEls);
        if (found) break;
      }
    }
    if (!found) return null;
    // Neredeyse aynı metni taşıyan sabit dış sarmalayıcıya genişlet (ör. tam ekran perde + kutu).
    const base = textLen(found.box);
    for (let up = parentOf(found.box), d = 0; up && d < 6; up = parentOf(up), d++) {
      if (up === document.body || up === document.documentElement) break;
      if (textLen(up) > base + 300) break;
      if (fixedLikeCached(up)) found.box = up;
    }
    return found;
  }

  // Kutuda kabul/kapat anlamına gelen kısa metinli bir öğe var mı? (div "düğmeler" dahil)
  function hasAcceptLike(box) {
    let n = 0;
    for (const el of box.querySelectorAll('button, a, [role="button"], input[type="button"], input[type="submit"], div, span, p, li, i')) {
      if (++n > 400) break;
      if (el.childElementCount > 2) continue;
      const t = label(el);
      if (t && t.length <= 30 && !isReject(t) && (ACCEPT.test(t) || CLOSE.test(t)) && visible(el)) return true;
    }
    return false;
  }

  // Gizlenen kutunun yanındaki tam ekran boş perdeyi de gizle.
  function hideBackdrops(box) {
    const parents = [parentOf(box)];
    const gp = parents[0] && parentOf(parents[0]);
    if (gp && parents[0] !== document.body) parents.push(gp);
    for (const p of parents) {
      if (!p) continue;
      for (const sib of p.children) {
        if (sib === box || sib.contains(box) || hidden.has(sib)) continue;
        if (sib.tagName === 'SCRIPT' || sib.tagName === 'STYLE') continue;
        if ((sib.textContent || '').trim().length > 3) continue;
        const cs = getComputedStyle(sib);
        if (cs.position !== 'fixed') continue;
        const r = sib.getBoundingClientRect();
        if (r.width >= innerWidth * 0.8 && r.height >= innerHeight * 0.8) hideEl(sib);
      }
    }
  }

  // Yalnızca DOM (stil/yerleşim hesabı yok) ön eleme: öğenin çevresindeki (≤7000 karakterlik
  // en büyük ata) metin ya da id/class çerez/onay/gizlilik diyor mu? Haber sitelerindeki yüzlerce
  // "Devamını oku / Kapat" bağlantısı burada elenir; getComputedStyle'a hiç ulaşmaz.
  let ctxCache = new WeakMap();
  function cookieContext(el) {
    let region = null;
    const path = [];
    for (let a = el, d = 0; a && d < 18; a = parentOf(a), d++) {
      if (a === document.body || a === document.documentElement) break;
      const known = ctxCache.get(a);
      if (known !== undefined) { for (const p of path) ctxCache.set(p, known); return known; }
      if (textLen(a) > 7000) break;
      path.push(a);
      if (COOKIE_ATTR.test(attrOf(a))) { for (const p of path) ctxCache.set(p, true); return true; }
      region = a;
    }
    const ok = !!region && (COOKIE_STRONG.test(norm(region.textContent)) || COOKIE_WEAK.test(norm(region.textContent)));
    for (const p of path) ctxCache.set(p, ok);
    return ok;
  }

  // Çok büyük sayfalarda baştaki ve sondaki öğeler (pencereler genelde body'nin başına/sonuna eklenir).
  function* headTail(list, head, tail) {
    const len = list.length;
    if (len <= head + tail) { for (let i = 0; i < len; i++) yield list[i]; return; }
    for (let i = 0; i < head; i++) yield list[i];
    for (let i = len - tail; i < len; i++) yield list[i];
  }

  let generic = null; // { phase, t, box }
  // hideOnly: hiçbir şeye tıklama, yalnızca gizle (reddettikten sonra açılan "kabul et ya da abone ol" duvarları).
  function runGeneric(hideOnly) {
    const root = document.body;
    if (!root) return false;
    fixedCache = new WeakMap();
    ctxCache = new WeakMap();
    const boxes = new Map();
    const consider = (el, kind) => {
      if (!cookieContext(el)) return;
      const c = bannerContainer(el);
      if (!c || !visible(el)) return;
      let e = boxes.get(c.box);
      if (!e) {
        if (!onScreen(c.box)) return;
        e = { ...c, reject: null, accept: false };
        boxes.set(c.box, e);
      }
      if (kind === 'reject' && !e.reject) e.reject = el;
      if (kind === 'accept') e.accept = true;
    };
    // 1) Aday düğmeler (ucuz eleme: textContent + kısa etiket + desen)
    for (const el of headTail(root.querySelectorAll(CLICKABLE), 1500, 3000)) {
      const t = label(el);
      if (!t || t.length > 60) continue;
      const rej = isReject(t);
      const acc = !rej && (ACCEPT.test(t) || CLOSE.test(t));
      if (!rej && !acc) continue;
      if (rej && (disabled(el) || navigatesAway(el) || hasBetterChild(el, isReject))) continue;
      consider(el, rej ? 'reject' : 'accept');
    }
    // 2) id/class'ı çerez diyen sabit kutular (düğmeleri <div> olanlar için)
    for (const el of headTail(root.querySelectorAll(ATTR_CANDIDATES), 60, 120)) {
      const c = bannerContainer(el);
      if (c && !boxes.has(c.box) && onScreen(c.box)) {
        boxes.set(c.box, { ...c, reject: null, accept: hasAcceptLike(c.box) });
      }
    }
    // Önce reddet düğmesi olan kutu
    for (const e of boxes.values()) {
      if (!e.reject || hideOnly) continue;
      if (!e.strong && !e.accept) continue; // yalnızca "gizlilik" diyen tek düğmeli kutu: emin değiliz
      if (click(e.reject)) {
        report();
        generic = { phase: 'rejected', t: Date.now(), box: e.box };
        return true;
      }
    }
    if (!IS_TOP) return false; // alt çerçevede gizlemek dış iframe'i kaldırmaz
    // Reddet yok: yalnızca kabul/kapat sunan, açıkça çerez penceresi olan kutuyu gizle (kabul ETME).
    for (const e of boxes.values()) {
      if (!e.strong || !e.accept || e.text.length < 30) continue;
      hideEl(e.box);
      hideBackdrops(e.box);
      report();
      generic = { phase: 'hidden', t: Date.now(), box: e.box };
      return true;
    }
    return hideOnly ? false : scanBlankFrames();
  }

  // Kaynaksız (about:blank / srcdoc) iframe'lerde içerik betiği çalışmaz; bazı CMP'ler (ör. AppConsent)
  // penceresini böyle bir iframe'e çizer. Aynı kökenli olduğundan belgesine buradan erişilebilir.
  function scanBlankFrames() {
    for (const f of document.querySelectorAll('iframe')) {
      const src = f.getAttribute('src');
      if (src && !/^\s*(about:|javascript:)/i.test(src)) continue; // kendi kopyamız orada çalışıyor
      // Önce yalnızca DOM denetimleri (yerleşim hesabı yok), sonra görünürlük.
      let doc = null;
      try { doc = f.contentDocument; } catch { doc = null; }
      if (!doc || !doc.body) continue;
      const total = textLen(doc.body);
      if (total < 30 || total > 7000) continue;
      const text = norm(doc.body.textContent);
      const strong = COOKIE_STRONG.test(text);
      if (!strong && !COOKIE_WEAK.test(text)) continue;
      if (!onScreen(f)) continue;
      const r = f.getBoundingClientRect();
      if (r.width < 250 || r.height < 100) continue;
      // Dış kutu: iframe'in sabit atası (yoksa iframe'in kendisi)
      let box = f;
      for (let a = f.parentElement, d = 0; a && a !== document.body && d < 8; a = a.parentElement, d++) {
        if (textLen(a) > 300) break; // iframe'in metni ataya dahil değil: sarmalayıcının kendi metni az olmalı
        if (isFixedLike(a)) box = a;
      }
      if (box === f && !isFixedLike(f) && !(f.parentElement && isFixedLike(f.parentElement))) continue;
      const rej = findByText([doc.body], isReject);
      if (rej && click(rej)) {
        report();
        generic = { phase: 'rejected', t: Date.now(), box };
        return true;
      }
      if (strong && IS_TOP && findByText([doc.body], isAccept)) {
        hideEl(box);
        hideBackdrops(box);
        report();
        generic = { phase: 'hidden', t: Date.now(), box };
        return true;
      }
    }
    return false;
  }

  // --- Bilinen CMP durum makinesi --------------------------------------------
  const states = new Map(); // kural -> { phase, t }

  function ruleRoots(rule) {
    if (!rule.shadow) return [document];
    const roots = [];
    for (const h of document.querySelectorAll(rule.shadow)) {
      let sr = h.shadowRoot;
      if (!sr) { try { sr = chrome.dom && chrome.dom.openOrClosedShadowRoot(h); } catch { sr = null; } }
      if (sr) roots.push(sr);
    }
    return roots;
  }

  function bannerOf(rule, roots) {
    for (const root of roots) {
      let list;
      try { list = root.querySelectorAll(rule.d); } catch { continue; }
      for (const el of list) {
        if (!onScreen(el)) continue;
        let box = el;
        if (rule.up) {
          box = null;
          for (let a = el, i = 0; a && i < 15; a = parentOf(a), i++) {
            if (a === document.body) break;
            if (isFixedLike(a)) { box = a; break; }
          }
          if (!box) continue;
        }
        if (rule.kw && !COOKIE_STRONG.test(norm((box.textContent || '').slice(0, 8000)))) continue;
        return box;
      }
    }
    return null;
  }

  // Kural kapsamındaki metin araması için kökler (pencere + panel / gölge kökü).
  function scopesOf(rule, roots, banner) {
    if (rule.shadow) return roots;
    if (rule.d === 'body' || rule.frame) return [document.body];
    const s = [banner];
    if (rule.p) for (const el of document.querySelectorAll(rule.p)) if (visible(el) && !s.includes(el)) s.push(el);
    return s;
  }

  function okReject(el, rule) {
    const t = label(el);
    if (rule.rt) return isReject(t);
    return !t || (!isAccept(t) && !PAY.test(t));
  }
  function findReject(rule, roots, scopes) {
    for (const root of roots) {
      const el = firstVisible(root, rule.r, (x) => okReject(x, rule));
      if (el) return el;
    }
    if (rule.text === false) return null;
    return findByText(scopes, isReject);
  }
  function findSettings(rule, roots, scopes) {
    // Yalnızca karar bekleyen bir pencerede (kabul düğmesi görünür) ayarlara gir; böylece
    // önceden verilmiş bir kararın "çerez ayarları" kısayoluna basıp onu ezmeyiz.
    if (!findByText(scopes, isAccept)) return null;
    for (const root of roots) {
      const el = firstVisible(root, rule.s, (x) => !isAccept(label(x)));
      if (el) return el;
    }
    if (rule.text === false) return null;
    return findByText(scopes, (t) => SETTINGS.test(t) && !isAccept(t) && !isReject(t));
  }
  // Kaydet düğmesi: "Tümüne izin ver / Alle bestätigen" gibi şeyler ASLA; "Seçimi kaydet / Allow selection"
  // (anahtarlar kapatıldıktan sonra) olur.
  const okSave = (t) => !t || (!ALL.test(t) && (!ACCEPT.test(t) || SAVE.test(t)));
  function findSave(rule, roots, scopes) {
    for (const root of roots) {
      const el = firstVisible(root, rule.sv, (x) => okSave(label(x)));
      if (el) return el;
    }
    if (rule.text === false) return null;
    return findByText(scopes, (t) => SAVE.test(t) && okSave(t));
  }
  // Kaydetmeden önce zorunlu olmayan açık anahtarları kapat.
  function uncheckAll(scopes) {
    for (const scope of scopes) {
      for (const el of scope.querySelectorAll('input[type="checkbox"]:checked:not(:disabled), [role="switch"][aria-checked="true"]:not([aria-disabled="true"]), [role="checkbox"][aria-checked="true"]:not([aria-disabled="true"])')) {
        click(el);
      }
    }
  }

  function hideRule(rule, roots, banner) {
    if (rule.nohide || !IS_TOP) return false;
    if (rule.h) {
      addCss(`${rule.h}{display:none!important;visibility:hidden!important}`);
      // Satır içi "display:... !important" kullanan CMP'ler için öğenin kendisine de uygula.
      for (const el of allVisible(document, rule.h)) hideEl(el);
    }
    if (rule.shadow) for (const h of document.querySelectorAll(rule.shadow)) hideEl(h);
    else if (banner && banner !== document.body) { hideEl(banner); hideBackdrops(banner); }
    return true;
  }

  let done = false;
  let doneAt = 0;

  function finishHandled() {
    if (done) return;
    done = true;
    doneAt = Date.now();
  }

  const count = (rule) => { if (!rule.nocount) report(); };

  // Bir kural için bir adım; kural etkinse true döner.
  function stepRule(rule) {
    const roots = ruleRoots(rule);
    if (!roots.length) { states.delete(rule); return false; }
    const banner = bannerOf(rule, roots);
    let st = states.get(rule);
    const now = Date.now();
    if (!banner) {
      if (!st) return false;
      // Ayarlar açılırken pencere bir an görünmez olabilir (geçiş animasyonu): biraz bekle.
      if (st.phase === 'settings' && now - st.t < 2500) return true;
      if (st.phase === 'rejected' || st.phase === 'saved' || (rule.vanish && st.phase !== 'gaveup')) {
        count(rule);
        finishHandled();
      }
      states.delete(rule);
      return false;
    }
    if (!st) { st = { phase: 'init', t: now }; states.set(rule, st); }
    const scopes = scopesOf(rule, roots, banner);
    const wait = now - st.t;

    if (st.phase === 'init' || st.phase === 'settings') {
      if (st.phase === 'settings' && wait < 600) return true;
      const rej = findReject(rule, roots, scopes);
      if (rej && click(rej)) { st.phase = 'rejected'; st.t = now; count(rule); return true; }
      if (st.phase === 'init') {
        const set = (rule.s || rule.text !== false) && findSettings(rule, roots, scopes);
        // Pencere birkaç tik görünür kalsın: reddet düğmesi geç çizilebilir.
        if (set && wait >= 700 && click(set)) { st.phase = 'settings'; st.t = now; return true; }
        if (wait >= (rule.grace || 2500)) {
          if (hideRule(rule, roots, banner)) { count(rule); finishHandled(); } else { st.phase = 'gaveup'; }
        }
        return true;
      }
      // settings: tümünü reddet yoksa anahtarları kapat ve kaydet
      const save = findSave(rule, roots, scopes);
      if (save) {
        uncheckAll(scopes);
        if (click(save)) { st.phase = 'saved'; st.t = now; count(rule); return true; }
      }
      if (wait > 3000) { if (hideRule(rule, roots, banner)) { count(rule); finishHandled(); } else st.phase = 'gaveup'; }
      return true;
    }
    if (st.phase === 'rejected') {
      if (wait < 1000) return true;
      // Reddettik ama panel açık kaldı (ör. Quantcast "Reject all" + "Save & exit")
      const save = findSave(rule, roots, scopes);
      if (save && click(save)) { st.phase = 'saved'; st.t = now; return true; }
      if (wait > 2500) { hideRule(rule, roots, banner); finishHandled(); }
      return true;
    }
    if (st.phase === 'saved') {
      if (wait < 1500) return true;
      hideRule(rule, roots, banner);
      finishHandled();
      return true;
    }
    return false; // gaveup
  }

  let ruleList = [];
  let detectSel = '';
  function prepareRules() {
    const host = location.hostname;
    ruleList = RULES.filter((r) => (!r.host || r.host.test(host)) && (!r.frame || !IS_TOP));
    detectSel = ruleList.map((r) => (r.shadow ? r.shadow : r.d)).join(',');
  }

  function onRuleError() { /* yok say */ }

  function runKnown() {
    let any;
    try { any = document.querySelector(detectSel); } catch { any = null; }
    if (!any && !states.size) return false;
    let active = false;
    for (const rule of ruleList) {
      try {
        if (stepRule(rule)) active = true;
      } catch (e) { onRuleError(rule, e); } // bir kuralın hatası diğerlerini durdurmasın
      if (done) return true;
    }
    return active;
  }

  // Yalnızca kaybolup YENİDEN beliren pencereyi gizle (kullanıcının sonradan açtığı
  // ayarlar paneline dokunmamak için kural başına önce "kayboldu" görülmeli).
  const seenGone = new Set();
  const PENDING_SEL = '#didomi-host, #onetrust-consent-sdk, #usercentrics-root, #usercentrics-cmp-ui, #qc-cmp2-container, .qc-cmp2-container, #CybotCookiebotDialog, #iubenda-cs-banner, .fc-consent-root, #cmpbox, #truste-consent-track, [id^="sp_message_container_"]';
  function pendingCmp() {
    try { return !!document.querySelector(PENDING_SEL); } catch { return false; }
  }

  function hideReappeared() {
    let any;
    try { any = document.querySelector(detectSel); } catch { any = null; }
    for (const rule of ruleList) {
      if (rule.nohide) continue;
      const roots = any ? ruleRoots(rule) : [];
      const banner = roots.length ? bannerOf(rule, roots) : null;
      if (!banner) seenGone.add(rule);
      else if (seenGone.has(rule)) hideRule(rule, roots, banner);
    }
  }

  // --- Döngü ------------------------------------------------------------------
  let observer = null;
  let timer = 0;
  let stopped = false;
  let genericBudget = 6;       // zamanlanmış genel taramalar
  let triggerBudget = 4;       // "çerez kokan düğüm eklendi" ile tetiklenenler
  let lastGenericAt = 0;
  let tailScanned = false;
  let genericPending = false;
  let triggerQueued = false;
  let loadAt = 0;
  const genericTimers = [];

  function schedule(ms) {
    if (stopped || timer) return;
    timer = setTimeout(tick, ms);
  }
  function stop() {
    stopped = true;
    if (observer) observer.disconnect();
    observer = null;
    clearTimeout(timer);
    genericTimers.forEach(clearTimeout);
  }

  function tick() {
    timer = 0;
    if (stopped) return;
    const now = Date.now();
    ensureStyle();
    reapplyHidden();

    if (done) {
      // Kısa kuyruk: bazı CMP'ler (ör. pay-or-ok) reddettikten sonra yeni bir pencere açar;
      // artık tıklamadan yalnızca gizle.
      if (IS_TOP) {
        try { hideReappeared(); } catch { /* yok say */ }
        if (!tailScanned && now - doneAt > 2500) {
          tailScanned = true;
          try { runGeneric(true); } catch { /* yok say */ }
        }
        unlockScroll();
      }
      if (now - doneAt > 8000) { reapplyHidden(); stop(); return; }
      schedule(700);
      return;
    }

    const deadline = loadAt ? loadAt + 20000 : T0 + 40000;
    const busy = generic || [...states.values()].some((s) => s.phase !== 'gaveup');
    // Bilinen bir CMP kabı DOM'da ama penceresi henüz açılmadıysa biraz daha bekle (en çok 45 sn).
    if (now > deadline && !busy && !(now < T0 + 45000 && pendingCmp())) { stop(); return; }
    if (now > T0 + 60000) { stop(); return; }

    let active = false;
    try { active = runKnown(); } catch { /* sayfa DOM'u değişti */ }

    if (!done && generic) {
      const g = generic;
      active = true;
      if (g.phase === 'rejected' && now - g.t > 1500) {
        if (onScreen(g.box)) { hideEl(g.box); hideBackdrops(g.box); }
        finishHandled();
      } else if (g.phase === 'hidden') {
        finishHandled();
      }
    } else if (!done && !active && genericPending && genericBudget > 0) {
      const big = IS_TOP || (innerWidth >= 300 && innerHeight >= 150);
      genericPending = false;
      if (big) {
        genericBudget--;
        lastGenericAt = now;
        try {
          if (runGeneric()) active = true;
        } catch { /* yok say */ }
      }
    }
    // Etkin pencere yoksa da saniyede bir ucuz seçici denetimi: bazı CMP'ler pencereyi DOM'a
    // önceden koyup sonradan yalnızca class/style ile gösterir (childList değişimi olmaz).
    schedule(done || active ? 500 : 1000);
  }

  function onMutations(records) {
    if (stopped) return;
    // Eklenen düğümler çerez kokuyorsa genel taramayı tetikle (seçici denetimi, metin taraması yok).
    if (!genericPending && !triggerQueued && triggerBudget > 0 && document.readyState !== 'loading') {
      let k = 0;
      let textChecks = 0;
      // Nötr sınıf adlı pencereler (ör. Türk sitelerinde "alt-bar") seçiciye takılmaz:
      // küçük bir öğe eklendiyse ve metninde "çerez/cookie..." geçiyorsa hemen tara.
      const smellsByText = (node) => {
        if (textChecks >= 30 || node.childElementCount > 60) return false;
        textChecks++;
        const text = node.textContent;
        return text.length >= 20 && text.length <= 4000 && COOKIE_STRONG.test(norm(text.slice(0, 1500)));
      };
      outer: for (const rec of records) {
        for (const node of rec.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (++k > 200) break outer;
          try {
            if (node.matches(TRIGGER) || (node.childElementCount && node.querySelector(TRIGGER)) || smellsByText(node)) {
              triggerBudget--;
              genericBudget++; // tetiklenen tarama zamanlanmış bütçeden yemesin
              // Son taramadan bu yana 0,6 sn geçmediyse tetiği yutma: süre dolunca tara.
              const wait = 600 - (Date.now() - lastGenericAt);
              if (wait <= 0) {
                genericPending = true;
              } else {
                triggerQueued = true;
                genericTimers.push(setTimeout(() => { triggerQueued = false; genericPending = true; schedule(0); }, wait));
              }
              break outer;
            }
          } catch { /* yok say */ }
        }
      }
    }
    schedule(genericPending ? 300 : 450);
  }

  function queueGeneric(ms) {
    genericTimers.push(setTimeout(() => { genericPending = true; schedule(0); }, ms));
  }

  function start() {
    prepareRules();
    observer = new MutationObserver(onMutations);
    observer.observe(document.documentElement, { childList: true, subtree: true });
    // Genel (metin) taraması en fazla birkaç kez: zamanlanmış + çerez kokan düğüm eklenince.
    for (const ms of [1500, 5000, 11000, 19000]) queueGeneric(ms);
    const onReady = () => { queueGeneric(600); };
    const onLoad = () => {
      loadAt = Date.now();
      queueGeneric(1200);
      schedule(0);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onReady, { once: true });
    else onReady();
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
    schedule(0);
  }

  chrome.storage.local.get({ enabled: true, cookies: true, allowlist: [], pauses: {} }, (s) => {
    if (!s || !s.enabled || !s.cookies) return;
    const host = topHost().replace(/^www\./, '');
    if ((s.allowlist || []).some((e) => matchesHost(host, e))) return;
    // Süreli durdurulan siteler ("1 saat durdur", "Site bozuk mu?")
    const now = Date.now();
    if (Object.entries(s.pauses || {}).some(([e, until]) => until > now && matchesHost(host, e))) return;
    start();
  });
})();
