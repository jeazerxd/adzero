# AdZero — Fiche de la boutique (Français)

Copiez chaque bloc dans le champ correspondant du tableau de bord développeur du Chrome Web Store / de Microsoft Partner Center.

---

## Titre (nom dans la boutique)

```
AdZero – Bloqueur de pub pour YouTube et Web
```

> Le titre de la boutique vient du champ `name` du manifest (`__MSG_ext_name__` → `_locales/fr/messages.json`), rédigé avec l'expression que les gens recherchent vraiment. La barre d'outils affiche le nom court `AdZero` (`short_name`). Pour le modifier : `tools/locales/fr.json` → `ext_name`, puis `node tools/build-locales.mjs`.

## Description courte (132 caractères maximum)

```
Bloqueur de pub gratuit pour YouTube et tous les sites. Bloque pubs, traqueurs et bandeaux cookies et saute les sponsors.
```

(121 caractères. Identique à `ext_desc` du manifest, que la boutique utilise.)

## Catégorie

- **Chrome Web Store :** Privacy & Security
- **Edge Add-ons :** Productivity

## Images (à importer dans cet ordre)

| # | Fichier | Pourquoi cet ordre |
|---|---|---|
| 1 | `images/screenshot-1-youtube-fr.png` | La recherche n° 1 : YouTube sans pub. La première image est celle qui attire le plus l'attention. |
| 2 | `images/screenshot-2-popup-fr.png` | Blocage des pubs et des traqueurs sur tous les sites, compteurs en direct |
| 3 | `images/screenshot-3-cookies-fr.png` | Refus des bandeaux cookies (absent chez la plupart des concurrents) |
| 4 | `images/screenshot-4-report-fr.png` | Rapport mensuel |
| 5 | `images/screenshot-5-options-fr.png` | Thèmes, 14 langues, mode concentration |
| Petite vignette promo | `images/promo-small-440x280-fr.png` | Carte affichée dans les listes de la boutique |
| Bannière | `images/promo-marquee-1400x560-fr.png` | Utilisée si l'extension est mise en avant |

Pour régénérer les images : `node tools/store-assets.mjs --lang fr`

---

## Description détaillée

```
AdZero est un bloqueur de pub pour YouTube gratuit et léger, qui fonctionne aussi sur tous les sites web. Il bloque les publicités, les traqueurs qui vous suivent de site en site et les bandeaux de consentement aux cookies ; sur YouTube, il masque les pubs vidéo, saute les segments sponsorisés et fait réapparaître le nombre de « Je n'aime pas » masqué. Pas de compte, aucune collecte de données, pas de fenêtres « Passez à Premium ».

▶️ BLOQUEUR DE PUB YOUTUBE
• Les pubs vidéo sont coupées, masquées et sautées automatiquement
• Les cartes publicitaires de l'accueil, de la recherche et des recommandations sont supprimées, sans laisser de trous
• Masque l'avertissement « Les bloqueurs de publicités ne sont pas autorisés sur YouTube »
• Saut des sponsors : saute les segments sponsorisés, l'autopromotion et les rappels « n'oubliez pas de vous abonner » dans les vidéos, avec un bouton « Annuler ». Utilise les données de la communauté SponsorBlock. Désactivé par défaut
• Nombre de « Je n'aime pas » : affiche le nombre de « Je n'aime pas » que YouTube masque (estimation de Return YouTube Dislike)
• Mode concentration : masquez les Shorts, les commentaires, les suggestions de fin de vidéo ou tout le fil d'accueil — uniquement ce que vous choisissez

🛡️ BLOCAGE DES PUBS ET DES TRAQUEURS SUR TOUS LES SITES
• Utilise les listes de filtres EasyList et EasyPrivacy, utilisées par des millions de personnes, ainsi que les règles propres à AdZero
• Les listes de filtres se mettent à jour toutes seules chaque semaine, sans attendre une mise à jour de l'extension
• Masque les encarts publicitaires et referme les espaces vides qu'ils laissent
• Bloque les scripts de pistage comme Google Analytics, Facebook Pixel et Yandex Metrica
• Repose sur le moteur de blocage natif et rapide du navigateur (Manifest V3) : les pages se chargent plus vite et consomment moins de données

🍪 BLOQUEUR DE BANDEAUX COOKIES
• Clique automatiquement sur « Refuser » dans plus de 40 outils de consentement, dont OneTrust, Cookiebot, Didomi et Usercentrics
• Les bandeaux qui ne proposent que « Accepter » sont masqués sans rien accepter. AdZero ne donne jamais votre consentement à votre place

🎯 VOUS GARDEZ LE CONTRÔLE
• « Masquer un élément » : cliquez sur n'importe quel élément gênant d'une page et il disparaît pour de bon
• Mettez AdZero en pause sur un site pendant 1 heure ou en permanence ; si un site s'affiche mal, réglez-le en un clic avec « Site cassé ? »
• Compteurs en direct : éléments bloqués aujourd'hui, sur cette page et au total, plus le temps que vous n'avez pas passé à regarder des pubs
• Rapport mensuel à partager
• Thème sombre, clair ou système, avec quatre couleurs d'accent
• Exportez/importez vos réglages ou synchronisez-les avec votre compte Chrome
• 14 langues : Français, English, Türkçe, Español, Português, Deutsch, Italiano, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 한국어, 简体中文

🔒 LA VIE PRIVÉE D'ABORD
• AdZero ne collecte aucune donnée personnelle : pas de compte, pas d'analytics, pas de télémétrie
• Vos réglages et compteurs restent dans votre navigateur, sur votre appareil
• Nous n'acceptons jamais d'argent des régies publicitaires pour afficher des « publicités acceptables »
• Pour les segments sponsorisés, seul un préfixe de hachage de 4 caractères est envoyé à SponsorBlock — jamais l'identifiant de la vidéo

❓ FAQ
Comment bloquer les pubs sur YouTube ?
Installez AdZero, c'est tout. Les pubs vidéo de YouTube sont masquées et sautées automatiquement.

Pourquoi certaines vidéos font-elles encore patienter quelques secondes ?
YouTube impose désormais la durée des pubs depuis ses propres serveurs et peut retenir une vidéo un moment quand une pub est sautée. Pendant ce temps, AdZero affiche un écran « Publicité masquée » au lieu de lire la pub et son son. Les vidéos sans pub s'ouvrent à vitesse normale.

Fonctionne-t-il dans Edge, Brave ou Opera ?
Oui, il fonctionne dans Chrome et dans les autres navigateurs basés sur Chromium.

Est-ce gratuit ?
Oui, entièrement. Si vous l'aimez, vous pouvez offrir un café au développeur depuis le menu ☕

Que faire si un site ne fonctionne plus ?
Cliquez sur « Site cassé ? » dans le menu : AdZero se met en pause sur ce site pendant une heure et recharge la page.

ℹ️ BON À SAVOIR
• YouTube modifie souvent son système publicitaire ; si une pub passe, une mise à jour corrige généralement le problème rapidement
• Les nombres de « Je n'aime pas » sont des estimations du projet Return YouTube Dislike
• Le « temps gagné » est une estimation (environ 15 secondes par pub YouTube, plus la durée des sponsors sautés)
• Données de sponsors © contributeurs de SponsorBlock, CC BY-NC-SA 4.0. Listes de filtres par les auteurs d'EasyList (easylist.to, GPLv3 / CC BY-SA 3.0)
• YouTube est une marque de Google LLC. AdZero n'est ni affilié à YouTube ou Google, ni approuvé par eux.
```

---

## Onglet Confidentialité et justification des autorisations

L'équipe de vérification lit ces champs en anglais. Utilisez telle quelle la section **Privacy tab** de `listing-en.md`.

---

## Champs supplémentaires Edge Add-ons

- **Termes de recherche** (7 maximum, chacun ≤ 30 caractères, 21 mots au total) :
  `bloqueur de pub`, `bloqueur de pub youtube`, `adblock`, `bloqueur de publicité`, `anti pub youtube`, `refuser les cookies`, `sponsorblock`
