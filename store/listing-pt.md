# AdZero — Página da loja (Português do Brasil)

Copie cada bloco para o campo correspondente do Painel do desenvolvedor da Chrome Web Store / Microsoft Partner Center.

---

## Título (nome na loja)

```
AdZero – Bloqueador de anúncios web e YouTube
```

> O título da loja vem do campo `name` do manifest (`__MSG_ext_name__` → `_locales/pt/messages.json`), escrito com a expressão que as pessoas realmente pesquisam. Na barra de ferramentas aparece o nome curto `AdZero` (`short_name`). Para alterar: `tools/locales/pt.json` → `ext_name` e depois `node tools/build-locales.mjs`.

## Descrição curta (máximo de 132 caracteres)

```
Bloqueador de anúncios grátis para YouTube e todos os sites. Bloqueia anúncios, rastreadores e avisos de cookies e pula patrocínios.
```

(132 caracteres. É igual ao `ext_desc` do manifest; a loja usa esse texto.)

## Categoria

- **Chrome Web Store:** Privacy & Security
- **Edge Add-ons:** Productivity

## Imagens (envie nesta ordem)

| # | Arquivo | Por que nesta ordem |
|---|---|---|
| 1 | `images/screenshot-1-youtube-pt.png` | A busca mais comum: YouTube sem anúncios. A primeira imagem é a que mais chama atenção. |
| 2 | `images/screenshot-2-popup-pt.png` | Bloqueio de anúncios e rastreadores em todos os sites, contadores ao vivo |
| 3 | `images/screenshot-3-cookies-pt.png` | Recusa de avisos de cookies (a maioria dos concorrentes não tem) |
| 4 | `images/screenshot-4-report-pt.png` | Relatório mensal |
| 5 | `images/screenshot-5-options-pt.png` | Temas, 14 idiomas, modo foco |
| Bloco promocional pequeno | `images/promo-small-440x280-pt.png` | Cartão exibido nas listas da loja |
| Banner grande | `images/promo-marquee-1400x560-pt.png` | Usado se a extensão for destacada |

Para gerar as imagens de novo: `node tools/store-assets.mjs --lang pt`

---

## Descrição detalhada

```
AdZero é um bloqueador de anúncios para YouTube gratuito e leve que também funciona em todos os sites. Ele bloqueia anúncios, os rastreadores que seguem você de site em site e os avisos de consentimento de cookies; no YouTube, esconde os anúncios em vídeo, pula os trechos patrocinados e traz de volta a contagem de "Não gostei" que ficou oculta. Sem conta, sem coleta de dados e sem pop-ups de "Seja Premium".

▶️ BLOQUEADOR DE ANÚNCIOS PARA YOUTUBE
• Os anúncios em vídeo são silenciados, escondidos e pulados automaticamente
• Os cards de anúncio da página inicial, da busca e das recomendações são removidos, sem deixar espaços vazios
• Esconde o aviso "Bloqueadores de anúncios não são permitidos no YouTube"
• Pular patrocínios: pula trechos patrocinados, autopromoção e lembretes de "não se esqueça de se inscrever" dentro dos vídeos, com um botão "Desfazer". Usa os dados da comunidade SponsorBlock. Desativado por padrão
• Contagem de "Não gostei": mostra o número de "Não gostei" que o YouTube esconde (estimativa do Return YouTube Dislike)
• Modo foco: esconda os Shorts, os comentários, as sugestões do fim do vídeo ou todo o feed da página inicial — só o que você escolher

🛡️ BLOQUEIO DE ANÚNCIOS E RASTREADORES EM TODOS OS SITES
• Usa as listas de filtros EasyList e EasyPrivacy, confiadas por milhões de pessoas, além das regras próprias do AdZero
• As listas de filtros se atualizam sozinhas toda semana, sem esperar uma atualização da extensão
• Esconde as caixas de anúncio e fecha os espaços vazios que elas deixam
• Bloqueia scripts de rastreamento como Google Analytics, Facebook Pixel e Yandex Metrica
• Usa o mecanismo de bloqueio nativo e rápido do navegador (Manifest V3): as páginas carregam mais rápido e gastam menos dados

🍪 BLOQUEADOR DE AVISOS DE COOKIES
• Clica em "Rejeitar" automaticamente em mais de 40 ferramentas de consentimento, como OneTrust, Cookiebot, Didomi e Usercentrics
• Avisos que só oferecem "Aceitar" são escondidos sem aceitar nada. O AdZero nunca dá consentimento em seu nome

🎯 VOCÊ NO CONTROLE
• "Ocultar um elemento": clique em qualquer coisa irritante na página e ela some de vez
• Pause o AdZero em um site por 1 hora ou para sempre; se um site parecer quebrado, resolva com um clique em "Site com problema?"
• Contadores ao vivo: bloqueados hoje, nesta página e no total, além do tempo que você deixou de passar vendo anúncios
• Relatório mensal para compartilhar
• Tema escuro, claro ou do sistema, com quatro cores de destaque
• Exporte/importe suas configurações ou sincronize com sua conta do Chrome
• 14 idiomas: Português, English, Türkçe, Español, Français, Deutsch, Italiano, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 한국어, 简体中文

🔒 PRIVACIDADE EM PRIMEIRO LUGAR
• O AdZero não coleta nenhum dado pessoal: sem contas, sem análises, sem telemetria
• Configurações e contadores ficam no seu navegador, no seu dispositivo
• Nunca aceitamos dinheiro de empresas de publicidade para mostrar "anúncios aceitáveis"
• Para os trechos patrocinados, só um prefixo de hash de 4 caracteres é enviado ao SponsorBlock — nunca o ID do vídeo

❓ PERGUNTAS FREQUENTES
Como bloquear anúncios do YouTube?
Instale o AdZero e pronto. Os anúncios em vídeo do YouTube são escondidos e pulados automaticamente.

Por que alguns vídeos ainda esperam alguns segundos?
O YouTube agora controla a duração do anúncio nos próprios servidores e pode segurar um vídeo por um tempo quando um anúncio é pulado. Durante esse tempo, o AdZero mostra uma tela de "Anúncio oculto" em vez de exibir o anúncio e tocar o som dele. Vídeos sem anúncios abrem na velocidade normal.

Funciona no Edge, Brave ou Opera?
Sim — funciona no Chrome e em outros navegadores baseados em Chromium.

É grátis?
Sim, totalmente. Se você gostar, pode pagar um café para o desenvolvedor pelo menu ☕

E se um site quebrar?
Clique em "Site com problema?" no menu: o AdZero pausa naquele site por uma hora e recarrega a página.

ℹ️ BOM SABER
• O YouTube muda o sistema de anúncios com frequência; se algum anúncio passar, normalmente uma atualização resolve logo
• As contagens de "Não gostei" são estimativas do projeto Return YouTube Dislike
• O "tempo economizado" é uma estimativa (cerca de 15 segundos por anúncio do YouTube mais o tempo de patrocínios pulados)
• Dados de patrocínio © colaboradores do SponsorBlock, CC BY-NC-SA 4.0. Listas de filtros pelos autores do EasyList (easylist.to, GPLv3 / CC BY-SA 3.0)
• YouTube é uma marca comercial da Google LLC. O AdZero não é afiliado nem endossado pelo YouTube ou pelo Google.
```

---

## Aba de privacidade e justificativas de permissões

A equipe de revisão lê esses campos em inglês. Use a seção **Privacy tab** do `listing-en.md` exatamente como está.

---

## Campos extras do Edge Add-ons

- **Termos de pesquisa** (máximo 7, cada um ≤ 30 caracteres, 21 palavras no total):
  `bloqueador de anúncios`, `bloqueador de anúncios youtube`, `adblock`, `bloquear anúncios youtube`, `youtube sem anúncios`, `bloqueador de cookies`, `sponsorblock`
