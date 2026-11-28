# AdZero — Ficha de la tienda (Español)

Copia cada bloque en el campo correspondiente del panel de desarrollador de Chrome Web Store / Microsoft Partner Center.

---

## Título (nombre en la tienda)

```
AdZero – Bloqueador de anuncios web y YouTube
```

> El título de la tienda sale del campo `name` del manifest (`__MSG_ext_name__` → `_locales/es/messages.json`), escrito con la frase que la gente busca de verdad. En la barra de herramientas se ve el nombre corto `AdZero` (`short_name`). Para cambiarlo: `tools/locales/es.json` → `ext_name` y luego `node tools/build-locales.mjs`.

## Descripción breve (máximo 132 caracteres)

```
Bloqueador de anuncios gratis para YouTube y todas las webs. Bloquea anuncios, rastreadores y avisos de cookies y salta patrocinios.
```

(132 caracteres. Es la misma que `ext_desc` del manifest; la tienda la toma de ahí.)

## Categoría

- **Chrome Web Store:** Privacy & Security
- **Edge Add-ons:** Productivity

## Imágenes (súbelas en este orden)

| # | Archivo | Por qué en este orden |
|---|---|---|
| 1 | `images/screenshot-1-youtube-es.png` | La búsqueda principal: YouTube sin anuncios. La primera imagen es la que más se mira. |
| 2 | `images/screenshot-2-popup-es.png` | Bloqueo de anuncios y rastreadores en todas las webs, contadores en directo |
| 3 | `images/screenshot-3-cookies-es.png` | Rechazo de avisos de cookies (la mayoría de la competencia no lo tiene) |
| 4 | `images/screenshot-4-report-es.png` | Informe mensual |
| 5 | `images/screenshot-5-options-es.png` | Temas, 14 idiomas, modo concentración |
| Promoción pequeña | `images/promo-small-440x280-es.png` | Tarjeta que aparece en las listas de la tienda |
| Marquesina | `images/promo-marquee-1400x560-es.png` | Se usa si la extensión aparece destacada |

Para regenerar las imágenes: `node tools/store-assets.mjs --lang es`

---

## Descripción detallada

```
AdZero es un bloqueador de anuncios para YouTube gratuito y ligero que también funciona en todas las webs. Bloquea los anuncios, los rastreadores que te siguen de una web a otra y los avisos de consentimiento de cookies; en YouTube oculta los anuncios de vídeo, salta los segmentos patrocinados y recupera el contador de "No me gusta" oculto. Sin cuenta, sin recopilación de datos y sin ventanas de "Hazte Premium".

▶️ BLOQUEADOR DE ANUNCIOS PARA YOUTUBE
• Los anuncios de vídeo se silencian, se ocultan y se saltan automáticamente
• Se eliminan las tarjetas de anuncios de la página de inicio, la búsqueda y las recomendaciones, sin dejar huecos vacíos
• Oculta el aviso "No se permiten bloqueadores de anuncios en YouTube"
• Saltar patrocinios: salta los segmentos patrocinados, la autopromoción y los recordatorios de "no olvides suscribirte" dentro de los vídeos, con un botón "Deshacer". Usa los datos de la comunidad SponsorBlock. Desactivado de forma predeterminada
• Contador de "No me gusta": muestra el número de "No me gusta" que YouTube oculta (estimación de Return YouTube Dislike)
• Modo concentración: oculta los Shorts, los comentarios, las sugerencias del final del vídeo o todo el feed de inicio; solo lo que tú elijas

🛡️ BLOQUEO DE ANUNCIOS Y RASTREADORES EN TODAS LAS WEBS
• Usa las listas de filtros EasyList y EasyPrivacy, en las que confían millones de personas, además de las reglas propias de AdZero
• Las listas de filtros se actualizan solas cada semana, sin esperar a una actualización de la extensión
• Oculta los recuadros de anuncios y cierra los huecos que dejan
• Detiene scripts de seguimiento como Google Analytics, Facebook Pixel y Yandex Metrica
• Basado en el motor de bloqueo nativo y rápido del navegador (Manifest V3): las páginas cargan antes y consumen menos datos

🍪 BLOQUEADOR DE AVISOS DE COOKIES
• Pulsa "Rechazar" automáticamente en más de 40 herramientas de consentimiento, como OneTrust, Cookiebot, Didomi y Usercentrics
• Los avisos que solo ofrecen "Aceptar" se ocultan sin aceptar nada. AdZero nunca da su consentimiento en tu nombre

🎯 TÚ TIENES EL CONTROL
• "Ocultar un elemento": haz clic en cualquier cosa molesta de una página y desaparecerá para siempre
• Pausa AdZero en un sitio durante 1 hora o siempre; si un sitio se ve mal, arréglalo con un clic en "¿El sitio falla?"
• Contadores en directo: bloqueados hoy, en esta página y en total, y el tiempo que no has pasado viendo anuncios
• Informe mensual para compartir
• Tema oscuro, claro o del sistema, con cuatro colores de acento
• Exporta e importa tus ajustes o sincronízalos con tu cuenta de Chrome
• 14 idiomas: Español, English, Türkçe, Português, Français, Deutsch, Italiano, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 한국어, 简体中文

🔒 PRIVACIDAD ANTE TODO
• AdZero no recopila datos personales: ni cuentas, ni analíticas, ni telemetría
• Los ajustes y los contadores se quedan en tu navegador, en tu dispositivo
• Nunca aceptamos dinero de empresas publicitarias para mostrar "anuncios aceptables"
• Para los segmentos patrocinados solo se envía a SponsorBlock un prefijo de hash de 4 caracteres, nunca el ID del vídeo

❓ PREGUNTAS FRECUENTES
¿Cómo bloqueo los anuncios de YouTube?
Instala AdZero y listo. Los anuncios de vídeo de YouTube se ocultan y se saltan automáticamente.

¿Por qué algunos vídeos siguen esperando unos segundos?
YouTube ahora impone la duración de los anuncios desde sus propios servidores y puede retener un vídeo durante un rato cuando se salta un anuncio. Mientras tanto, AdZero muestra una pantalla de "Anuncio oculto" en lugar de reproducir el anuncio y su sonido. Los vídeos sin anuncios se abren a velocidad normal.

¿Funciona en Edge, Brave u Opera?
Sí: funciona en Chrome y en otros navegadores basados en Chromium.

¿Es gratis?
Sí, totalmente. Si te gusta, puedes invitar al desarrollador a un café desde el menú ☕

¿Qué hago si un sitio deja de funcionar?
Haz clic en "¿El sitio falla?" en el menú: AdZero se pausa en ese sitio durante una hora y recarga la página.

ℹ️ CONVIENE SABER
• YouTube cambia a menudo su sistema de anuncios; si se cuela algún anuncio, normalmente una actualización lo soluciona pronto
• Los contadores de "No me gusta" son estimaciones del proyecto Return YouTube Dislike
• El "tiempo ahorrado" es una estimación (unos 15 segundos por anuncio de YouTube más el tiempo de patrocinios saltados)
• Datos de patrocinios © colaboradores de SponsorBlock, CC BY-NC-SA 4.0. Listas de filtros de los autores de EasyList (easylist.to, GPLv3 / CC BY-SA 3.0)
• YouTube es una marca comercial de Google LLC. AdZero no está afiliado a YouTube ni a Google, ni cuenta con su respaldo.
```

---

## Pestaña de privacidad y justificación de permisos

El equipo de revisión lee estos campos en inglés. Usa tal cual la sección **Privacy tab** de `listing-en.md`.

---

## Campos extra de Edge Add-ons

- **Términos de búsqueda** (máximo 7, cada uno ≤ 30 caracteres, 21 palabras en total):
  `bloqueador de anuncios`, `bloqueador de anuncios youtube`, `adblock`, `bloquear anuncios youtube`, `bloqueador de cookies`, `quitar anuncios youtube`, `sponsorblock`
