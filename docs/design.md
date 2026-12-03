# Design — Radar Brasil

Documentação completa de todas as decisões e evoluções de design da plataforma.
**Regra:** qualquer alteração visual, de componente ou de UX deve ser registrada neste arquivo antes do commit.

---

## Feat: aviso de cookies LGPD (2026-12-03)

- Cartão navy `#101d4f` fixo no canto inferior esquerdo (`left/bottom: 24px`, `max-width: 400px`, `z-index: 1060`), longe do botão do assistente no canto direito; no celular (`<=768px`) ocupa a largura toda a 12px das bordas, botões dividem a linha
- Botões em pílula (`border-radius: 999px`, `min-height: 44px`): "Aceitar" branco com texto navy, "Recusar" vazado com borda branca, mesmo peso visual (recusar não fica escondido, exigência de consentimento livre)
- Link "Preferências de cookies" no rodapé (desktop, ao lado do copyright) e no rodapé do assistente (único lugar visível no celular, onde o rodapé do site é oculto)
- CSS em `base.css` (v=29), classes `.rb-cookies*` e `.rb-footer-cookies`

## Feat: seção do relatório "Panorama do Federalismo Climático Brasileiro" na Landing (2026-11-24)

- Pedido do time: chamada pro relatório no fim da Landing, abaixo de "Eixos de avaliação do Radar", com o texto "Acesse o relatório do Radar Brasil e conheça o PANORAMA DO FEDERALISMO CLIMÁTICO BRASILEIRO."
- Seção com fundo branco e divisória fina no topo, separando-a dos eixos. A pedido do usuário, a Landing inteira ficou branca: o cinza `#f7f9fc` da seção "linha de frente" também foi removido (testado cinza no relatório e descartado); card navy `#101d4f` (mesma cor dos cards de eixo logo acima) com anéis concêntricos ciano `#3fe0f0` nos cantos via `repeating-radial-gradient` em `::before/::after` — eco direto dos anéis da capa do PDF, sem imagem extra
- Capa real do PDF (`static/img/relatorio-panorama-capa.jpg`, 910×1287, 134 KB, `loading="lazy"`) à esquerda, girada -3° com sombra; endireita e sobe 6px no hover do card (desligado com `prefers-reduced-motion`)
- Texto: sobretítulo DM Mono "Relatório · Versão 2025", frase em Sora 600 branca e o nome do relatório em Sora 800 ciano, caixa alta (mesmo tratamento da capa); linha de meta "PDF · 32 páginas · 4,2 MB" (+ "Documento em português" em EN/ES)
- Botões pílula: "Ler o relatório" (ciano sólido, abre em nova aba, aviso de nova aba só pra leitor de tela) e "Baixar PDF" (contorno branco, atributo `download`); alvo de 46px, `focus-visible` com contorno branco
- Responsivo: `<=860px` empilha (capa 200px centralizada, texto centralizado); `<=580px` capa 160px e botões em largura cheia. Conferido com Playwright em 1440/1100/390px, PT/EN/ES, sem rolagem horizontal
- PDF original (94 MB, 4 fotos sem compressão + dados de edição do Illustrator em cada página) otimizado para 4,2 MB: fotos recomprimidas em JPEG ~2000px e `PieceInfo` removido; texto, sumário e 28 das 32 páginas idênticos pixel a pixel. Original guardado fora do repo
- **Redesenho no mesmo dia (pedido do usuário: card "fora do tema da Landing"):** saíram o card navy, os anéis e o ciano. Agora segue o padrão das outras seções — frase do time como título centralizado (mesmo estilo de `.lp-frontline-title`/`.lp-eixos-title`, nome do relatório destacado em `#264584`), card branco com raio 16px e a sombra dos cards de "linha de frente" (máx. 620px), capa reta 150px, título do card "Relatório · Versão 2025" no estilo de `.lp-frontline-card-title`, botões pílula com os valores de `.pm-tabs` (`#264584`/`#1a3070` sólido e contorno azul). Nenhuma string nova de tradução
- **Versão final (mesmo dia, pedido do usuário com referência de CTA):** trocado o card por uma chamada simples no fim da página — título centralizado (frase do time), linha de apoio "Relatório · Versão 2025 · PDF · 32 páginas · 4,2 MB" e um único botão pílula grande "Baixar o relatório" (`#264584`, hover `#1a3070`, sombra azul, ícone de download, atributo `download`; largura cheia no celular). Capa (`relatorio-panorama-capa.jpg`) e as strings "Ler o relatório"/"(abre em nova aba)" removidas por não terem mais uso; string nova "Baixar o relatório" em EN/ES
- Cache-buster: `landing.css` v=26

---

## Fix: removido o badge com bolinha verde piscando do hero da Metodologia (2026-11-20)

- Usuário pediu a remoção do selo superior ("Metodologia" + bolinha verde piscando) acima do título do hero
- Removido o bloco `.meto-hero-badge` do template; as regras CSS compartilhadas (`metodologia.css`) não foram tocadas porque `sobre.html` tem um badge idêntico ("Sobre o Radar Brasil"), fora do escopo deste pedido, e continua usando as mesmas classes

**Arquivos:** `templates/municipios/metodologia.html`

---

## Fix: título "Nível País" movido pro topo da página (2026-11-20)

- Usuário apontou (com print) que o título "Nível País" estava no meio da página, dentro do bloco de texto explicativo abaixo do mapa — diferente do padrão das outras páginas internas (ex. Painel ▸ Visão Geral), que têm o título como heading logo no topo
- Adicionado `<h1 class="np-page-title">` logo no início de `.np-page`, antes do card do mapa, com o mesmo estilo visual de `.pm-page-title` (Sora, 800, navy). Removido o `<h2>` duplicado que vivia dentro de `.np-intro-header` (o texto explicativo abaixo do mapa continua igual, só sem repetir o título)
- No mobile (`<=900px`), o título novo fica oculto junto com `.np-intro` (mesmo padrão já existente) — a página mantém o mapa em tela cheia (estilo Google Maps), sem o título empurrando o mapa pra baixo
- Cache-buster: `nota-pais.css` v=14

**Arquivos:** `templates/municipios/nota-pais.html`, `static/css/nota-pais.css`

---

## Fix: seleção de eixos em Componentes no mesmo estilo de pílula do Painel ▸ Visão Geral (2026-11-20)

- Usuário pediu que a barra de eixos de Componentes (Governança/Políticas e Planos/Programas/Linhas de Financiamento) usasse o mesmo visual da barra de pílulas do Painel ▸ Visão Geral (`.pm-tabs`), em vez do estilo antigo de "abas de pasta" (navy, `border-radius` só em cima, ícone SVG colorido por `filter: brightness(0) invert(1)`)
- Header do card (`.ap-card-header`, navy por padrão vindo de `components.css`) virou branco nesta página, com o título "Painel de Componentes" como heading (`.ap-panel-label`) acima da fileira de pílulas — mesma composição visual de "Visão geral" no Painel
- Botões viraram pílulas azuis sólidas (`border-radius: 999px`, `background:#264584`, ativo/hover `#1a3070`, texto branco), mesmos valores literais de `.pm-tabs button`
- Ícones SVG de cada aba e o `data-short` (abreviação usada só no breakpoint de 480px) removidos do HTML — não tinham equivalente no padrão de pílula e não eram lidos por nenhum JS
- Mobile (`<=900px`): a fileira de pílulas virou faixa de scroll horizontal numa linha só, mesmo padrão de chips já usado em `.pm-tabs ul` (sem barra de scroll visível). O breakpoint de 480px, que tinha um padrão à parte de "abas estilo iOS" (ícone em cima + label abreviado via `data-short`), foi removido — ficava inconsistente com os elementos já apagados do HTML e a faixa de 900px já cobre a largura de celular
- Cache-buster: `avaliacao-painel.css` v=17

**Arquivos:** `static/css/avaliacao-painel.css`, `templates/municipios/avaliacao-painel.html`

---

## Fix: ícone da aba do navegador sumia ao navegar entre páginas (2026-11-18)

- Usuário reportou prints: o favicon aparecia certo na página inicial, mas sumia (ícone genérico do navegador) ao entrar em outras páginas do site (ex. Mapa)
- O HTML era idêntico em todas as páginas (`<link rel="icon" type="image/svg+xml" ...>`, herdado do `base.html`, nunca sobrescrito) — não era um bug de template. É um bug conhecido do Chrome/Edge: favicon só-SVG não é mantido de forma confiável ao navegar entre páginas do mesmo site, mesmo quando a URL do ícone não muda
- Corrigido com o padrão robusto de mercado: `favicon.ico` (fallback universal, todo navegador reconhece) + SVG (navegadores modernos) + PNG 32x32 + `apple-touch-icon.png` 180x180 (iOS não processa SVG bem para isso). Gerados a partir do `avatar-principal.svg` existente (renderizado via Chromium headless e convertido com Pillow, ferramentas de build locais — nenhuma dependência nova no projeto)

**Arquivos:** `base_templates/base.html`, `static/img/favicon.ico`, `static/img/favicon-32.png`, `static/img/apple-touch-icon.png`

---

## Fix: badge "Nivel 5" ilegível em espanhol, texto escuro sobre fundo escuro (2026-11-18)

- Na página Componentes, o badge do nível máximo (fundo verde-escuro sólido, aplicado inline pelo JS a partir da cor do backend) ficava sem a cor de texto branca em espanhol — a CSS só tinha o seletor `[data-nivel="Nível 5"]`/`[data-nivel="Level 5"]` pro texto branco, faltava `[data-nivel="Nivel 5"]` (sem acento). Mesma causa fazia a estrela de destaque de nível máximo não aparecer em espanhol
- Corrigido adicionando os 6 níveis em espanhol (`Nivel 0` a `Nivel 5`) em todas as regras de cor do badge, e a 3ª variante na checagem de nível máximo do JS

**Arquivos:** `static/css/avaliacao-painel.css`, `static/js/avaliacao-painel.js`

---

## Fix: Painel ▸ Visão Geral no mobile — bolhas empilhadas e score espremido (2026-11-18)

- Usuário reportou (com prints) dois problemas visuais no mobile: as 4 bolhas de eixo quebravam em 2 linhas desbalanceadas (3 numa linha, 1 sozinha na outra); e, dentro de um critério aberto, a barrinha de progresso + "X/5" apareciam comprimidas, sem respiro
- Bolhas: trocado `flex-wrap: wrap` (sem override mobile) por uma faixa de scroll horizontal numa linha só — padrão de chips mobile nativo (iOS/Android), sem barra de scroll visível, só o gesto de arrastar
- Score do critério: a regra mobile tinha `width: 100%; margin-left: 28px` — como margin soma **fora** da largura de 100%, a linha estourava e o navegador comprimia (flex-shrink) a barrinha+label pra caber. Trocado por `padding-left: 44px`, que fica **dentro** do `width:100%` (o projeto já usa `box-sizing: border-box` global), nunca mais estoura nem espreme
- Aproveitado pra aumentar o respiro geral (padding/gap) do card do eixo e dos critérios no mobile, e o tamanho dos segmentos da barrinha
- Conferido com Playwright em viewport de 390px (iPhone): sem overflow horizontal da página, faixa de bolhas com scroll de verdade (`scrollWidth` > `clientWidth`), barrinha de score dentro dos limites do card (`right` do score < `right` do header)

**Arquivos:** `static/css/painel-multinivel.css`

---

## Fix: seletor de idioma vazando como 5ª aba do menu + invadindo o logo da FNP (2026-11-18)

- O redesign do seletor (bandeira + nome + chevron, commit `373972e`) reaproveitou a mesma estrutura/classes (`.rb-nav-item--dropdown`, `.rb-nav-trigger`) dos dropdowns "Sobre"/"Painel" pro item de idioma **mobile** (dentro do painel do hamburguer) — sem nada escondendo esse item em telas largas. Resultado: no desktop ele aparecia duplicado, como uma 5ª aba inline no menu ("🇧🇷 Português ∨" ao lado de "Mapa"), além do pill de verdade ao lado do logo FNP
- O pill desktop (`.rb-lang-form`) usava `position: absolute; top: 100%` — relativo à caixa do próprio logo FNP, que fica centralizada numa linha mais alta que sua própria altura; na prática ficava colado ao lado/sobre o logo em vez de abaixo dele, e por estar dentro do `.rb-header-wrapper` (sticky), em algumas situações desgrudava do header e flutuava sobre o conteúdo da página ao rolar
- Bandeiras emoji (🇧🇷/🇬🇧) não renderizam no Windows/Chrome como glifo colorido — caem pro fallback de texto ("BR"), por isso "faltou a bandeira"
- Corrigido: (1) item mobile ganhou a classe `.rb-nav-item--lang-mobile`, com `display: none` por padrão e só volta a `display: block` dentro do breakpoint `<=900px` (mesmo limiar em que o hamburguer assume) — nunca mais aparece como aba no desktop; (2) `.rb-lang-form` trocado para `bottom: -26px; right: 16px` (mesmo valor documentado como correto por meses pro antigo pill PT|EN, "abaixo do logo FNP"), sem mais sobreposição nem fuga do header; (3) bandeiras emoji substituídas por SVGs locais (`static/img/flags/br.svg`, `gb.svg`, `es.svg`, ~3 formas simples cada, sem depender de fonte emoji do SO) — mesmo visual em qualquer navegador/SO

**Arquivos:** `base_templates/base.html`, `static/css/base.css`, `static/img/flags/br.svg`, `static/img/flags/gb.svg`, `static/img/flags/es.svg`

---

## Fix: pill do idioma ainda invadindo o logo FNP (cascata de `position`, 2026-11-18)

- A correção anterior (ver fix acima) ainda não resolvia de verdade: `.rb-lang-form` e `.rb-lang-select` são as **duas classes do mesmo elemento** (`<div class="rb-lang-form rb-lang-select">`), e cada uma tinha sua própria regra de `position` (`absolute` numa, `relative` na outra) — mesma especificidade (uma classe cada), então vencia quem viesse depois no arquivo. `.rb-lang-select { position: relative }` vinha **depois** de `.rb-lang-form { position: absolute; ... }`, então `relative` vencia e o `bottom`/`right` nunca funcionavam como posicionamento absoluto de verdade
- Com `position: relative`, o elemento nunca saía do fluxo normal do flex (`.rb-header-logo { display: flex }`) — virava um 2º item flex ao lado do link do logo FNP (por isso a 1ª screenshot do usuário mostrava o pill "ao lado" do logo, na mesma altura — não era posicionamento absoluto funcionando, era só o layout de flex acontecendo por acidente). O deslocamento `bottom: -26px` então era aplicado **relativo à posição estática no flex**, empurrando o pill pra baixo o bastante pra sobrepor ~19px da parte de baixo do logo (2ª screenshot do usuário, mostrando o pill "entrando" no logo de novo)
- Medido com Playwright local (`npx playwright`) pra confirmar antes/depois, não só inferido pelo CSS: largura da coluna do logo FNP media 307px (logo + pill lado a lado) em vez dos 184px esperados (só o logo + padding) — confirmava que o pill contava como item do flex
- Corrigido juntando as duas declarações de posicionamento numa regra só, em `.rb-lang-select` (`position: absolute; bottom: -26px; right: 16px`), removendo a regra separada e conflitante de `.rb-lang-form`. Resultado medido depois: coluna do logo volta a 184px, pill passa a ficar com `bottom` ~-2px de sobreposição (praticamente colado, sem invadir)
- **Lição:** nunca dividir `position`/`top`/`bottom`/`left`/`right` do mesmo elemento entre duas classes diferentes torcendo pra uma delas "ganhar" — a cascata decide por ordem no arquivo, não por qual regra "faz mais sentido". Declarações de posicionamento que pertencem ao mesmo elemento devem viver na mesma regra (ou já nascer com especificidade clara)

**Arquivos:** `static/css/base.css`

---

## Seletor de idioma: 3ª opção "Español" (2026-11-18)

- Com a infraestrutura de espanhol na interface pronta (ver CHANGELOG), a bandeira `es.svg` (vermelho/amarelo/vermelho, sem brasão) entra como 3ª opção nos dois dropdowns (mobile e desktop), ao lado de Português e English — mesmo padrão visual, sem CSS novo

**Arquivos:** `base_templates/base.html`

---

## Fix: retângulo branco entre "Eixos de avaliação" e o rodapé na Landing (2026-11-17)

- O fundo levemente acinzentado de `.lp-eixos-section` (`#f7f9fc`) não ia até o fim da seção — sobrava um respiro branco (fundo da página, `#fff`) entre o fim do conteúdo e o rodapé navy, criando um retângulo branco visível
- Corrigido invertendo as cores das duas seções: `.lp-frontline-section` ("Os municípios estão na linha de frente...") passa a usar o tom acinzentado (`#f7f9fc`) e `.lp-eixos-section` ("Eixos de avaliação do Radar", última seção antes do rodapé) passa a branco puro (`#fff`), igual ao fundo da página — sem seção tingida logo antes do rodapé, não há mais seam visível

**Arquivos:** `static/css/landing.css`

---

## Fix: bolhas de eixo do Painel na paleta da identidade visual (2026-11-17)

- As bolhas de navegação entre eixos no Painel ▸ Visão Geral (`.pm-tabs button`) usavam uma paleta laranja/pêssego (`#fbe3c3` inativa, `#f0a830` ativa) sem relação com a identidade visual do Radar Brasil. Trocada pela paleta azul/branco já usada nos filtros do Nível País e do Mapa Georreferenciado
- Primeira tentativa: fundo claro (`#f5f8fa`) com texto navy pra pílula inativa, navy sólido só na ativa — usuário pediu o inverso. Invertido: **todas** as pílulas com fundo navy (`#264584`) e texto branco; a ativa/hover usa um navy mais escuro (`#1a3070`) pra ainda dar a sensação de seleção

**Arquivos:** `static/css/painel-multinivel.css`

---

## Fix: cores do Painel ▸ Visão Geral invertidas (retângulo navy / cards cinza) (2026-11-17)

- Usuário pediu o inverso do que estava: o retângulo que abraça o resumo do eixo + seus critérios (`.pm-eixo-expandido`) estava cinza claro (`#f0f1f4`) com os cards de critério (`.pm-criterio-item`) em navy — invertido: `.pm-eixo-expandido` agora é navy (`var(--color-header-bg)`) e `.pm-criterio-item` agora é cinza claro (`#f0f1f4`)
- Todas as cores de texto/traço dentro dos dois blocos foram adaptadas pra continuar legíveis: o resumo do eixo (toggle, nome, descrição, score) passou de navy-sobre-claro para branco/branco-translúcido-sobre-navy; os critérios (nome, peso, descrição, barrinha de 5 segmentos, explicação do waffle, régua e legenda do grid) passaram de branco-sobre-navy para navy-translúcido-sobre-cinza — mesmo padrão de opacidade, só invertido entre os dois tons
- Confirmado que `.pm-grid-legend`/`.pm-grid-tick`/`.pm-waffle-explicacao` só são usados dentro do waffle por critério (criado em `construirWaffleCriterio`), então a troca de cor não afeta nenhum outro contexto

**Arquivos:** `static/css/painel-multinivel.css`, `templates/municipios/painel-multinivel.html`

---

## Seletor de idioma redesenhado: bandeira + nome + chevron (2026-11-18)

- Pedido do usuário com referência visual de outro site (ícone de bandeira + nome do idioma no próprio idioma + seta, expandindo num dropdown). Substituiu a pílula PT|EN antiga nas duas posições: desktop (`.rb-lang-form`, ao lado da logo FNP) e mobile (dentro do painel do hamburguer)
- Desktop: novo componente `.rb-lang-select`/`.rb-lang-trigger`/`.rb-lang-dropdown`, hover-based, mesmo visual (fundo `#0d1640`, sombra, borda sutil) dos dropdowns Sobre/Painel já existentes no menu, só ancorado à direita (`right: 0`) em vez de à esquerda, porque fica na ponta do header
- Mobile: em vez de criar CSS novo, a seção de idioma passou a reaproveitar literalmente o mesmo padrão de cascata do Sobre/Painel (`.rb-nav-item--dropdown` dentro de `#rb-main-nav`) — ganha o toggle por clique (JS já existente) de graça, sem duplicar lógica
- Gatilho mostra bandeira + nome do idioma **atual** (dinâmico via `request.LANGUAGE_CODE`); dropdown lista os dois idiomas (PT 🇧🇷/EN 🇬🇧), com o ativo destacado em negrito/branco
- Espanhol ainda não entra como opção no seletor — ainda não existe na interface (`settings.LANGUAGES`, `django.po`, `i18n.js`); entra como uma 3ª opção quando essa frente for concluída

**Arquivos:** `base_templates/base.html`, `static/css/base.css`

---

## Fix: setinha de dropdown removida dos eixos da Landing (2026-11-17)

- As linhas de "Eixos de avaliação do Radar" tinham um ícone de seta (`.lp-eixo-row-chevron`) herdado visualmente do padrão de acordeão do Painel ▸ Visão Geral, mas na Landing essas linhas são só informativas — não expandem nem recolhem nada. Removido o `<span>` do ícone em `landing.html` e a regra CSS correspondente em `landing.css`

**Arquivos:** `templates/municipios/landing.html`, `static/css/landing.css`

---

## Reestruturacao — 11 ajustes finos (menu, mapas, painel, landing) (2026-11-16/17)

Rodada de ajustes finos apos o usuario testar no navegador de verdade e mandar referencias mais detalhadas. 11 pontos:

1. **Fotos dos cards de eixo menos azuis:** overlay trocado de navy (`rgba(16,29,79,...)`) para um preto neutro (`rgba(10,12,16,...)`), no Painel (`painel-multinivel.js`) e na Landing (`landing.html`) — mesma mudanca nos dois, pra manter consistentes
2. **Bolhas de eixo sempre visiveis no Painel:** antes ficavam ocultas (`hidden`) ate abrir um eixo; agora aparecem desde o estado inicial "Visão geral", funcionando como atalho pra abrir qualquer eixo direto, sem precisar clicar no card recolhido primeiro
3. **"Por que avaliar" na Landing:** verificado — ja estava renderizando corretamente (provavelmente o usuario testou antes das correcoes anteriores desta sessao)
4. **Nova secao na Landing** "Os municípios estão na linha de frente do enfrentamento às mudanças climáticas", entre "Por que avaliar" e "Eixos de avaliação": banner full-width com a foto shutterstock_2261699419 (a mesma usada no no "Municípios" do triângulo) de fundo — sem referencia visual exata pro texto de apoio, redigido com base no contexto do Radar Brasil, sujeito a ajuste
5. **Botão "Critérios e Parâmetros de Avaliação" removido** da Visão Geral do Painel (template, JS e CSS do botao e do footer que o continha)
6. **Mapa Georreferenciado: mar branco, continente cinza de verdade.** O filtro CSS sobre o tile OSM (fix anterior) nao dava as cores exatas pedidas. Abandonado tile raster de terceiro por completo — `#mg-map` com fundo branco solido ("mar") + Brasil preenchido 100% solido `#B0BCC8` via GeoJSON ("continente"), mesma logica vetorial do Nível País. Perde o contexto de ruas/cidades do OSM, mas ganha a cor exata pedida e para de depender de qualquer provedor de tile terceiro (que ja quebrou uma vez exigindo API key)
7. **Retângulo cinza envolvendo os critérios de cada eixo** no Painel: novo container `.pm-eixo-expandido` (fundo `#f0f1f4`, borda arredondada) que abraça o resumo do eixo + a lista de critérios juntos — antes eram dois blocos soltos (resumo cinza + critérios navy flutuando direto no branco da página)
8. **Nível País: nomes de país e pins vermelhos removidos** — as duas `forEach` que desenhavam `PIN_ICON` e os textos de nome (`addTextMarker`) tiradas de `nota-pais.js`; mapa fica só com as cores + hover. `CHAMP_SIGNATORIES`/`PIN_ICON`/`LABEL_OVERRIDES` ficam sem uso no arquivo (nao removidos, sem necessidade)
9. **Filtros do Mapa Georreferenciado com o mesmo estilo do Nível País:** sidebar inteira (`.mg-sidebar` e tudo dentro — labels, selects, busca de município, toggle, botões) convertida do tema escuro navy pro tema claro branco/navy-texto, usando os mesmos valores literais do Nível País (cores, fontes ja estavam alinhadas desde a consolidacao anterior)
10. **Hero da Landing:** linha divisória abaixo do mapa removida (`border-top` do `.lp-federalism-section`); scrim branco atrás do título/subtítulo removido; texto ganhou `text-shadow` branco (halo) pra nunca ficar ilegível, seja sobre o oceano/outro país (branco/cinza) seja sobre o Brasil (navy) — e o centro do mapa foi deslocado a oeste (`[-10,-62]`) pra afastar o Brasil da área onde o texto fica
11. **Badge da nota do Brasil padronizado** entre os dois mapas (Landing e Nível País): nota grande (`1.75rem`) + "/5" menor, rotulo "BRASIL 2025"/"Nível País" acima/abaixo — classes **globais** `.rb-brasil-badge-*` em `base.css`, reaproveitadas tal e qual nos dois `onEachFeature` (landing.js tem `construirBadgeBrasil()`; nota-pais.js monta o mesmo HTML inline) pra garantir que nunca fiquem visualmente diferentes um do outro

**Arquivos:** `static/js/painel-multinivel.js`, `static/css/painel-multinivel.css`, `templates/municipios/painel-multinivel.html`, `static/js/mapa-georreferenciado.js`, `static/css/mapa-georreferenciado.css`, `static/js/nota-pais.js`, `static/css/nota-pais.css`, `static/js/landing.js`, `static/css/landing.css`, `static/css/base.css`, `templates/municipios/landing.html`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`

---

## Fix: rename EN quebrado para "Representation of Gender, Race and Ethnicity" (2026-11-16)

- Depois de popular o banco de dev com dados reais (`sync_sheets_db`), a verificacao do Painel em EN mostrou o criterio de Governanca sem descricao. Causa: `_CRITERIO_DISPLAY_EN`/`_EN_CRITERIO` em `apps/indicadores/services/painel_multinivel.py` tinham a chave "Gender, Race and Ethnicity Representation", mas o valor real salvo no banco (nas 32 linhas desse criterio, conferido direto no banco) e "Representation of Gender, Race and Ethnicity" — ordem de palavras diferente. Isso e um bug **pre-existente** (nao foi introduzido nesta reestruturacao) que fazia esse criterio nunca ser renomeado em EN (ficava com o nome cru do banco em vez de "Diversity and Representativeness") — so ficou visivel agora porque a nova Visao Geral do Painel depende do nome renomeado pra achar a descricao/peso
- Corrigido ajustando a chave nos dois dicts para bater com o valor real do banco
- Teste novo (`test_criterio_de_genero_raca_etnia_em_en_e_renomeado_e_tem_descricao`) usando o valor real do banco, pra nao voltar a quebrar silenciosamente
- **Licao:** ao adicionar logica nova que depende de um rename existente, vale conferir contra o dado real do banco, nao so contra o dict — o rename desse criterio especifico em EN nunca funcionou e ninguem tinha notado

**Arquivos:** `apps/indicadores/services/painel_multinivel.py`, `apps/indicadores/tests.py`

---

## Correcoes apos teste real no navegador (2026-11-16)

O usuario finalmente conseguiu rodar o `runserver` local e mandou screenshots reais — apareceram 3 problemas que eu nao tinha como pegar sem browser:

1. **Capitalizacao estranha no dropdown "Sobre":** "O Que É o Radar" e "Por Que Avaliar o Federalismo Climático" tinham Title Case inconsistente (alguns "Que"/"Avaliar" maiusculos, "o" minusculo) — nao batia com a convencao do site (sentence case, so "Federalismo Climático" maiusculo como termo). Corrigido pra "O que é o Radar" e "Por que avaliar o Federalismo Climático", igual ao `<h2>` que ja existia na pagina Sobre.

2. **Mapa Georreferenciado quebrado ("API KEY REQUIRED" sobre o mapa inteiro):** o CARTO Positron (`basemaps.cartocdn.com`) usado no Bloco 1 pra consolidar a paleta com o Nivel Pais passou a exigir API key e nao funciona mais anonimo. **Revertido pro tile OSM** (sempre gratuito, sem chave, zero risco de quebrar de novo) com um filtro CSS (`filter: grayscale(0.85) brightness(1.08) contrast(0.92)` no `.leaflet-tile-pane`) pra manter o visual sobrio sem depender de terceiro. Licao: evitar basemaps de terceiro que podem mudar a politica de acesso sem aviso — OSM + filtro CSS e mais robusto a longo prazo.

3. **Texto de comentario Django vazando como texto visivel na pagina** (ex.: "{# Bolhas de eixo — ocultas até o usuário abrir... #}" aparecendo literalmente na tela, em `painel-multinivel.html`, `landing.html` e `_federalismo_triangle.html`): **achado tecnico importante, testado e confirmado com `Template(...).render()`** — o comentario `{# ... #}` do Django **não suporta múltiplas linhas**; se `{#` e `#}` ficam em linhas diferentes, o Django não reconhece como comentario nenhum e deixa o texto inteiro (chaves incluidas) passar como texto literal pro HTML. `{% comment %}...{% endcomment %}` (block tag) suporta multiplas linhas normalmente — só o `{# #}` de uma linha so e que tem essa limitacao. **Regra daqui pra frente: comentario Django de uma linha so, sempre; multiplas linhas usar `{% comment %}`.**

Tambem a pedido do usuario nesta rodada:
- **Banco de dev populado:** `sync_sheets_db` rodado localmente (credenciais ja existiam em `.secrets/fnp-radar-sheets.json`) — 98 fichas, 412 parametros, 46 financiamentos, 2322 registros de mapa (PT+EN). **Nota Windows:** o comando quebra com `UnicodeEncodeError` no `cp1252` padrao do console por causa do caractere "→" nas mensagens — rodar com `$env:PYTHONIOENCODING='utf-8'` antes (PowerShell) ou `PYTHONIOENCODING=utf-8` (bash).
- **Fonte do menu aumentada:** 1.051rem → 1.25rem (e os 6 degraus do nav fluido escalados na mesma proporcao) — o menu tem só 4 itens agora (antes 7), sobrava espaco.

**Arquivos:** `base_templates/base.html`, `static/css/base.css`, `static/css/mapa-georreferenciado.css`, `static/js/mapa-georreferenciado.js`, `templates/municipios/mapa-georreferenciado.html`, `templates/municipios/painel-multinivel.html`, `templates/municipios/landing.html`, `templates/municipios/_federalismo_triangle.html`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`

---

## Painel: correcao de fidelidade aos slides dos especialistas (2026-11-16)

- Depois de commitado o acordeao com abas sempre visiveis, o usuario mandou 11 imagens mais detalhadas do mockup mostrando um fluxo diferente em 2 etapas, com a reclamacao explicita de que a primeira entrega nao batia com o pedido. Reconstruido do zero pra seguir exatamente o que os slides mostram:
  1. **Visão geral (estado inicial):** 4 eixos recolhidos empilhados, cada um um botao full-width com foto de fundo (overlay navy), nome, descricao, "Nivel Eixo X/5" — SEM bolhas de navegacao visiveis ainda. KPI strip e o header navy "Painel Multinível" com abas foram removidos (nao apareciam em nenhum slide)
  2. **Eixo expandido:** ao clicar em qualquer um dos 4, aparecem as bolhas (pilula solida laranja pra ativa, pessego claro pra inativas) acima, e so aquele eixo some dos outros 3 — card de resumo vira fundo cinza claro (sem foto), com seta de "Eixo"/nome/descricao/contagem/nota em uma linha. Os criterios dentro dele viram cards NAVY (nao brancos) com texto branco — nome, descricao, badge "peso N", barrinha de nivel e, ao expandir, o waffle (celulas/regua/legenda) tambem em texto claro sobre o navy
- Texto da explicacao do waffle trocado para bater literalmente com o slide: "Abaixo, cada célula corresponde a um componente avaliado neste critério, colorido pelo seu nível, numa escala de 1 a 5." (antes era uma parafrase minha)
- JS reescrito: busca os 4 eixos em paralelo no carregamento da pagina (pra popular a visão geral recolhida de uma vez, com nota real de cada um já visivel sem precisar clicar), cache por eixo evita refetch ao trocar de bolha
- Seta do resumo do eixo expandido volta pra visão geral — nao aparece explicitamente nos slides, mas e a unica forma de "fechar" um eixo depois de aberto; sem ela o usuario ficaria preso ali
- `painel-multinivel.css` v=19 (reescrita quase total da secao "Visão Geral"), `painel-multinivel.js` v=11 (reescrita quase total), `i18n.js` (texto do waffle atualizado), `django.po`/`.mo` (3 strings novas: "Visão geral" minusculo, "Eixos de avaliação", "Eixos e critérios de avaliação")

**Arquivos:** `templates/municipios/painel-multinivel.html`, `static/css/painel-multinivel.css`, `static/js/painel-multinivel.js`, `static/js/i18n.js`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`

---

## Landing: redesign completo (hero mapa + novas secoes) (2026-11-16)

- Quinta e ultima etapa da reestruturacao pedida pelos especialistas tecnicos (menu, mapas, landing, Nivel Pais, Painel)
- Hero antiga (iframe `mapa-brasil-hud.html`, so Brasil, sem outros paises, grid 44/56%, card "Conhecimento em Acao") substituida por um mini-mapa Leaflet mundial (mesma paleta/tooltip do Nivel Pais, enxuto — sem filtros/pins/zoom), com titulo/subtitulo novos sobrepostos num scrim branco que desvanece. Hover no Brasil mostra "Brasil 2025 · 3/5 · Nivel Pais" (nota hardcoded, nao existe API de nota por pais — mesmo padrao ja usado em `nota-pais.js`)
- Nova secao "Por que avaliar o Federalismo Climatico?": triangulo Uniao/Estados/Municipios extraido de `sobre.html` para um partial (`templates/municipios/_federalismo_triangle.html`), incluido nas duas paginas — evita duplicar/desalinhar o conteudo depois. Os 3 nos ganharam foto de fundo (overlay navy pra legibilidade do icone/rotulo em cima)
- Nova secao "Eixos de avaliacao do Radar": 4 cards com foto de fundo, descricao de uma linha e "Nivel Eixo X/5", vindo do backend do Painel (`dados_para_grafico`) — `apps/municipios/views.py::landing` agora monta `eixos_resumo` chamando essa funcao pros 4 eixos
- **Correcao sobre o escopo (durante a sessao):** a primeira versao manteve a sidebar "Sobre/Midia/Agenda" + grade "Nossos Paineis" abaixo das secoes novas. Usuario pediu pra tirar esse bloco da pagina, mas em stand-by (nao apagar), caso precise voltar — bloco inteiro (`.lp-content`, sidebar + 4 cards de painel) envolvido em `{% comment %}...{% endcomment %}` em `landing.html`: continua no arquivo, so nao renderiza. Pra reativar, so tirar as duas tags de comentario. **Atencao ao escrever comentario explicativo por perto:** colocar o nome literal da tag `{% endcomment %}` dentro de um comentario Django `{# ... #}` quebrou o parser (gerava `TemplateSyntaxError` mesmo o texto estando "comentado") — evitar escrever nomes de tags Django dentro de outros comentarios/strings no mesmo arquivo
- **Achado/fix critico antes do commit:** a primeira versao escreveu `{% static 'img/' %}{{ variavel }}` pra montar o caminho da imagem de fundo dos cards — isso ignora o hash do `CompressedManifestStaticFilesStorage` (WhiteNoise) e quebraria em producao (404). Corrigido pra `{% static "img/"|add:variavel %}` (resolve o caminho inteiro de uma vez). O mesmo erro foi encontrado e corrigido retroativamente no `painel-multinivel.js` da rodada anterior (que montava `/static/img/...` direto em JS) — a correcao la foi expor as URLs ja resolvidas via `window.EIXO_IMAGENS`, escrito num `<script>` do template
- `landing.css` v=15, `landing.js` v=1 (novo arquivo), `painel-multinivel.js` v=10 (fix retroativo)

**Arquivos:** `templates/municipios/landing.html`, `templates/municipios/_federalismo_triangle.html`, `templates/municipios/sobre.html`, `templates/municipios/painel-multinivel.html`, `static/css/landing.css`, `static/css/metodologia.css`, `static/js/landing.js`, `static/js/painel-multinivel.js`, `apps/municipios/views.py`, `apps/indicadores/services/painel_multinivel.py`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`

---

## Painel: Visao Geral com acordeao de criterios (2026-11-16)

- Quarta etapa da reestruturacao pedida pelos especialistas tecnicos. A troca de eixo continua exclusiva (abas, como ja era); a mudanca e dentro do eixo ativo: antes o grafico mostrava todos os criterios sempre abertos num grid plano (`renderizarGrid`); agora cada criterio nasce colapsado (nome, descricao de uma linha, badge "peso N" quando houver, barrinha de 5 segmentos ate o nivel medio) com seta propria — varios podem ficar abertos ao mesmo tempo dentro do mesmo eixo, so expande o waffle detalhado (quadradinhos + regua + legenda, reaproveitado de `renderizarGrid`) do criterio clicado
- Card de resumo do eixo ativo (`pm-eixo-resumo`) com a foto do eixo como fundo (mesma imagem usada no card de eixo da Landing, overlay navy escurecido pra legibilidade), descricao de uma linha e "Nivel Eixo X/5" + "N componentes avaliados"
- **Backend novo** (`apps/indicadores/services/painel_multinivel.py`): `dados_para_grafico` agora tambem devolve `nivel_eixo` (media simples dos niveis medios de cada criterio — mesma formula de 3 etapas do Nivel Pais, sem ponderacao), `total_componentes` (maior contagem entre os criterios do eixo), `descricao_eixo` e, por criterio, `descricao` + `peso` (so rotulo exibido, nunca entra em nenhuma media) + `nivel_medio`. Textos de descricao/peso sao constantes fixas no modulo (mesmo padrao de `_CRITERIO_DISPLAY_PT`), chaveadas por (eixo, nome de exibicao) — o mesmo nome de criterio (ex. "Operacionalidade") significa coisas diferentes em cada eixo, entao a chave precisa ser o par, nao so o nome
- 2 criterios de Linhas de Financiamento ganharam nome de exibicao mais curto ("Desenho Participativo", "Execucao Descentralizada") pra bater com o padrao visual dos outros eixos
- KPI "Instancias Avaliadas" no topo da pagina parou de ser sobrescrito por eixo (removido `EIXO_COUNTS`/`atualizarKPI`, que eram um dict hardcoded manualmente mantido) — o total por eixo agora vive dentro do proprio card de resumo, vindo do backend, sem duplicar numero hardcoded em dois lugares
- 2 testes novos (`VisaoGeralPainelTest`) criando `RegistroParametro` de verdade e conferindo a media/peso/descricao calculados
- `painel-multinivel.css` v=18, `painel-multinivel.js` v=9

**Arquivos:** `apps/indicadores/services/painel_multinivel.py`, `apps/indicadores/tests.py`, `static/js/painel-multinivel.js`, `static/css/painel-multinivel.css`, `static/js/i18n.js`, `templates/municipios/painel-multinivel.html`

---

## Nivel Pais: mapa primeiro, texto reduzido (2026-11-16)

- Terceira etapa da reestruturacao pedida pelos especialistas. Ordem invertida: mapa (sidebar de filtros + Leaflet) agora vem antes do bloco de texto explicativo (`.np-page` e um flex column simples, so trocar a ordem no HTML já reordena visualmente, sem CSS novo)
- Texto reduzido para exatamente o que foi passado: 1 paragrafo de contexto (evolucao do mapa conforme o CHAMP), 1 frase sobre a nota do Brasil 2025, a definicao do Nivel Pais e as 3 etapas de calculo (Nivel Parcial/Nivel Eixo/Nivel Pais) — removidos o subtitulo "Brasil — linha de base 2025", o paragrafo de destaque e o paragrafo de fechamento sobre expansao futura do mapa
- **Achado durante o teste:** essa pagina e a unica fonte de onde o Assistente (chat IA) extrai a nota do Brasil no Nivel Pais (nao existe no banco, ver `apps/assistente/contexto.py`) — o teste `ContextoTest.test_paginas_da_plataforma_entram_como_fontes_nos_dois_idiomas` quebrava porque o texto reduzido nao tinha mais a frase com "Nivel Pais 3" em ordem de leitura (so sobrava embaralhado dentro do badge visual). Resolvido inserindo o numero inline na frase sobre a nota do Brasil ("Nivel Pais 3") em vez de deixar so no badge — mudanca minima, mantem a reducao pedida e preserva a fonte do Assistente
- As 3 etapas de calculo vieram sem mencionar peso/ponderacao (diferente do texto antigo, que citava "peso diferenciado" e "fatores de relevancia") — mesma formula simples (media) que o Painel vai usar no backend (proxima rodada)
- Textos novos/alterados traduzidos em EN; `.mo` recompilado via `polib`

**Arquivos:** `templates/municipios/nota-pais.html`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`

---

## Menu: cascata em Sobre e Painel + reordenacao (2026-11-16)

- Segunda etapa da reestruturacao pedida pelos especialistas tecnicos. Menu passa de 7 itens em linha (Sobre, Metodologia, Painéis, Componentes, Financiamento Climático, Mapa Georreferenciado, Nível País) para: **Sobre ▾** (O Que É o Radar, Por Que Avaliar o Federalismo Climático, Metodologia) → **Nível País** → **Painel ▾** (Visão Geral, Componentes) → **Mapa** (renomeado de "Mapa Georreferenciado"). "Financiamento Climático" sai do menu (mesmo padrao do link "Início": `style="display:none" aria-hidden="true" tabindex="-1"`, continua no HTML e a rota continua no ar)
- Os 2 primeiros itens do dropdown "Sobre" sao ancoras (`#sb-o-que-e`, `#sb-por-que-avaliar`) pra secoes que ja existiam em `sobre.html` sem `id`; `scroll-margin-top: 110px` adicionado nas duas secoes pra nao ficarem escondidas atras do header sticky ao rolar via ancora
- Nao existia nenhum mecanismo de dropdown/cascata no projeto — construido do zero em `base.css`: hover + `:focus-within` no desktop (com uma "ponte" invisivel de 12px entre o gatilho e o menu, pra nao fechar ao mover o mouse na diagonal); no mobile (`<=900px`) vira sanfona embutida no proprio painel do hamburguer, sem hover, alternada por clique via JS (classe `.open`, só uma cascata aberta por vez)
- **Licao tecnica (testada antes de aplicar):** Django recusa com `TemplateSyntaxError` um `{% block %}` com o mesmo nome repetido no mesmo template — por isso o gatilho "Painel" (que precisa acender quando Visão Geral OU Componentes estiver ativo) usa `menu_painel_active` + `menu_avaliacao_active` concatenados, e os sublinks usam blocks **novos e distintos** (`menu_painel_active_sub`, `menu_avaliacao_active_sub`) adicionados em `painel-multinivel.html`, `avaliacao-painel.html` e `linha-do-tempo.html` — nunca reusar o mesmo nome de block duas vezes no mesmo template pai
- i18n: 5 strings novas traduzidas em `locale/en/LC_MESSAGES/django.po` ("O Que É o Radar", "Por Que Avaliar o Federalismo Climático", "Painel", "Visão Geral", "Mapa"); `.mo` recompilado via `polib` (sem `msgfmt` local)
- `base.css` v=23, `sobre.css` v=27, `metodologia.css` v=55

---

## Fundo do site 100% branco + paleta consolidada dos mapas (2026-11-16)

- Pedido dos especialistas tecnicos: tirar a textura `fundo-bg.png` (azul clara com padrao) do fundo do site inteiro e deixar tudo branco solido. Trocado em `html` (`base.css`), nas zonas de hero que usavam a mesma imagem como `background` proprio (`.ini-hero` em `inicio.css`, `.lp-hero` em `landing.css`, `.meto-hero-zone` em `metodologia.css`) e no token `--color-bg-page` (`tokens.css`, usado por `.rb-main` e `.linha-do-tempo-page`), que era azul claro (`#d9e8f5`) e virou `#ffffff`. A regra `body.rb-body::before` que cobre a fresta navy acima do header sticky nao mudou — ela usa `--color-header-bg` (continua navy), nao depende do fundo branco
- `fundo-bg.png` fica sem uso em nenhum CSS agora (so segue commitado no repo, sem referencia); a pendencia de otimizar esse arquivo no `CONSTRAINTS.md` deixa de fazer sentido
- **Paleta consolidada dos mapas** (Nivel Pais + Mapa Georreferenciado): oceano branco, continente cinza, Brasil navy, fronteiras brancas — novos tokens `--map-ocean-color`/`--map-land-color`/`--map-brazil-color`/`--map-border-color` em `tokens.css`. Nivel Pais ja usava quase essa paleta (so o oceano era azul claro `#bdd8e8`, trocado para `var(--map-ocean-color)`); Mapa Georreferenciado trocou o tile OSM colorido por CARTO Positron sem rotulos (`light_nolabels`), mesma familia de cor sem precisar redesenhar o GeoJSON de municipio. O overlay navy do Brasil no Mapa Georreferenciado ja usava `#264584` (mesmo tom do token novo), mantido como esta — e so contexto visual atras dos marcadores, nao um preenchimento solido
- Barra de filtros: rotulo do Nivel Pais (`.np-filter-label`) alinhado ao padrao do Mapa Georreferenciado (maiusculas, `font-weight: 700`, `letter-spacing: .07em`, `font-size: 0.625rem`) — a cor/tema continuam distintos de proposito (sidebar clara no Nivel Pais vs sidebar escura no Mapa Georreferenciado), unificar isso e uma decisao maior, fora do escopo desta rodada
- `base.css`, `inicio.css`, `landing.css`, `metodologia.css`, `nota-pais.css` v=12, `tokens.css` v=3, `mapa-georreferenciado.js` v=5

---

## Rodape: fresta clara abaixo da barra de copyright (2026-10-22)

- Usuario viu uma linha clara abaixo do rodape (pagina Nivel Pais). Medicao com Playwright: em todas as paginas sobram 0,6 a 1,4 px entre o fim do rodape e o fim da pagina, porque a altura do conteudo e fracionada e a pagina arredonda para cima. Nessa fracao aparecia o fundo do `html` (imagem `fundo-bg.png`, azul claro)
- Correcao em `.rb-footer-landing`: `box-shadow: 0 4px 0 var(--color-header-bg)`. A sombra solida na cor do rodape cobre a fresta; nao entra no calculo de altura da pagina (nao cria rolagem extra) e nao e cortada pelo `overflow: hidden` do proprio rodape
- `base.css` v=21

## Assistente: icone com o simbolo do Radar Brasil (2026-10-20)

- A "estrelinha" generica de IA foi trocada pelo simbolo do Radar Brasil (so o circulo com o mapa, de `static/img/avatar-negativo.svg`) com uma estrelinha de 4 pontas no canto superior direito
- Desenho definido uma vez no widget como `<symbol id="as-logo">` (cor via `currentColor`) e reaproveitado com `<use>` no botao flutuante, no cabecalho e no estado vazio
- O `viewBox` fica so no `<symbol>`; repetir no `<svg>` que faz o `<use>` desloca o desenho
- Simbolo em destaque e estrelinha pequena (raio 27 no `viewBox` de 230, enquadrado justo em `58 16 230 230`); tamanhos maiores que os icones de traco, porque o simbolo tem detalhe fino: botao 40px (o botao continua com 56px, area de clique igual), cabecalho 34px, estado vazio 46px
- `assistente.css` v=6

## Assistente: icones de voto util/nao util (2026-10-20)

- Usuario achou os polegares ruins: o caminho do SVG estava malformado e o "nao util" era o "util" espelhado na vertical (`scaleY(-1)`), o que deixava o polegar torto
- Agora cada voto tem o proprio desenho (polegares do Lucide), traco 1.8 igual aos demais icones do widget, 16px
- Voto escolhido: alem do fundo azul claro e da borda, o polegar fica preenchido (`fill: currentColor; fill-opacity: .18`)
- `assistente.css` v=5, `assistente.js` v=4

## Assistente Radar Brasil: widget de chat (2026-10-13)

Botao flutuante + painel de chat em todas as paginas (`templates/assistente/_widget.html` incluido no `base.html`; prefixo `.as-` em `static/css/assistente.css`). **Substitui o antigo botao "voltar ao topo"** (`.rb-scroll-top`, removido), a pedido do usuario.

- **Botao:** 56px (52px no mobile), navy `#1f3266` sem borda (modelo do sistema FNP; um tom acima do rodape para nao sumir sobre ele), sombra suave, icone "brilhos" (estrela de 4 pontas + "+"); vira seta para baixo quando o painel esta aberto. Canto inferior direito (24px; 16px no mobile). No Mapa Georreferenciado em <= 900px sobe para `bottom: 204px`, acima da legenda fixa do mapa.
- **Painel:** 400x620px (expandido: ate 760px de largura e altura da tela), raio 16px, borda `#e2e8f2`, sombra. Cabecalho navy solido (sem degrade) com icone em quadrado translucido, titulo Sora 15px/700, subtitulo 12px; acoes limpar/expandir/fechar. Corpo `#f6f8fc`.
- **Mensagens:** pergunta em balao navy a direita; resposta em balao branco com borda a esquerda; citacoes como numeros em pilula `#e7eefa`/`#264584`; bloco "Fontes" numerado ao fim da resposta; aviso de erro em amarelo claro.
- **Feedback:** abaixo das fontes, "Esta resposta foi util?" (12px, `--as-suave`) + dois botoes 28x28 com polegar (o de "nao" espelhado na vertical), raio 8px; votado = fundo `#e7eefa`, borda `#c9d6ee`, icone `#264584`; o texto vira "Obrigado pelo retorno!".
- **Rodape:** escudo + "Respostas geradas por IA... Nao insira dados pessoais." + DPO `mutiraobrasil@fnp.org.br`.
- **Mobile (<= 600px, ou celular deitado com ate 500px de altura):** painel em tela cheia (`z-index: 2400`, `100dvh`, acompanha o teclado via `visualViewport`), sem o botao expandir; deitado, o subtitulo do cabecalho some e o rodape de IA/DPO continua. Pagina de tras travada e botao voltar do celular fecha o chat.
- **Telas de toque:** alvos de 44px (limpar, fechar, votar; enviar 46px), campo com fonte de 16px (evita o zoom do iPhone), citacoes com area de toque ampliada por `::after`.
- Tipografia DM Sans; animacoes de entrada e dos pontos de "digitando" desligadas em `prefers-reduced-motion`.

---

## Hero Metodologia/Sobre no mobile: mapa HUD como fundo (2026-09-30)

Em <= 900px o `.meto-hero-right` (iframe do mapa HUD animado) deixou de ser escondido: vira camada de fundo `position: absolute; inset: 0; opacity: .4; pointer-events: none` dentro do `.meto-hero-inner` (`position: relative; overflow: hidden`), com `.meto-hero-left` por cima (`z-index: 1`). A mascara de degrade vertical do iframe (`mask-image`) ja dissolve as bordas. Opacidade .4 escolhida para manter o texto navy legivel sobre o mapa azul.

---

## Scroll-stack de fotos: indicador de rolagem (2026-09-30)

Bolinhas verticais a esquerda da foto (`.meto-scroll-indicator` em `sobre.css`), uma por foto, centradas na vertical, a 26px da foto (`right: calc(100% - 14vw + 26px)`, ja que a foto fica em `left: 14vw`). Inativas: 9px `rgba(38,69,132,.22)`; ativa: pilula 9x28px navy `#264584`, com transicao de altura (`cubic-bezier(.22,1,.36,1)`, .4s). Foto ativa = a ultima que passou da metade da entrada (`floor(prog / segmento - 0.5)`). Escondido em <= 900px (sem rolagem por roda).

Historico: 1a versao com tracos horizontais (achada "crua" pelo usuario); 2a com contador "01 / 04", trilho e icone de mouse (rejeitada: "prefiro o estilo bolinha"); versao final com bolinhas.

---

## Hero da pagina Sobre: titulo em 2 linhas (2026-09-30)

O hero do Sobre reutiliza o componente da Metodologia (`.meto-hero-*` em `metodologia.css`), com o mesmo estilo de titulo (Sora 800, 2.5rem, `#101d4f`). O texto novo ("O que é o Radar Brasil - Federalismo Climático?") precisava de 492px e a coluna tem 474px, entao quebrava em 3 linhas, parecendo outro padrao. Ajuste so no Sobre, no desktop: `body.sobre-page .meto-hero-left h1 { margin-right: -24px }` (usa parte do `padding-right: 32px` da coluna). Espaco inseparavel antes do hifen mantem o "-" no fim da 1a linha. Regra: titulos de hero devem caber no mesmo numero de linhas da Metodologia; se um texto novo nao couber, ajustar espaco antes de mudar a tipografia.

---

## Fact Sheet v26: Evolucao do Federalismo Climatico (2026-09-30)

Substitui as 2 folhas A4 (v15 a v25) por **uma folha de 630px** com dois blocos, a partir do HTML/CSS entregue pelo usuario (`fact-sheet-evolucao.html/.css`):

- **Topo (`.hero`):** marca (h1/h2 + botao "Sobre o Radar Brasil"), anel decorativo, 3 info-cards (O que e / Fontes / Recorte temporal) e card de avaliacao com gauge meio-donut + legenda.
- **Evolucao (`.evolution`):** grafico "Nivel Pais ao longo do tempo" (2025 = 3; 2026 a 2028 em cinza) e dois graficos de barras de componentes avaliados (2025: 32/18/18/30; 2026: "em analise").
- Paleta propria da folha em variaveis `--fs-*` (navy `#182253`, slate `#63779f`, ciano `#56d7df`), fonte Arial dentro da folha, como no design.

**Integracao:**
- Todas as regras escopadas em `.sb-infographic` (classes genericas como `.hero`, `.legend`, `.charts`); `:root` e `body` do arquivo original viraram variaveis/estilos da secao.
- Ampliacao de 140% no desktop via `zoom: 1.4` (>= 960px) em vez de `transform: scale(1.4)`: o zoom entra no layout, dispensando `margin-bottom` de compensacao e o `overflow-x: hidden` do fix v24.
- Textos em `{% trans %}`; strings ja existentes reaproveitam traducoes; 7 novas no `django.po`.

**Correcoes sobre o design original (defeitos que ja existiam renderizando o arquivo sozinho):**
- Gauge: conic-gradient sem `at 50% 100%` e com fatias calculadas sobre 360deg mostrava so parte das cores e escondia o "32". Agora `from 270deg at 50% 100%`, fatias proporcionais a 32/18/18/30 em 180deg e numeros no centro de cada fatia (raio medio 95px).
- Colunas dos graficos: `53% 47%` + `gap: 28px` passava de 100% e cortava a coluna direita (so 2 de 4 barras visiveis). Agora `minmax(0,53fr) minmax(0,47fr)`; titulos dos graficos pequenos sem `nowrap` (17px, quebram em 2 linhas).
- Anos do grafico de linha sobrepostos ("2025202620272028") e barras de ~6px: barras e anos com a mesma geometria (gap 12px, anos 11px).
- Card "O que e o Radar Brasil" cortava o texto (altura fixa 229px em posicao absoluta): topo em fluxo normal (`padding-top: 130px`), cards com `min-height` e avaliacao logo abaixo, crescendo com o texto em PT e EN.
- Botao "Sobre o Radar Brasil" quebrava em 2 linhas (largura fixa 172px): `inline-flex` com largura automatica.
- Mobile (<= 600px): texto, gauge e legenda da avaliacao empilhados (lado a lado sobrepunha o texto).

**Ajuste fino das areas em azul claro (2026-09-30, mesma v26, pela imagem de referencia do usuario):**
- Fonte DM Sans nos cards, botao e avaliacao (h3 700 com `letter-spacing: -0.3px`; textos 12px/16.5px e 11.5px/19px); DM Sans 700 adicionada ao link de fontes do `sobre.html`. Titulo "Radar Brasil"/subtitulo continuam Arial como no design original.
- Icones: mapa do Brasil em anel ciano (`static/img/icon-brasil-fact-sheet.svg`, variante de `avatar-principal.svg` com anel `#56d7df` e mapa `#182253`), monitor com grafico de linha e relogio em SVG de traco navy; circulo de 48px `#dbe6f6`.
- Cards: gap 13px, raio 10px, fundo `#edf2fa` (card do meio `#dfe8f6` com filete `#d2def0`), sombra sutil.
- Botao "Sobre o Radar Brasil": pill `#dcebfa`, texto 11px/600, seta ciano solta (sem circulo).
- Avaliacao: fundo `#e7eff9` liso, gauge 264x132 com filetes brancos entre as fatias, cores `#e3e7ee`/`#5f729f`/`#b3c9e8`/`#17245a`, legenda 9px.
- **Gauge em SVG:** o `conic-gradient` com paradas duras ficava serrilhado nas divisas das fatias (o navegador nao suaviza essas bordas). Trocado por `<svg>` inline com 4 setores de anel em arcos vetoriais (raio externo 132, interno 64, centro na base, filetes brancos de 1.5px via `stroke`) e numeros como `<text>` no centro de cada fatia. Regra: grafico de fatias com bordas nitidas deve ser SVG, nao `conic-gradient`.
- **Graficos da evolucao em SVG (2026-09-30):** a versao original montava eixos, grades, barras e rotulos com dezenas de `div` em posicao absoluta e medidas fixas, que desalinhavam e vazavam das margens conforme a largura. Refeitos como SVG inline (viewBox 290x330 para o Nivel Pais e 290x112 para os de componentes): tudo na mesma geometria, escalando junto. Rotulos de categoria em HTML, num grid de 4 colunas com o mesmo recuo do plot em porcentagem do viewBox (10.34% / 2.76%), para quebrarem linha em PT/EN e ficarem centrados nas barras. Layout pela referencia do usuario: duas colunas iguais, titulos em uma linha, anos 2026 a 2028 em cinzas progressivos. Estetica alinhada ao topo: cards `#edf2fa` com raio 10px, DM Sans, titulos navy `#1a2757`, barras `#24407a`, eixos `#6b7280` com setas, grade tracejada `#c3cad4`.
- **Bloco de evolucao redesenhado (2026-09-30, pela 2a referencia do usuario):** fundo `#f5f7fb`; cabecalho com sobretitulo em caixa alta (`#3a6f9f`, 7px, espacado), titulo 21px/700, subtitulo e selo branco "Atualizacao 2025-2026" com bolinha `#22c55e`. Cada grafico em card branco (borda `#e6eaf1`, raio 12px) com sobretitulo, titulo, icone ou selo do ano e nota de rodape. Barras com cantos superiores arredondados; anos/eixos sem resultado em cinza com borda e texto vertical ("Em acompanhamento" / "Em analise"); valores dentro da base das barras. Desvios intencionais da referencia: barras em navy solido (identidade: sem degrade) e eixos corrigidos (na imagem os rotulos 0 a 40 e 1 a 5 estavam deslocados das grades e "Ano" sobrepunha os anos). No mobile os textos do bloco sobem de tamanho (sem zoom).
- **Bloco de evolucao em azul escuro (2026-09-30):** mesmo layout de cards, na paleta da antiga folha 02: fundo `#161c4e`, cards `#1d2560` com borda `rgba(173,198,229,.22)`, destaque `#adc6e5` (sobretitulos, barras de 2025, icone, bolinha da nota), textos brancos translucidos (.65 a .75), grade `rgba(173,198,229,.2)`, eixos `rgba(173,198,229,.55)`, barras sem resultado `rgba(173,198,229,.1)` com borda `.35`. Numeros das barras em navy `#161c4e` sobre o azul claro.
- **Legibilidade dos textos pequenos (2026-09-30):** tamanhos base da folha (antes do zoom 1.4): rotulos das categorias 7 para 9px (mobile 11px), textos verticais das barras 6.5 para 8.5px/600, notas de rodape 7.5 para 9.5px (mobile 12.5px), valores das barras 8 para 9.5px, eixo "Ano"/"Nivel" 7.5 para 8.5px, escala 0 a 40 6.5 para 7.5px; opacidade desses textos subiu para .85 a .88. Minimo pratico no desktop: ~12px exibidos.
- Diferenca conhecida: o card 1 quebra em 9 linhas (referencia: 8), deixando os cards ~20px mais altos.

**Animacoes:** mantido o IntersectionObserver do template (`.fs-animate` / `.fs-visible`), keyframes redefinidas para os novos elementos, sem animar elementos com `transform` estatico (ver fix v25).

---

## Fact Sheet v15 — 2026-09-18

**Gauge conic-gradient corrigido:** adicionado `at 50% 100%` ao conic-gradient para centrar o gradiente na borda inferior do elemento (x=155, y=155), que e o centro geometrico real do semicirculo criado pelo border-radius. Sem esse parametro o gradiente centrava em 50% 50% (centro do retangulo = y=77.5), fazendo com que apenas 2 dos 4 segmentos aparecessem nos 180° visiveis. Com `at 50% 100%` os 4 segmentos (Governanca/Politicas/Programas/Linhas) aparecem corretamente proporcionais.

**Numeros do gauge:** reposicionados com calculo geometrico (centro 155,155; raio midpoint 116px) para o centro de cada segmento no arco colorido, fora do furo branco (::after r=77px).

**Speech-tail:** movido para `right: 24px` para apontar para a direita em direcao ao gauge (borda direita da bolha alinha com o centro-x do gauge em ~297px da evaluation), criando o efeito "o gauge esta falando".

**Factor-title 4 cantos:** como CSS permite apenas 2 pseudo-elementos por elemento, as curvinhas inferiores foram criadas via 2 `<span class="ft-corner ft-bl/ft-br">` dentro do `.factor-title`. Os pseudo-elementos existentes (::before, ::after) cobrem os cantos superiores; os spans cobrem os inferiores. Todos os 4 cantos agora tem as pecas navy concavas (border-radius oposto cria o efeito de "abaulado").

---

## Sumário

1. [Identidade Visual](#1-identidade-visual)
2. [Tipografia](#2-tipografia)
3. [Design System](#3-design-system)
4. [Componentes Globais](#4-componentes-globais)
5. [Páginas — Design Detalhado](#5-páginas--design-detalhado)
6. [Responsividade Mobile](#6-responsividade-mobile)
7. [Acessibilidade](#7-acessibilidade)
8. [Melhorias de UX/UI](#8-melhorias-de-uxui)
9. [Histórico de Alterações](#9-histórico-de-alterações)

---

## 1. Identidade Visual

### Paleta de Cores — versão atual (2026-08-17)

Nova identidade visual desenvolvida pelo time de comunicação da FNP. Paleta navy/azul substitui toda a paleta teal/verde anterior.

| Token                       | Valor        | Uso                                              |
|-----------------------------|--------------|--------------------------------------------------|
| `--color-header-bg`         | `#101d4f`    | Header principal e rodapé                        |
| `--color-primary`           | `#264584`    | Azul de referência: botões, barras, ícones       |
| `--color-primary-dark`      | `#1a3468`    | Hover escuro sobre primary                       |
| `--color-primary-deep`      | `#101d4f`    | Títulos e headings                               |
| `--color-primary-light`     | `#3b6cbf`    | Hover suave                                      |
| `--color-bg-page`           | `#d9e8f5`    | Fundo geral de todas as páginas (azul claro)     |
| `--color-text-primary`      | `#101d4f`    | Texto principal                                  |
| `--color-text-muted`        | `#5577aa`    | Texto secundário/muted                           |

**Regra de degradês:** Nenhum `linear-gradient` com cores da marca. Os tokens `--gradient-panel-header`, `--gradient-btn-primary` e `--gradient-landing` valem `#264584` (cor sólida).

**Exceção:** Bolinhas piscantes "METODOLOGIA" e "FEDERALISMO CLIMÁTICO" mantidas em `#22c55e` (verde claro — decisão estética aprovada).

**Logos disponíveis (`static/img/`):**

| Arquivo | Contexto de uso |
|---|---|
| `logo-radar-fundo-escuro.svg` | Header (fundo navy) |
| `logo-radar-fundo-claro.svg` | Backgrounds claros |
| `logo-radar-negativo-monocromatico.svg` | Impressão / fundo branco |
| `logo-radar-positivo-monocromatico.svg` | Fundo escuro monocromático |
| `avatar-principal.svg` | Favicon / ícone de app |
| `avatar-positivo.svg` | Variante positiva do avatar |
| `avatar-negativo.svg` | Variante negativa do avatar |

### Histórico da Paleta

- **Fase inicial:** Header com textura de imagem (`bg-header.png`) e gradiente escuro.
- **Commit `f4649e0`:** Removidas texturas. Cor sólida `#1B3333` no header e rodapé. Fundo da página migra para `#bdd6e0`.
- **Commit `9ac604a`:** Toda a paleta encapsulada em `static/css/tokens.css` como CSS custom properties.
- **2026-08-17:** Nova identidade visual — paleta teal/verde substituída por navy/azul `#264584`. Fundo `#bdd6e0` → `#d9e8f5`. Logos e avatares atualizados.

---

## 2. Tipografia

| Fonte           | Pesos       | Uso principal                                              |
|-----------------|-------------|------------------------------------------------------------|
| **Roboto**      | 300/400/500/700 | Corpo de texto, tabelas, selects, descrições           |
| **Sora**        | 400/600/700 | Títulos de cards, labels de KPI, abas, botões de destaque  |
| **DM Sans**     | 400/500/600 | Landing page — corpo e títulos secundários                 |
| **DM Mono**     | 500         | Numeração dos cards da landing (`01 — Painéis`)            |

Carregadas via Google Fonts no `<head>` do `base.html`.

### Escala de tamanhos (tokens)

```css
--text-xs:   0.625rem    /* 10px  — labels uppercase, badges */
--text-sm:   0.6875rem   /* 11px  — sublabels, eyebrows      */
--text-base: 0.875rem    /* 14px  — corpo padrão             */
```

---

## 3. Design System

### Arquitetura de arquivos CSS

```
static/css/
├── tokens.css       ← fonte da verdade: cores, gradientes, sombras, raios, transições
├── components.css   ← classes reutilizáveis entre páginas (cards, botões, headers, utilitários)
├── base.css         ← layout global: header, nav, footer, main container
└── [página].css     ← estilos exclusivos de cada página
```

**Ordem de carregamento** (base.html):
`tokens.css` → `components.css` → `base.css` → CSS de página

### tokens.css — variáveis globais

Criado no commit `9ac604a`. Centraliza todos os design tokens:

```css
:root {
  /* Cores */
  --color-header-bg:          #1B3333;
  --color-primary:            #2c6174;
  --color-primary-dark:       #1a3d4d;
  --color-primary-mid:        #356073;
  --color-primary-grad-start: #1e424f;
  --color-bg-page:            #bdd6e0;

  /* Gradientes */
  --gradient-panel-header: linear-gradient(135deg, var(--color-primary-grad-start) 0%, var(--color-primary) 55%, var(--color-primary-mid) 100%);
  --gradient-btn-primary:  linear-gradient(135deg, var(--color-primary-grad-start) 0%, var(--color-primary) 60%, var(--color-primary-mid) 100%);
  --gradient-landing:      linear-gradient(135deg, #264a57 0%, var(--color-primary-mid) 60%, #3d6e85 100%);

  /* Sombras */
  --shadow-glass: 0 8px 40px rgba(10,45,41,.12), 0 1px 4px rgba(10,45,41,.06);
  --shadow-card:  0 6px 32px rgba(10,45,41,.11), 0 1px 4px rgba(10,45,41,.06);

  /* Border radius */
  --radius-3xl: 20px;
  --radius-xl:  14px;
  --radius-lg:  10px;
  --radius-md:  8px;

  /* Transições */
  --transition-fast: .15s;
  --transition-base: .20s;
  --transition-slow: .30s;
}
```

### components.css — componentes compartilhados

Criado no commit `9ac604a`. Usa **multi-seletores** para eliminar CSS duplicado sem alterar HTML:

```css
/* Card glassmorphism */
.rb-card-glass, .pm-panel-card, .ap-card { ... }

/* Cabeçalho de painel com gradiente */
.rb-panel-header, .pm-card-header, .ap-card-header { ... }

/* Botão gradiente primário */
.rb-btn-gradient, .pm-criteria-badge, .ap-ficha-btn { ... }
```

**Componentes utilitários disponíveis:**

| Classe               | Descrição                                                  |
|----------------------|------------------------------------------------------------|
| `.rb-card-glass`     | Card glassmorphism (blur 26px + saturate 1.3)              |
| `.rb-card`           | Card sólido sem glassmorphism                              |
| `.rb-panel-header`   | Header de painel com gradiente                             |
| `.rb-btn-gradient`   | Botão gradiente primário com shimmer                       |
| `.rb-btn-solid`      | Botão sólido                                               |
| `.rb-btn-outline`    | Botão outline                                              |
| `.rb-select-wrap`    | Wrapper de `<select>` com seta customizada                 |
| `.rb-loader`         | Spinner SVG animado                                        |
| `.rb-empty-state`    | Estado vazio com ícone + título + descrição                |
| `.rb-page-intro`     | Cabeçalho de seção com `h2` + `p` padronizados             |
| `.rb-scroll-top`     | Botão flutuante voltar ao topo (oculto em páginas de mapa) |
| `.pm-chart-error`    | Overlay de erro sobre área de gráfico                      |

---

## 4. Componentes Globais

### Header

**Arquivo:** `static/css/base.css` — `.rb-header-wrapper`, `.rb-header`

- Fundo: `var(--color-header-bg)` — `#1B3333`
- Layout 3 colunas: `[logo-radar] [título + subtítulo] [logo-FNP]`
- Logo Radar Brasil (SVG) à esquerda com link para home
- Logo FNP à direita com link externo para fnp.org.br
- `box-shadow` inferior suave

**Evolução:**
- Fase inicial: textura de imagem no fundo
- Commit `dc69471`: reorganização 3 colunas, logos harmonizados
- Commit `f54ef12`: logo Radar Brasil adicionado à esquerda
- Commit `f4649e0`: textura removida, cor sólida `#1B3333`

### Barra de Navegação

**Arquivo:** `base.css` — `.rb-main-nav`

- Fundo branco com sombra sutil
- Links com `active` state: cor primary + underline
- Hamburger menu em mobile (≤768px): `≡` → `×`

### Footer

**Arquivo:** `base.css` — `.rb-footer-landing`

- 3 colunas: Contato | Copyright | Siga-nos + logos parceiros
- Logos parceiros (C40, GCOM, FNP): `height: 44px`, `filter: brightness(0) invert(1)`, `opacity: 0.75`
- Icones de redes sociais: Instagram, LinkedIn, X, YouTube

**Onda de transicao (`.rb-footer-wave`) — atualizado 2026-09-01:**
- Posicionada FORA do `<footer>`, como elemento irmaoo antes dele no DOM
- SVG invertido: `fill="#101d4f"` (navy, mesma cor do footer) preenche a area inferior com borda curva; area superior e transparente, mostrando o background da pagina naturalmente
- Path: `M0,60 C360,100 1080,100 1440,60 L1440,100 L0,100 Z`
- Funciona para todas as paginas sem override por pagina: em paginas com `fundo-bg.png` a curva revela o fundo-bg; em paginas brancas revela o `#ffffff` do body
- Elimina a faixa colorida (strip) que aparecia entre o conteudo e o rodape

**Background global (html) — atualizado 2026-09-01:**
- `html { background: url('../img/fundo-bg.png') center top / cover no-repeat fixed }` — cobre 100% do viewport com a imagem de ondas
- `body.rb-body { background: transparent }` — body transparente herda o fundo do html em paginas internas
- Paginas brancas (Landing, Inicio, Metodologia): `body { background: #ffffff }` cobre o html; `fundo-bg.png` aparece apenas no hero
- Paginas internas: fundo-bg.png visiivel em toda a pagina (substitui o antigo azul solido)

### Favicon

Adicionado no commit `d82d7b6`:
```html
<link rel="icon" type="image/svg+xml" href="{% static 'img/logo-radar.svg' %}">
<link rel="apple-touch-icon" href="{% static 'img/logo-radar.svg' %}">
```

---

## 5. Páginas — Design Detalhado

### 5.1 Landing Page (`/`)

**Arquivo CSS:** `landing.css` — versao atual: v12 (2026-09-08)

#### v12 — Chips do card "Conhecimento em Acao" tornados clicaveis (2026-09-08)

- `<span class="lp-info-chip">` substituidos por `<a>` com href para as respectivas paginas
- "Paineis" -> `municipios:inicio`, "Mapas" -> `indicadores:mapa_georreferenciado`, "Dados" -> `indicadores:financiamento_climatico`
- CSS: adicionados `text-decoration: none`, `cursor: pointer`, `transition` e `a.lp-info-chip:hover` (fundo mais escuro ao passar o mouse)

#### v8 — Ajustes de conteudo e background (2026-09-01)

#### v8 — Ajustes de conteudo e background (2026-09-01)

- Hero com `fundo-bg.png` (substituindo cor solida `#cde3f4`)
- Subtitulo simplificado: "Impulsionando Acao Climatica e Federativa" (removido "com Dados Abertos")
- `body.lp-body { background: #ffffff }` — secao de conteudo branca

#### v6/v7 — Redesign completo com hero animado (2026-08-27)

**Arquivo CSS:** `landing.css` — versao historica: v6 (2026-08-27)

#### v6 — Redesign completo com hero animado (2026-08-27)

**Hero (full-width, fora do container .rb-main):**
- Fundo: `#cde3f4` (azul claro)
- `::before` / `::after` com fade-out para `#d9e8f5` (cor da página) — z-index 0, atrás do conteúdo
- Grid 44% / 56%: coluna esquerda (texto + CTAs + métricas) / coluna direita (mapa HUD)
- Coluna esquerda: eyebrow DM Mono uppercase → heading Sora 68px 800 `#101d4f` → subtítulo com span `.lp-hero-accent` azul `#2563eb` → desc `opacity:.72` → CTAs (navy pill sólido + outline pill) → métricas (+5 / +1.000 / 100%)
- Coluna direita: `<iframe src="mapa-brasil-hud.html" allowtransparency="true">` com `mask-image` suavizando bordas (transparent→black 7%→black 78%→transparent)
- Info card glassmorphism (`rgba(255,255,255,.86)`, blur 16px): `position:absolute; top:20px; right:20px` dentro de `.lp-hero-right`
- `mapa-brasil-hud.html`: `html,body { background: transparent }` para iframe transparente

**Seção de conteúdo (`.lp-content`, max-width 1140px):**
- Grid 2 colunas: sidebar 252px + painéis flex-1
- Sidebar: card "Sobre o Radar Brasil" + card "Navegue Rápido" + card feature com `radar_brasil_brasilia_alta_qualidade.png` e overlay "Dados abertos, sociedades mais resilientes."
- Cabeçalho da seção de painéis: eyebrow "Nossos Painéis" + heading "Explore conhecimento que gera soluções" + link "Ver todos os painéis →"

**Cards de painéis (vertical):**
- Labels: 01 Panorama, 02 Análises, 03 Território, 04 Colaboração
- Topo: ícone Lucide (TrendingUp / BarChart2 / MapPin / Users) em quadrado 40×40 `rgba(37,99,235,.10)`, stroke `#2563eb` + número DM Mono + título Sora 700
- Corpo: descrição 12px
- Footer: botão navy pill sólido `#264584` + seta circular navy 34px

**Botões:**
- CTAs hero: pill `border-radius:50px` (primário navy sólido; secundário outline navy)
- Cards: botão navy pill + seta circular navy — sem variações de cor por card

**Responsivo:**
- `≤1100px`: hero colapsa para 1 coluna, coluna direita e info card ocultos
- `≤860px`: sidebar sobre painéis (1 coluna)
- `≤580px`: painéis em coluna única

#### v5 — Layout anterior (até 2026-08-26)

**Layout:** hero 2 colunas (texto + mapa card) + main 2 colunas (sidebar 268px + grid 2×2)
**Hero right:** card glassmorphism `rgba(255,255,255,.75)` com `card_mapa_interfederativo.png`
**Cards:** layout horizontal (ícone 72px esq + texto dir), botões outline coloridos por card, seta circular com `--gradient-landing`

### 5.2 Início (`/inicio/`)

**Arquivo CSS:** `inicio.css` — versao atual: v10 (2026-09-01)

#### v10 — Titulo reestruturado, info card removido (2026-09-01)

- Titulo do hero: 2 linhas ("Explore os eixos / do Radar Brasil") com `font-size: 2.5rem`, `line-height: 1.18`
- Nova classe `.ini-hero-cats`: linha de categorias abaixo do titulo ("Governanca · Politicas e Planos · Programas · Financiamento"), `font-size: 0.8125rem`, cor `#264584 opacity 0.75`
- Info card "Dados que Geram Impacto" removido do hero

#### v3/v9 — Hero full-width com HUD (2026-08-31)

**Redesign v3 (2026-08-31):**

Layout geral:
- `body.inicio-page .rb-main` com `max-width: none; padding: 0; margin: 0` para hero full-width
- Três seções: hero (`.ini-hero`) + grid de eixos (`.ini-content`) + banner inferior (`.ini-bottom-banner`)

Hero:
- Fundo `#daedf8`, altura mínima 480px, grid 46%/54%
- Coluna esquerda: badge pulsante verde "Federalismo Climático" + heading Sora 1.875rem + descrição DM Sans
- Coluna direita: iframe `mapa-brasil-hud.html` com `mask-image` suavizando bordas + info card glassmorphism posicionado no canto inferior direito
- Info card: `rgba(255,255,255,0.82)` + `backdrop-filter: blur(14px)` + chips "Painéis / Mapas / Dados"

Cards (grid 2×2, `max-width: 1080px`):
- Layout horizontal: ícone 72×72px (fundo `rgba(38,69,132,.08)`) + corpo (eyebrow caps + título bold + desc + "Saiba mais →") + seta circular
- Fundo da seção: `fundo-bg.png` (cover) — imagem de ondas
- Hover: `translateY(-4px)`, seta circular muda para fundo navy sólido `#264584`

Banner inferior:
- Faixa navy `#264584`, padding 16px 40px, dois textos uppercase em `rgba(255,255,255,0.80)`

Versão anterior (v2): 2×2 grid de cards com cabeçalho navy horizontal, ícone centralizado acima, layout vertical. Sem hero.

### 5.3 Metodologia (`/metodologia/`)

**Arquivo CSS:** `metodologia.css` — v37 (2026-09-09)

#### v37 — Correcoes mobile: fotos e quadrinhos dos eixos (2026-09-09)

- Mobile `<=900px`: `.meto-scroll-sticky { overflow: visible; padding: 0 }` — remove overflow:hidden que deixava foto[3] visivel sobre o texto
- Todas as fotos com `display: none` por padrao no mobile; `[data-photo="0"]` com `display: block; transform: none`
- `.meto-scroll-text { margin-left: 0 }` — base CSS tem -10vw que causava overflow horizontal
- Mobile `<=600px` — quadrinhos dos eixos (meto-nivel-pills): `width: 100%` para ocupar linha inteira, cada pip com `flex: 1; height: 32px` — preenchem todo o espaco disponivel

**Arquivo CSS:** `metodologia.css` — v23 (2026-09-04)

- Hero zone com imagem de fundo (`bg-body.png`)
- Cards de seção com glassmorphism
- Redesenhada no commit `091f596` com glassmorphism e hero zone

**Carousel (v23 — 2026-09-04):**
- Texto atualizado para versão oficial da Resolução N°3: "O propósito do Federalismo Climático é de buscar..."
- Adicionada linha de atribuição abaixo do quote: `.meto-carousel-source` — `0.71875rem`, `rgba(255,255,255,.52)`, `letter-spacing: .03em`
- Quote usa aspas tipográficas HTML (`&#8220;` / `&#8221;`) em vez de aspas simples

**Timeline (v24 — 2026-09-04, revert fundo + EN i18n):**
- Fundo da seção revertido para `#fff` (gradient navy havia sido adicionado sem solicitação)
- Override `color: #ffffff` do heading removido
- Linha horizontal (`::before`): `rgba(38,69,132,.20)`, 2px espessura
- Conector vertical: `rgba(38,69,132,.25)` (navy translúcido)
- Scrollbar thumb: `rgba(38,69,132,.25)` (navy translúcido)
- Bolha circular 56×56px navy `#264584` mantida (substituiu pill amarela `#f5c400`)
- i18n: 18 strings da seção de cálculo traduzidas para EN

**Header Global — remoção de ::before (base.css v12):**
- Removido bloco `.rb-header-wrapper::before { top: -10px; height: 10px }` que causava faixa branca acima do header sticky

**Timeline (v23 — 2026-09-04, redesign navy):**
- Seção: fundo gradient navy `linear-gradient(160deg, #101d4f 0%, #264584 100%)` substituindo branco
- Heading da seção: `color: #ffffff`
- Bolha do ano: círculo 56×56px (`border-radius: 50%`), background `#264584`, texto `#ffffff`, borda branca translúcida, glow `rgba(255,255,255,.18)` — elimina a pill amarela `#f5c400` fora da paleta
- Linha horizontal (`::before`): `rgba(255,255,255,.20)`, 3px espessura, `bottom: 46px`
- Conector vertical: `rgba(255,255,255,.25)` (era navy translúcido)
- Scrollbar thumb: `rgba(255,255,255,.25)` (era navy translúcido)
- Cards: mantidos com fundo `#f5f8ff` (leitura clara sobre fundo navy)

**Timeline (v22 — 2026-09-04):**
- Layout invertido: cards agora alinhados pelo TOPO, linha horizontal movida para a BASE
- Conectores verticais flexíveis (`flex: 1`) preenchem o espaço entre o card e o dot
- `align-items: stretch` no track garante todos os eventos com mesma altura
- CSS `order` posiciona card(1) → conector(2) → dot(3) no DOM sem alterar HTML
- Mobile: bolhas com `order: 1` voltam para esquerda do layout horizontal

**Seção Metodologia de Cálculo (v22 — 2026-09-04, nova seção):**
- Nova seção final com 3 cards: Nível Parcial, Nível Eixo, Nível País
- Cada card: número de etapa circular + título/subtítulo + fórmula matemática em fração + texto descritivo + tabela de referência
- Nível País: fundo gradient navy `#101d4f → #264584`, step amarelo, texto e tabela em branco translúcido
- Fórmulas em fonte monospace (DM Mono), fração CSS (flex column)
- Grid 3 colunas desktop, 1 coluna mobile (`<=900px`)
- Fundo da seção: `#f0f4fb` (azul muito claro, contraste sutil com branco das cards)

### 5.4 Painel Multinível (`/indicadores/painel-multinivel/`)

**Arquivo CSS:** `painel-multinivel.css` — v13 (2026-09-04)

**Waffle chart (v14 — 2026-09-04):**
- Célula: 22px → 20px; gap: 4px → 3px — 31 células (Governança) cabem nos 752px disponíveis sem scroll
- Total 31 células: `31×20 + 30×3 = 710px` < 752px disponíveis

**Waffle chart (v13 — 2026-09-04):**
- `.pm-grid-cells`: `overflow: hidden` -> `overflow-x: auto` com scrollbar 2px (thin)
- Sincronização de scroll: `scroll` event listener em todas as `.pm-grid-cells` propaga `scrollLeft`
- Régua de tick marks: linha extra `.pm-grid-ruler-row` abaixo do waffle, com spans `.pm-grid-tick` a cada posição e `.pm-grid-tick--label` a cada múltiplo de 5
- Ticks: altura 10px, borda-left azul translúcida; labels: negrito, borda mais opaca, numeral tabular
- CSS: ticks sem hover (override `transform: none; box-shadow: none`)

**KPI Strip:** 3 cards glassmorphism em grid 3 colunas
- Valor: `Sora 700`, 1.75rem, `--color-primary-dark`
- Tooltips nativos (`title=""`) em cada valor KPI (adicionado em `f4682bb`)

**Tab Bar (`.pm-card-header`):** gradiente `--gradient-panel-header`
- Abas inativas: `rgba(194,237,231,.60)`, ícone `opacity: 0.88`
- Aba ativa: fundo `rgba(255,255,255,.96)`, cor `--color-primary-dark`, sombra superior
- Pseudo-elemento `::after` cobre o border-bottom do header
- Navegação por teclado: ArrowLeft/ArrowRight/Home/End (adicionado em `f4682bb`)

**Área do gráfico:** Chart.js horizontal bar stacked
- Overlay de erro `.pm-chart-error` sem destruir o canvas (adicionado em `f4682bb`)

### 5.5 Avaliação Painel Multinível (`/indicadores/avaliacao-painel/`)

**Arquivo CSS:** `avaliacao-painel.css`

**Tab Bar:** mesma estrutura que Painel Multinível; ícone inativo `opacity: 0.88`

**Filtros em cascata:** Setor → Estrutura (grid 2 colunas)

**Filtros com Combobox (commit `4366baf`):**

- Substituídos `<select>`/`<datalist>` por componente `Combobox` JS customizado
- Campos: Instância de Governança (primeiro) → Setor (segundo)
- Preenchimento bidirecional: selecionar Instância → Setor preenchido automaticamente; selecionar Setor → filtra Instâncias
- Dropdown com `role="listbox"` / `role="option"`, busca por digitação com `<mark>` no trecho digitado
- Botão `×` de limpar + chevron toggle + navegação ArrowUp/Down/Enter/Escape

**Empty State (`#ap-placeholder`):**
- Ícone SVG clipboard (44px, `opacity: 0.30`)
- Texto em `<span id="ap-placeholder-text">` (itálico, `#6a8fa0`)
- Estado de erro `.ap-placeholder--error`: ícone vermelho + texto em `#b03030`
- Adicionado no commit `f4682bb`

**Modal Ficha Técnica:**
- Overlay fullscreen com `backdrop-filter`
- Trap de foco (Tab/Shift+Tab + Escape)
- Botão PDF abre janela de impressão

### 5.6 Nota País (`/indicadores/nota-pais/`)

**Arquivo CSS:** `nota-pais.css`

- Mapa mundi com Leaflet, marcadores por país signatário da CHAMP
- Sidebar de filtros (mesmo padrão do mapa georreferenciado)
- FAB mobile com bottom sheet
- KPI strip com grid 2×2 no mobile
- Scroll-to-top **oculto** nesta página (mapa full-screen)

### 5.7 Financiamento Climático (`/indicadores/financiamento-climatico/`)

**Arquivo CSS:** `financiamento-climatico.css`

**Filtros:** MultiSelect com checkboxes, search interno, dropdown inteligente (abre para cima se sem espaço)
- Mobile: `position: fixed` com backdrop

**Gráficos (Plotly):**
- Setor: barras verticais top 5 (cor `#2c7873`)
- Origem: barras horizontais com paleta multicor
- Ente Federativo: donut chart (hole 0.44)
- Fade suave (opacity 0.25 → 1) ao trocar filtros (adicionado em `f4682bb`)

**Tabela:** paginada (10 registros), exportacao CSV

**Comportamento dos filtros (2026-09-11):**
- Estado inicial: nenhum filtro marcado nos dropdowns (Set vazio = todos ativos); graficos e tabela exibem todos os dados
- Ao selecionar filtros: graficos E tabela filtram simultaneamente (carregarTabela agora envia _getFilters() igual a carregarGraficos)
- Filtro "Nivel de Governo": opcoes hardcoded ["Federal", "Estadual", "Municipal"] (campo ente do banco sempre vazio); filtragem no backend usa colunas federal/estadual/municipal

### 5.8 Mapa Georreferenciado (`/indicadores/mapa-georreferenciado/`)

**Arquivo CSS:** `mapa-georreferenciado.css`

**Layout:** sidebar (260px, fundo `#1a3d4d`) + área do mapa flex-1

**Marcadores Leaflet:**
- Verde `#4CAF50`: com financiamento
- Laranja `#F4511E`: sem financiamento (toggle)
- Raio por porte: Capital=20px, Acima 80k=11px, Abaixo 80k=5px
- Canvas renderer (evita bug de translate3d no html2canvas)

**Overlay do Brasil:** polígono simplificado `#1a4a2e`, `fillOpacity: 0.22`

**Painel de totais:** card branco `position: absolute` no canto superior direito

**Legenda:** card branco `position: absolute` no canto inferior direito
- Ícone de tamanho de círculo por porte

**FAB de filtros (mobile):**
- `position: absolute`, bottom-left, `border-radius: 50%`
- Oculto com `opacity: 0; pointer-events: none` quando sidebar aberta (`body.mg-sidebar-open`)

**Badge de filtros ativos:**
- `<span class="mg-filter-count-badge">` no botão "Limpar filtros"
- Fundo `rgba(255,255,255,.90)`, texto `#1a3d4d`, oculto quando count=0

**Sidebar mobile:** fecha imediatamente ao selecionar filtro (sem delay — era 350ms antes)

**localStorage:** filtros persistem entre reloads (`mg-filtros` key)

**Scroll-to-top:** oculto (mapa full-screen)

---

## 6. Responsividade Mobile

### Breakpoints

| Breakpoint | Contexto principal                                |
|------------|---------------------------------------------------|
| `≤ 900px`  | Sidebar do mapa → FAB + bottom sheet              |
| `≤ 860px`  | Landing page → 1 coluna                           |
| `≤ 768px`  | Hamburger nav, MultiSelect mobile fixed           |
| `≤ 600px`  | Charts Chart.js menores                           |
| `≤ 480px`  | Abas mobile: flex:1, ícone+label, padrão iOS      |

### Hamburger Menu

Ativo em `≤768px`. Botão `≡`/`×`, aria-expanded, fecha ao clicar em link.

**Redesenho (2026-09-03, base.css v6):**
- `.rb-nav-links` em mobile: `position: absolute; top: 100%; left: 0; right: 0` relativo ao `.rb-header-wrapper`
- Dropdown full-width imediatamente abaixo do header, background `#0d1640`, shadow profunda
- JS eleva `.rb-header-wrapper` para `z-index: 2300` ao abrir (acima dos sidebars de filtro z-index: 2100)
- Fecha ao clicar fora do header (`document.click` guard)

### Abas Mobile

Commit `f13438a` + `0cf9be1`:
- `flex: 1` — largura igual (padrão iOS/Android)
- Layout: ícone em cima + label abreviado (`data-short`)
- Label full: `font-size: 0` com `::after { content: attr(data-short); font-size: 0.59375rem }`

### Mapas Mobile

- Sidebar vira bottom sheet com FAB flutuante (commit `51ccb3e`)
- Altura: `100vh - 96px` (header ~46px + nav ~42px + buffer 8px) + `100svh` fallback
- FAB some quando sidebar aberta

### Footer Mobile

Redesenhado no commit `181ea3a`: 3 colunas → coluna única com logos alinhados.

### Tabela Financiamento Mobile

Commit `42e60f9`: layout de card (cada linha vira card com `data-label`).

### Melhorias Mobile UX/UI (2026-09-03 — base.css v7, metodologia.css v21, nota-pais.css v8, mapa-georreferenciado.css v6)

**PT/EN pill empilhado verticalmente no mobile (base.css v7):**
- Problema: `.rb-lang-form { position: absolute; bottom: -26px }` sobrepunha logo FNP no mobile
- Solucao: na media query 768px, `.rb-header-logo { flex-direction: column; align-items: flex-end; gap: 4px }` + `.rb-lang-form { position: static }`
- Pill passa a empilhar abaixo do logo FNP dentro do flex container; altura total ~60px (menor que o logo Radar 68px)

**Timeline Metodologia — layout vertical em mobile (metodologia.css v21):**
- Problema: timeline horizontal com scroll-x dificil de usar em telas pequenas
- Solucao em `≤600px`: scroll-x desativado, `.meto-timeline-track { flex-direction: column; gap: 16px }`, `.meto-tl-event { flex-direction: row; align-items: flex-start }`, `.meto-tl-year-bubble { position: static; min-width: 60px }`, `.meto-tl-connector { display: none }`, linha horizontal (`::before`) ocultada
- Resultado: cada evento como linha horizontal (bolha do ano | card)

**Mapas full-screen (Google Maps pattern) em mobile — (nota-pais.css v8, mapa-georreferenciado.css v6):**
- Problema: mapas a `65vh` em 900px eram pequenos demais; KPI strip empurrava mapa para cima
- Solucao: a partir de 900px, mapas passam a `height: calc(100svh - 88px)` (88px = header mobile)
- KPI strip fica abaixo do mapa, acessivel via scroll — mesmo padrao do Google Maps
- Tanto `.np-map-container` quanto `.mg-map-area` recebem a nova altura no breakpoint 900px

### Auditoria Mobile Completa (2026-09-03)

Correcoes aplicadas em 9 arquivos CSS (base.css v5, inicio.css v12, landing.css v11, avaliacao-painel.css v9, painel-multinivel.css v12, mapa-georreferenciado.css v5, financiamento-climatico.css v5, nota-pais.css v7):

**Bug critico — menu hamburger invisivel:**
- `.rb-nav-hamburger span`: `background: var(--hdr-700)` (#101d4f = mesmo tom do header) trocado por `rgba(255,255,255,0.85)`

**Touch targets (WCAG 2.1 AA — minimo 44px):**
- Todos os selects, inputs, botoes de acao, sidebar-close e FABs elevados para `min-height: 44px` ou `height: 44px`
- `.lp-panel-arrow`: 34px elevado para 44px
- `.fc-page-btn`: 28px elevado para 40px
- `.np-search-btn`: 32px elevado para 44px

**Textos legiveis (minimo ~11px em mobile):**
- `ini-card-eyebrow` (9px) e `ini-card-link` (11px) elevados para 12px
- 9 textos da landing abaixo de 11px corrigidos no breakpoint 580px
- `ap-niveis-atual-tag`: 8px elevado para 11px
- `fc-table tbody td::before`: 9.6px elevado para 11px
- `np-kpi-label`: 9px (900px) e 8.5px (480px) elevados para 11px e 10px

**Layout mobile:**
- `.pm-grid-row-label` em coluna: border-right / margin-right / text-align resetados
- `.pm-grid-cells`: `overflow: hidden` trocado por `overflow-x: auto` (scroll horizontal visivel)
- `.fc-table-wrap`: `overflow: hidden` trocado por `overflow-x: auto` (habilitado entre 769-1100px)
- `.mg-popup` em 320px: `min-width: 0; max-width: calc(100vw - 32px)`

---

## 7. Acessibilidade

Implementada no commit `55ef5ec` seguindo **WCAG 2.1 AA**.

### Medidas implementadas

| Área                  | Implementação                                                         |
|-----------------------|-----------------------------------------------------------------------|
| Skip link             | `<a href="#rb-main-content" class="rb-skip-link">` visível no foco    |
| Roles ARIA            | `role="tablist"`, `role="tab"`, `role="tabpanel"` nos painéis         |
| `aria-selected`       | Atualizado dinamicamente nas abas ao trocar eixo                      |
| `aria-controls`       | Tab → tabpanel vinculados por ID                                      |
| `aria-live="polite"`  | Área da tabela de avaliação notifica leitores de tela                 |
| `aria-labelledby`     | Tabpanel nomeado pelo tab ativo                                       |
| Navegação por teclado | ArrowLeft/Right/Home/End nos tabs (commit `f4682bb`)                  |
| Trap de foco          | Modal Ficha Técnica: Tab/Shift+Tab + Escape                           |
| `aria-hidden="true"`  | Todos os SVGs decorativos                                             |
| `alt=""` em ícones    | Ícones de tab com `alt=""` (decorativos)                              |
| `loading="lazy"`      | Imagens não críticas na landing page                                  |
| `role="status"`       | Loaders e placeholders                                                |
| Contraste             | Todos os textos principais ≥ 4.5:1 (AA)                               |

### SVG Loaders — padrão

`stroke-width="2"` para spinners de carregamento (normalizado em `f4682bb`).
Ícones informativos: `stroke-width="2.2"`.

---

## 8. Melhorias de UX/UI

Implementadas no commit `f4682bb` (sessão de auditoria completa, 23 itens):

### Alta Prioridade

| Item | Descrição | Arquivo(s) |
|------|-----------|------------|
| A1 | Tratamento de erros de API com feedback visual | `avaliacao-painel.js`, `painel-multinivel.js` |
| A2 | Navegação por teclado ArrowLeft/Right/Home/End nos tabs | `avaliacao-painel.js`, `painel-multinivel.js` |
| A3 | FAB some ao abrir sidebar no mobile | `mapa-georreferenciado.html`, `.css` |
| A4 | Remove delay de 350ms no fechamento da sidebar | `mapa-georreferenciado.html` |

### Média Prioridade

| Item | Descrição | Arquivo(s) |
|------|-----------|------------|
| B1 | Empty state com ícone SVG clipboard + texto estruturado | `avaliacao-painel.html`, `.css` |
| B2 | Badge contador de filtros ativos no botão "Limpar filtros" | `mapa-georreferenciado.html`, `.js`, `.css` |
| B3 | Normaliza `stroke-width="2"` em loaders SVG | `avaliacao-painel.html`, `painel-multinivel.html` |
| B4 | Botão scroll-to-top global (aparece após 400px) | `base.html`, `components.css` |
| B5 | Fade suave nos gráficos de financiamento ao trocar filtros | `financiamento-climatico.js` |
| B6 | Opacidade ícones de tab inativo: 0.72 → 0.88 | `avaliacao-painel.css`, `painel-multinivel.css` |

### Baixa Prioridade

| Item | Descrição | Arquivo(s) |
|------|-----------|------------|
| C1 | Componente `.rb-page-intro` padronizado | `components.css` |
| C2 | Componente `.rb-empty-state` padronizado | `components.css` |
| C3 | Persistência de filtros do mapa via localStorage | `mapa-georreferenciado.js` |
| C4 | Tooltips nativos (`title=""`) nos valores KPI | `painel-multinivel.html` |

### Polimento Profissional (commit `d82d7b6`)

- Meta tags Open Graph e Twitter Card
- Favicon SVG + apple-touch-icon
- Ano do copyright dinâmico: `{% now "Y" %}`
- Typo: "Inicio" → "Início"
- `scroll-behavior: smooth` no `html`
- `@media print` styles nos painéis
- `robots.txt` via Django TemplateView
- Card "Ecossistema" (em breve): link morto → `<span aria-disabled="true">` + badge

---

## 9. Histórico de Alterações

| Data       | Commit    | Descrição                                                       |
|------------|-----------|-----------------------------------------------------------------|
| 2026-04-14 | `9f16467` | Primeiro commit do projeto                                      |
| 2026-04-15 | `0184cea` | Layout inicial — página início, header e rodapé                 |
| 2026-04-24 | `9a7fa06` | Header e nav padronizados em todas as páginas                   |
| 2026-04-24 | `41c5600` | Painel Multinível com Chart.js                                  |
| 2026-05-04 | `091f596` | Redesign Metodologia com glassmorphism e hero zone              |
| 2026-05-05 | `b283ffa` | Página Avaliação Painel Multinível                               |
| 2026-05-07 | `03c178f` | Página Mapa Georreferenciado com Leaflet                        |
| 2026-05-12 | `788d560` | Página Financiamento Climático com gráficos e filtros           |
| 2026-05-12 | `d4dd9bd` | Página Nota País com mapa mundi                                 |
| 2026-05-14 | `b55d2a2` | Redesign visual global — glassmorphism                          |
| 2026-05-14 | `e0565ff` | Header/rodapé verde-escuro, menu branco, fundo `#bdd6e0`        |
| 2026-08-27 | —         | Landing Page v6: hero HUD animado, ícones Lucide, cards verticais |
| 2026-05-19 | `ab11c10` | Landing page vira página inicial (`/`)                          |
| 2026-05-20 | `33ae061` | Responsividade mobile completa + hamburger menu                 |
| 2026-05-20 | `0cf9be1` | Abas mobile: ícone + label abreviado (padrão iOS/Android)       |
| 2026-05-20 | `f13438a` | Abas mobile: flex:1 (largura igual)                             |
| 2026-05-20 | `51ccb3e` | Mapas: sidebar → FAB + bottom sheet no mobile                   |
| 2026-05-22 | `46cc5a5` | Design tokens iniciais em `base.css`                            |
| 2026-05-25 | `dc69471` | Header reorganizado 3 colunas, logos harmonizados               |
| 2026-05-25 | `f54ef12` | Logo Radar Brasil adicionado ao header (esquerda)               |
| 2026-05-28 | `f4649e0` | Remove texturas — cor sólida `#1B3333` + fundo `#bdd6e0`        |
| 2026-06-08 | `55ef5ec` | Acessibilidade WCAG 2.1 AA em toda a plataforma                 |
| 2026-06-09 | `d82d7b6` | Polimento profissional: meta tags, favicon, robots.txt, print   |
| 2026-06-10 | `4c53e08` | Remove apps e arquivos boilerplate sem uso                      |
| 2026-06-10 | `9ac604a` | Design system completo: `tokens.css` + `components.css`         |
| 2026-06-10 | `f4682bb` | 23 melhorias de UX/UI: erros, teclado, empty state, FAB, etc.   |
| 2026-06-10 | `5380679` | Logos parceiros no rodapé: `height` 72px → 44px                 |
| 2026-06-10 | `f8cb3e3` | Scroll-to-top oculto em páginas de mapa (conflito com legenda)  |
| 2026-07-02 | `4366baf` | Avaliação Painel: filtros substituídos por combobox customizado |
| 2026-07-02 | `09f10d6` | Rodapé: copyright em linha própria abaixo das colunas           |
| 2026-07-02 | `abd7175` | Rodapé: centralização do copyright corrigida (flex)             |
| 2026-07-03 | `bd6c8a5` | Avaliação Painel: texto de instrução do empty state atualizado  |
| 2026-07-13 | `011fa3c` | Popup do mapa: largura 290–320px para Perfil Investimento       |
| 2026-07-22 | (branch)  | i18n: seletor PT\|EN no header, `{% trans %}` na nav e subtítulo|
| 2026-07-22 | (branch)  | i18n full-coverage: 9 templates + 5 JS files, 236 strings EN    |
| 2026-07-22 | (branch)  | i18n fix: Avaliação Painel — eixo title, filter labels EN       |
| 2026-07-22 | (branch)  | i18n fix: varredura completa — 15 strings PT restantes corr.    |
| 2026-07-23 | (branch)  | ficha técnica: links clicáveis em nome, órgão e arcabouço       |
| 2026-07-23 | (branch)  | ficha técnica: cor dos links herda cor original do texto         |
| 2026-08-18 | `c2e87e4` | Filtros Financiamento: todos selecionados por default (remove defaultCount) |
| 2026-08-18 | `bbe5fbe` | Tabela mobile: layout empilhado, cabeçalho navy, repasses agrupados |
| 2026-08-24 | (pendente)| Página Início: redesign editorial — paleta papel+jade+barro, Fraunces/Public Sans/IBM Plex Mono, hero com indicadores, fichas de dossiê assimétrico, seção institucional |
| 2026-08-24 | (pendente)| Página Início: revert completo para estado `bbe5fbe` (2×2 glassmorphism, ícones SVG, cabeçalho navy) |
| 2026-08-24 | (pendente)| Ícones página Início: remove radial-gradient + inset shadow do `.ini-icon-wrap`; fundo flat `rgba(38,69,132,.08)` + borda |
| 2026-08-24 | (pendente)| Landing page: botão "Ver Agenda" → estado desabilitado `.lp-btn-side--soon` com badge "Em breve" |
| 2026-08-25 | (pendente)| Metodologia: hero single-column centrado, pills reordenadas, escala de avaliação movida para o fim da sidebar |
| 2026-08-25 | (pendente)| Metodologia: pip-4 corrigida — `#264584` → `#72be79` (verde Nível 4 do Painel Multinível) |
| 2026-08-25 | (pendente)| Financiamento: label filtro "Ente Federado" → "Nível de Governo" |
| 2026-08-25 | (pendente)| Layout global: `min-height: 70vh` → `0` em `.rb-main` (base.css, metodologia.css, mapa-georreferenciado.css) — footer visível sem scroll |
| 2026-08-25 | (pendente)| Footer wave: `height: 90px` → `50px` (desktop) e `50px` → `35px` (mobile) — reduz zona invisível da onda (mesma cor do fundo), tornando o dark navy visível quando scroll-to-top aparece |
| 2026-09-02 | pendente  | Header: nav integrada na barra azul (mesma linha dos logos); layout grid 3 colunas `auto 1fr auto`; header sticky; nav visível na landing |
| 2026-09-02 | pendente  | Header: logo Radar Brasil 124px, logo FNP 62px, alinhados pelo eixo central; pill PT/EN flutuante abaixo do logo FNP |
| 2026-09-02 | pendente  | Nav: links brancos `rgba(255,255,255,0.78)` no fundo navy; active com `border-bottom: 2px solid #fff`; fonte `1.051rem` |
| 2026-09-03 | pendente  | Nav: aba "Inicio" ocultada (`display:none`); "Painel Multinivel" → "Paineis"; "Avaliacao Painel Multinivel" → "Componentes" |
| 2026-09-03 | pendente  | Nivel 5 cor: azul #7aaed4/#A5C8ED substituido por verde escuro #27ae60 em todos os componentes (waffle, modal, badge, pip, escala) |
| 2026-09-03 | pendente  | Painel Multinivel waffle: largura do label fixada em 200px para alinhar celulas horizontalmente; flex-wrap nowrap + overflow hidden |
| 2026-09-03 | pendente  | Metodologia Escala de Avaliacao: adicionadas regras .meto-scale-pip.pip-N para exibir pips coloridos 1-5 |
| 2026-09-03 | pendente  | Metodologia v11: 6 secoes novas — piramide federalismo, carrossel 3 fotos, timeline horizontal, 4 cards definicao, 4 cards eixo/criterios, escopo + stats |
| 2026-09-03 | pendente  | Painel Multinivel: card "Explorar eixos" removido; KPI "Niveis de Maturidade" → "Niveis de Avaliacao"; KPI instancias dinamico por eixo |
| 2026-09-03 | pendente  | Metodologia: "Federalismo Climatico" corrigido para maiusculas em titulos e conceito box; "Como avaliamos" e "O que avaliamos" com bg branco |
| 2026-09-03 | pendente  | Avaliacao Painel: Nivel 5 com badge aprimorado (estrela, borda glow); descritivo completo no parametro; modal "Ver niveis" com escala 1-5 |
| 2026-09-03 | pendente  | Grafico Painel Multinivel: Chart.js bar substituido por grid heatmap — celulas coloridas por nivel, 1 linha por criterio, legenda compacta |
| 2026-09-02 | pendente  | Logos SVG do Radar Brasil atualizados (nova identidade visual); cards PNG do Inicio removidos; HUD atualizado |
| 2026-09-02 | pendente  | Texto "RADAR BRASIL / Impulsionando a Acao Climatica Federativa" removido do header |
| 2026-09-03 | pendente  | Refinamento visual senior: Escala de Avaliacao com barra gradiente; pips 40px uppercase; separador waffle label/celulas; acento lateral modal "Ver Niveis" |
| 2026-09-03 | pendente  | Metodologia cards definicao: icones redesenhados (layers/sliders/barras/grade), container 52px, SVG 26px, variante de cor sutil por card |
| 2026-09-03 | pendente  | Nivel 5: cor aprofundada para `#1a4a35` (verde floresta escuro) em todos os componentes — waffle, modal, badge, pip, escala, API |
| 2026-09-04 | (HEAD)    | i18n: auditoria EN completa — 86 strings novas em django.po (245→331); landing page totalmente traduzida em desktop e mobile |
| 2026-09-04 | (HEAD)    | fix mobile: modal Ver Niveis centralizado; badge Nivel 5 verde; Linha do Tempo sem clip; pill PT/EN lado a lado logo FNP; nav slimmer |
| 2026-09-04 | (HEAD)    | Header mobile: pill PT/EN removida do header; globo + PT/EN no fundo do dropdown hamburger (padrao C40 Cities); FNP logo 36px |
| 2026-09-08 | (HEAD)    | Header global: substituido body::before por box-shadow no .rb-header-wrapper para cobrir gap de renderizacao sem adicionar altura visual (base.css v15) |
| 2026-09-08 | pendente  | Metodologia: fix bolinha SVG flutuando (opacity="0" + animate snap) |
| 2026-09-08 | pendente  | Metodologia: carrossel lateral substituido por scroll-stack — fotos sobem com scroll, bordas visiveis em empilhamento, texto fixo no sticky panel (metodologia.css v25) |
| 2026-09-08 | pendente  | Metodologia scroll-stack v32: layout estilo Medellin — sem fundo navy, foto como card flutuante (6vh/14vw margins, radius 20px, shadow), texto navy, animacao via wheel-only sobre photos container |
| 2026-09-08 | pendente  | Metodologia mobile: timeline redesenhada (foto 3) — ano grande left-aligned, linha vertical tracejada, conector dot + dash horizontal (metodologia.css v25) |
| 2026-09-09 | pendente  | Metodologia mobile: toque/swipe nas fotos — tap/swipe-left avanca foto; swipe-right volta; ciclo entre 4 fotos via display:block/none |
| 2026-09-09 | pendente  | Painel Multinivel mobile v17: min-width:0 corrige overflow das celulas waffle — containers flex nao mais se expandem alem do card |
| 2026-09-09 | pendente  | Avaliacao Painel modal mobile v14: inset:88px_0_0 no overlay inicia modal geometricamente abaixo do header (substituindo padding-top) |
| 2026-09-09 | (HEAD)    | Header logos alinhados: Radar Brasil igualado ao FNP em todos os breakpoints (desktop 62px, 1280 50px, 1024 44px, mobile 36px); pill position:absolute top:100% margin-top:4px; padding header-top 6px/36px simetrico (base.css v17) |
| 2026-09-09 | (HEAD)    | Logo Radar Brasil +20%: 74px desktop (era 62px), FNP mantido 62px; grid align-items:center centraliza ambos no mesmo eixo; padding-bottom 30px para espaco simetrico 6px/6px (base.css v18) |
| 2026-09-09 | (HEAD)    | Metodologia Calculo v38: formulas corrigidas (NP=[Σ(C-1)+(Cx·2)]/(ΣC+1); NE=[Σ(NPa·Fr)]/ΣFr); legenda de variaveis adicionada abaixo de cada card; contagem Governanca 31->32 |
| 2026-09-09 | (HEAD)    | Metodologia Calculo v41: MathML displaystyle="true" + mrow raiz corrige layout das formulas -- tudo na mesma linha horizontal em vez de empilhado; remove display:block do CSS que conflitava com flex container |
| 2026-09-09 | (HEAD)    | Metodologia v42: border-top 1.5px rgba(38,69,132,.12) em meto-timeline-section -- linha divisoria sutil entre scroll-stack de fotos e secao Historico |
| 2026-09-09 | (HEAD)    | Mapa Georreferenciado v9/js v2: popup Leaflet limitado a 100vw-24px em mobile (<=900px); minWidth/maxWidth no bindPopup calculados com Math.min para nao exceder viewport |
| 2026-09-09 | (HEAD)    | Mapa Georreferenciado v10/js v3: bottom sheet mobile (pattern Google Maps) -- clique no marker desliza card de baixo para cima; mapa permanece visivel; popup Leaflet desabilitado em <=900px |
| 2026-09-09 | (HEAD)    | Mapa Georreferenciado v11/js v4: redesign visual do bottom sheet -- cabecalho branco Sora bold, badge pill, valores right-aligned bold, secao programas fundo cinza, CTA navy full-width (pattern IFEM) |
| 2026-09-09 | (HEAD)    | Mapa Georreferenciado v9/js v2: bottom sheet mobile definitivo -- visual identico ao popup desktop (cabecalho navy, rows, programas), sem reestilizacao; popup Leaflet desabilitado em mobile |
| 2026-09-09 | (HEAD)    | Mapa Georreferenciado css v10: fix flex-wrap -- .mg-sheet-body .mg-popup-prog-meta flex-wrap:nowrap garante que status badge e valor aparecem na mesma linha no sheet full-width (idêntico ao popup desktop) |
| 2026-09-09 | (HEAD)    | Mapa Georreferenciado css v11: card overlay centralizado mobile -- position fixed top 50% left 50%, animacao scale+fade, spring cubic-bezier; substitui bottom sheet; conteudo identico ao popup desktop |
| 2026-09-09 | (HEAD)    | Mapa Georreferenciado css v12/js v3: autocomplete de municipio -- dropdown com ate 8 sugestoes normalizadas (nome+UF), navegacao por teclado, fechamento automatico do painel de filtros ao selecionar |
| 2026-09-11 | (HEAD)    | Metodologia css v43: card-link de Nota Metodologica -- iframe da capa do PDF escalado 13.44% (80x113px), chip chip + titulo + CTA "Abrir documento", hover spring; PDF comitado em static/doc/ |
| 2026-09-17 | (HEAD)    | Nova pagina Sobre: hero compacto badge "Sobre o Radar Brasil", placeholder Fact Sheet, secoes de federalismo + scroll-stack de 4 fotos + linha do tempo movidas de metodologia.html; FAQ 10 perguntas com accordion aria-expanded; sobre.css v1 |
| 2026-09-17 | (HEAD)    | Menu global reordenado: "Sobre" como primeiro item (novo), "Nivel Pais" mantido ultimo (apos Mapa Georreferenciado) |
| 2026-09-17 | (HEAD)    | Metodologia v45: hero compacto substituindo hero completo; criterios de cada eixo viram botoes expansiveis com chevron rotativo, painel de definicao + parametros de nivel; caixa de Fator de Relevancia com Peso 1/2/3 e exemplos; texto "instancia" trocado por "componente"; texto introdutorio do Calculo atualizado; "Para saber mais..." removido; `.meto-nota-desc` adicionada com borda lateral navy |
| 2026-09-17 | (HEAD)    | Nivel Pais mapa: todos os paises cinza (`#B0BCC8`), Brasil azul navy (`#264584`) -- visualmente destaca o Brasil no contexto CHAMP; filtro regional mantém Brasil azul em qualquer selecao |
| 2026-09-17 | (HEAD)    | Fix Russia cinza no mapa Nota Pais: mouseout handler corrigido para restaurar cinza (#B0BCC8) em vez de CONTINENT_COLORS["Europe"] azul (#4E80C5) |
| 2026-09-17 | (HEAD)    | Nota Metodologica (metodologia.css v52): bloco meto-nota-block movido de volta para dentro de meto-scope-text-col (apos timeline de abrangencia); capa reduzida 260x368px → 200x283px; gap 48 → 28px; border-top e padding-top removidos; stats sidebar continua visivel ao lado |
| 2026-09-17 | (HEAD)    | Sobre (sobre.css v7): linha fantasma entre "Por que avaliar..." e secao de fotos removida com border-top: none no meto-scroll-section e border-bottom: none no meto-federalism-section no contexto da pagina Sobre |
| 2026-09-17 | (HEAD)    | Sobre (sobre.css v9): Fact Sheet restaurado como infografico nativo HTML/CSS -- grid 2 colunas (1fr 1fr), painel esquerdo com header navy escuro + 3 colunas icones + grafico donut semicirculo SVG (32/18/18/30) + legenda 2x2; painel direito fundo cinza-azul + bolhas escalonadas EIXOS/CRITERIOS/PARAMETROS + secao Fatores Predominantes com chips Peso 3/2/1; responsivo mobile (1 coluna) |
| 2026-09-17 | (HEAD)    | Sobre (sobre.css v10): redesign do Fact Sheet para fidelidade ao design Visme de referencia -- sb-info-dark-zone (header+colunas fundo navy #101d4f), sb-info-orb (circulo 58px border-radius:50% fundo semitransparente branco, icone SVG branco), texto das colunas branco/rgba(255,255,255,.82), bolhas direitas navy escuro #172c62 com texto branco, sb-info-factors fundo #101d4f com sb-info-factors-pill (#1e3575 arredondado), sb-info-factors-chevrons (dois chevrons CSS diagonais cor rgba(165,195,230,.70)), sb-info-factors-list items brancos, sb-info-right fundo #c8d8ea, grafico horseshoe 270 graus com rotate(135) |
| 2026-09-18 | (HEAD)    | Sobre (sobre.css v12): reconstrucao completa seguindo design system -- paleta #1f3350/#3c4d6b/#4a5b78/#a9c1e0/#cfdcef; header navy-700 com padding-bottom 80px; circulos brancos 72px sobrepostos margin-top -44px; cards navy-900 com ::before tail apontando para cima; eval fundo #cfdcef; steps com badge navy sobrepos pill navy-900; highlight fundo navy-900 com pill #cfdcef texto dark; chevrons U+2304 empilhados em #a9c1e0 |
| 2026-09-18 | (HEAD)    | Sobre (sobre.css v13): redesign total com design system do usuario -- duas fact-sheets empilhadas (594x820px e 583x772px); paleta navy #161c4e / slate #536084 / blue #adc6e5; Sheet01-hero: 3 info-cards com round-icon 90px + card-body pill border-radius:62px absolutamente posicionados; gauge semicirculo conic-gradient com ::after furo branco (substitui SVG horseshoe); Sheet01-evaluation: speech-bubble arredondado #adc6e5 + speech-tail triangulo CSS; Sheet02: method-pills staircase com pill-label circulo slate; factor-title #adc6e5 com ::before/::after cantos navy recortados; chevrons duplos via border-right+border-bottom+rotate(45deg) |
| 2026-09-18 | (HEAD)    | Sobre (sobre.css v14): 5 ajustes finos -- card-01 avatar-principal.svg (56px); card-body top:64px+min-height:248px (fix corte); conic-gradient reescrito para 180deg visiveis (58.8/33.1/33.1/55.1 graus, 4 cores); speech-tail apontando para baixo; pills top:64/150/236px (fix corte); factor-title::before/::after movidos para o TOPO (abaulados superiores) |
| 2026-09-18 | (HEAD)    | Sobre (sobre.css v11): segunda rodada de fidelidade ao design de referencia -- sb-info-callout (speech bubble em #c0d8f0 com triangulo CSS ::after apontando para o grafico), sb-info-chevron refeito com ::before/::after de barras anguladas formando V real (rotate 35deg), sb-info-factors-pill em #3558a0 (azul medio visivelmente mais claro que fundo #0f1c47), sb-info-right background #d4e5f5, orb 64px, texto das colunas text-align justify |
| 2026-09-23 | (pendente)| Componentes/Avaliacao Painel (avaliacao-painel.css v15): fix modal ficha tecnica -- .ap-modal-overlay z-index 1000 era menor que .rb-header-wrapper (1001), header sticky cobria o cabecalho do modal (titulo/PDF/X) ao rolar a pagina; corrigido para z-index 1100 |
| 2026-09-23 | (pendente)| Header Global (base.css v19): fix menu quebrando linha em notebooks -- com fonte cheia os 7 itens so cabiam numa linha a partir de ~1570px; breakpoints 1280/1024px encolhiam fonte mas nao eram suficientes, menu quebrava em 2-3 linhas entre ~769-1565px; breakpoint do hamburger estendido de 768px para 1600px (acima disso menu em linha, abaixo colapsa para dropdown, nunca mais quebra); testado com Playwright em 16 larguras (375-1920px) -- **REVERTIDO na entrada seguinte, ver v20** |
| 2026-09-23 | (pendente)| Header Global (base.css v20): revisao do fix acima apos feedback do usuario ("desktop tem que ficar desktop, nao hamburger") -- hamburger em 1600px revertido; nova abordagem com 6 degraus de encolhimento fluido (fonte 1.051rem->0.625rem, padding 18px->5px, logo Radar 74px->42px, logo FNP 62px->34px nos breakpoints 1600/1440/1300/1180/1080/980px) mantem o menu completo em uma linha ate 920px; hamburger so entra abaixo de 900px (janela estreita/tablet, nao notebook real); degraus encontrados empiricamente com Playwright headless, testado em 31 larguras incluindo todas resolucoes comuns de notebook |
| 2026-09-23 | (pendente)| Landing (landing.css v13): fix chips do card "Knowledge in Action" quebrando linha em EN -- "Dashboards"+"Maps"+"Data" ultrapassavam a largura do card por poucos pixels (cabia em PT com "Painéis"/"Mapas"/"Dados"); .lp-info-chip padding reduzido de 3px 10px para 3px 8px (minimo medido com Playwright: 9px), + white-space:nowrap |
| 2026-09-23 | (pendente)| Sobre (sobre.css v25): fix legenda do gauge descentralizada -- animation fs-up (v23) sobrescrevia o transform:translateX(-50%) de centralizacao da .legend com translateY, perdendo o -50% em X permanentemente (fill-mode:both); nova keyframe fs-up-centered reafirma translateX(-50%) em todo frame; testado com Playwright headless (centro legenda == centro sheet) |
| 2026-09-23 | (pendente)| Sobre (sobre.css v24): fix overflow horizontal fantasma -- .fact-sheets full-bleed escalado 1.4x criava caixa invisivel maior que a viewport, gerando scrollbar horizontal na pagina sem conteudo visivel; corrigido com overflow-x:hidden em .sb-infographic; confirmado via Playwright (scrollWidth == innerWidth) |
| 2026-11-17 | (pendente)| Mapa Georreferenciado (js v8): Brasil aparecia como blob isolado sem contexto (poligono simplificado proprio, sem fronteiras de paises vizinhos nem o resto do mundo) -- trocado pelo mesmo GeoJSON mundial do Nivel Pais (GEOJSON_URL, Natural Earth), com todos os paises em cinza (#B0BCC8) e Brasil em navy (#264584), fronteiras brancas; zoom/centro do mapa continuam fixos no Brasil (diferente do Nivel Pais, que abre com zoom mundial) |
| 2026-11-17 | (pendente)| Mapa Georreferenciado (js v9): bolinhas de "Financiamento" ficavam camufladas sobre o preenchimento navy do Brasil (mesmo #264584 dos dois) -- COR_FINANCIAMENTO trocada para dourado #FFCC3C, mesmo tom ja usado em .rb-brasil-badge-* (base.css) pra destacar sobre o navy; "Sem Financiamento" continua laranja-vermelho #F4511E, visualmente distinto -- **revertido no v10 abaixo a pedido do usuario** |
| 2026-11-17 | (pendente)| Mapa Georreferenciado (js v10): usuario nao gostou do dourado; revertido COR_FINANCIAMENTO para o azul original #264584; Brasil deixa de ser preenchimento solido e volta a ser um veu translucido (fillColor/color #264584, fillOpacity 0.22, border opacity 0.50) -- mesmo valor exato usado antes do redesign dos mapas (quando havia tiles OSM por baixo); paises vizinhos continuam solidos (#B0BCC8, fillOpacity 1) pra manter a delimitacao de fronteira pedida na rodada anterior |
| 2026-11-17 | (pendente)| Mapa Georreferenciado (js v11): veu em fillOpacity 0.22 sobre fundo branco solido ficou claro demais, quase imperceptivel (mais claro que o cinza solido dos vizinhos, ao contrario da foto de referencia onde o Brasil fica mais escuro que o entorno); usuario mandou foto pedindo o veu identico, confirmado via pergunta que o pedido era manter a paleta branco/cinza (nao voltar a usar tile real) so que com o veu bem mais visivel -- fillOpacity subida para 0.45 e border para weight 1.5/opacity 0.75, resultando num navy translucido mais escuro que o cinza solido dos vizinhos |
| 2026-11-17 | (pendente)| Landing (`_federalismo_triangle.html`): a piramide Uniao/Estados/Municipios ficava permanentemente invisivel (`.meto-pyramid-wrap { opacity: 0 }` em metodologia.css, so remove com a classe `.meto-py-animate` que um IntersectionObserver inline em sobre.html adiciona) -- landing.html inclui o mesmo partial mas nao carrega aquele script; mesma logica replicada em `initFederalismPyramid()` (landing.js v3) |
| 2026-11-17 | (pendente)| Landing (landing.css v17): secao "Os municipios estao na linha de frente..." reconstruida -- era um banner unico com foto de fundo e texto generico (implementado sem referencia visual exata na rodada anterior); usuario mandou a foto de referencia real: 3 cards com foto propria, icone circular, titulo e descricao ("Quem sente primeiro"/"Quem executa"/"Quem deve participar"), mesmas 3 fotos shutterstock ja usadas nos nos do triangulo (Municipios/Estados/Uniao respectivamente) |
| 2026-11-17 | (pendente)| Landing (landing.css v17): secao "Eixos de avaliacao do Radar" trocada de grid 4 cards com foto de fundo para lista de linhas cinza-claro (`.lp-eixo-row`, fundo `#f0f1f4`) -- titulo+descricao italica a esquerda, nota grande ("X/5") + rotulo "Nivel Eixo" a direita, sem foto -- conforme foto de referencia enviada pelo usuario; grid/cards antigos (`.lp-eixo-card*`) removidos |
| 2026-11-17 | (pendente)| Landing (landing.css v17): linha divisoria sutil (`border-top: 1px solid rgba(38,69,132,.08)`, mesmo valor ja usado antes de "Eixos de avaliacao") adicionada entre a secao "Por que avaliar" e "Os municipios estao na linha de frente" -- pedido do usuario |
| 2026-11-17 | (pendente)| Landing (landing.css v18): secao "Eixos de avaliacao do Radar" ganhou de volta a foto de fundo por eixo (`eixo.imagem`, mesmas fotos do Painel Visao Geral, ja vinham no contexto de `views.py::landing`) com overlay escuro + texto branco + chevron decorativo -- usuario mandou nova referencia mostrando as linhas com foto (a rodada anterior, sem foto, era a leitura certa so da REFERENCIA daquele momento, no que se refere a estrutura "lista de linhas", mas a foto de fundo sempre devia ter ficado) |
| 2026-11-17 | (pendente)| Landing (landing.html): icones dos 3 cards de "Os municipios estao na linha de frente" trocados de outline generico pra Phosphor Fill reais (cloud-rain-fill/buildings-fill/handshake-fill, MIT, via raw.githubusercontent.com/phosphor-icons/core) -- usuario mandou referencia exata; circulo de fundo trocado de ciano (#1ba8b8) pro navy da identidade (#264584) |

---

## Regra de Atualização

Sempre que uma alteração de design for feita — seja CSS, HTML estrutural, comportamento visual em JS ou novo componente — registrar neste arquivo:

1. Adicionar linha na tabela do [Histórico de Alterações](#9-histórico-de-alterações)
2. Atualizar a seção correspondente (página, componente ou design system)
3. Se for um novo token ou componente, adicionar nas tabelas das seções 3 ou 4
4. Commitar o `design.md` junto com as alterações de código
