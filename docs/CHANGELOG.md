# CHANGELOG — Radar Brasil

Histórico cronológico de todas as alterações realizadas no projeto.

---

## 2026-12-11 (102a rodada)

### feat: assistente responde em espanhol

- O assistente responde no idioma em que a pessoa vê o site, agora também em espanhol: instruções da IA, resposta padrão, mensagem do CVV (com orientação para quem está fora do Brasil) e mensagens de erro/limite em ES
- Conteúdo consultado em espanhol: fichas, critérios e linhas de financiamento do banco ES (gerado pela tradução automática do `sync_sheets_db`), FAQ e páginas pela tradução da interface. O Mapa (Novo PAC) não tem banco ES: as consultas usam os dados em inglês e a IA responde em espanhol
- Expressões de crise em espanhol ampliadas
- 4 textos da página Sobre que nunca tiveram tradução (resposta do FAQ sobre o escopo federal, os três fatores do recorte, a ponderação por relevância federativa e o texto alternativo de uma foto) traduzidos para EN e ES: apareciam em português no site em inglês e em espanhol, e o assistente também os lia assim
- Conferido com 2 perguntas reais ao Gemini em espanhol (origem do Radar: respondida com fontes; presidente do Chile: resposta padrão)
- 3 testes novos

---

## 2026-12-11 (101a rodada)

### fix: assistente responde só com lastro no banco, CVV fixo e espanhol sem erro

- Resposta padrão fixa (`RESPOSTA_PADRAO` em `servico.py`, PT/EN): toda resposta da IA que não cite nenhuma fonte existente do banco é trocada por ela no servidor, antes de chegar ao visitante. Cobre pergunta fora do escopo, política/eleição, informação que não está nos dados, fonte inventada e IA que desobedeça o prompt. O prompt manda responder só `[FORA_DO_ESCOPO]` nesses casos (antes a IA redigia a recusa com as próprias palavras). Resposta padrão não é reaproveitada para a mesma pergunta, para a próxima tentativa poder ter lastro
- Mensagem de crise (suicídio, autolesão; PT/EN/ES, com ou sem acento): resposta fixa com o CVV (188, cvv.org.br) e o SAMU (192), sem chamar a IA. Funciona com o Gemini fora do ar e com o limite diário estourado (não conta no limite). Antes dependia da IA, que fica indisponível em parte do dia no plano gratuito
- Visitante com o site em espanhol recebia erro 500 do assistente desde a chegada do espanhol (2026-11-18): o assistente não tinha textos em ES (na 102a rodada passou a responder em espanhol)
- 5 testes novos

---

## 2026-12-11 (100a rodada)

### feat: banco permanente das perguntas feitas ao assistente

- Nova tabela `PerguntaAssistente`: toda pergunta feita ao assistente (respondida, reaproveitada ou sem resposta por IA indisponível) entra num banco permanente para balizar o que as pessoas procuram. Perguntas barradas pelo limite diário não entram
- Anônima de propósito: sem IP nem hash, sem a resposta, só o dia; e-mail, CPF e telefone digitados na pergunta são mascarados (`[e-mail]`, `[cpf]`, `[telefone]`). Por isso fica fora do `limpar_assistente` (os 90 dias continuam valendo para `InteracaoAssistente`, que guarda o hash do IP); quando a interação é apagada, a pergunta fica
- Cada pergunta ganha um tema: o eixo ou a fonte mais citada na resposta (Governança, Políticas e Planos, Programas, Linhas de Financiamento, FAQ, Páginas do site, Mapa (Novo PAC) ou "Sem fonte citada"), sempre em PT, para somar PT e EN juntos. Também guarda idioma, se foi continuação de conversa e o voto útil/não útil (copiado quando o visitante vota)
- Admin: "Perguntas (banco permanente)", com filtro por tema, idioma, voto e data, busca e ação para exportar para planilha (CSV que abre no Excel com acentos)
- `manage.py relatorio_perguntas [--dias 30] [--top 20]`: total, % sem resposta, idiomas, ranking por tema com votos e as perguntas mais feitas (grafias diferentes da mesma pergunta somadas)
- A migração copia as perguntas que já estavam gravadas (últimos 90 dias)
- 7 testes novos

---

## 2026-12-11 (99a rodada)

### chore: bloqueio automático de segredos em commits

- `.githooks/pre-commit`: barra o commit quando o que está no stage tem chave privada, chave de API do Google/Gemini, token do GitHub, senha em URL de banco ou arquivo de credencial (`.env`, `.pem`, `.key`, `.p12`, pasta `.secre*`, `*service_account*.json`, `credentials.json`). Mostra só o nome do arquivo, nunca o conteúdo. Ativar uma vez por clone: `git config core.hooksPath .githooks`
- CI roda o mesmo script no repositório inteiro (`--tudo`), antes de instalar dependências
- `.gitignore`: `.secre*/` cobre variações de nome da pasta de segredos
- `.gitattributes`: hooks sempre com final de linha LF (senão o `sh` quebra no Windows)
- Testado: commit com chave falsa barrado; repositório atual passa limpo

---

## 2026-12-07 (98a rodada)

### fix: componente presente em dois eixos mostrava critérios e ficha misturados

- "PAC - Água para Todos - Água para quem mais precisa" existe na planilha como Programa E como Linha de Financiamento, cada um com sua ficha e seus critérios. Componentes buscava só pelo nome: em qualquer dos dois eixos a tabela mostrava os 8 critérios juntos (5 de Programas + 3 de Linhas de Financiamento) e a ficha técnica abria a primeira que o banco achasse (órgão, financiamento, modalidade e repasse podiam ser do outro eixo)
- APIs `avaliacao/tabela/` e `avaliacao/ficha/` aceitam `eixo` (opcional, para não quebrar navegador com o JS antigo em cache; se vier, precisa ser válido, senão 400); `avaliacao-painel.js` manda o eixo aberto (v=9)
- Assistente: o contexto de cada ficha passa a usar só os critérios e a ficha do próprio eixo (o PAC Água aparecia para a IA com 8 critérios nos dois eixos)
- Pente fino com a planilha V01 atual: os 100 componentes (Governança 32, Políticas e Planos 18, Programas 26, Linhas de Financiamento 24) têm exatamente os critérios do seu eixo, sem falta nem sobra; conferidos pela API um a um (lista do combo, ordem dos critérios, nível, parâmetro, descritivo, setor e ficha do eixo certo). O PAC Água é o único componente em mais de um eixo
- Teste novo com o caso real

---

## 2026-12-04 (97a rodada)

### docs: itens de segurança fora do código concluídos

- Chave do Gemini confirmada no plano gratuito (sem cobrança: abuso só esgota a cota, sem custo)
- Cron diário do `limpar_assistente` no droplet (06:00 UTC = 03:00 Brasília, log em `/var/log/radar-limpar-assistente.log`); simulação conferida (0 registros com mais de 90 dias)
- Editores das planilhas revisados; Trusted Sources do banco conferidas (`fnp-web`, `Sistema-FNP` e um IP externo a confirmar com o time do Sistema FNP)
- Pedido ao administrador do Cloudflare para conferir/ajustar o modo SSL para "Full (strict)"
- `CLAUDE.md`: pendências da auditoria atualizadas

---

## 2026-12-04 (96a rodada)

### fix: ponto e vírgula duplicado no nginx

- As 22 linhas `set_real_ip_from` de `deploy/nginx-radarbrasil.conf` saíram com `;;` na 95a rodada; o `nginx -t` do droplet recusou o arquivo (`unexpected ";"`) antes do reload, então nenhum sistema caiu. Corrigido para `;`
- Aplicado em produção: nginx novo no droplet (acesso direto pelo IP ao Radar fecha a conexão) e Cloud Firewall `FirewallSistemaFNP` com portas 80/443 só para as faixas do Cloudflare (SSH e saída sem mudança). Conferido: os 4 sistemas do droplet respondendo pelo domínio, 80/443 sem resposta direto no IP, SSH aberto, `certbot renew --dry-run` passando nos 4 certificados antes e depois
- Sistema FNP de produção (`sistema.fnp.org.br`) fica em outro droplet, sem esse firewall: não afetado
- `CLAUDE.md`: linha "Firewall" na tabela de infraestrutura (todo domínio do `fnp-web` precisa do proxy do Cloudflare ligado) e pendências atualizadas

---

## 2026-12-04 (95a rodada)

### chore: nginx do repositório igual ao do droplet (com os blocos do certbot)

- `deploy/nginx-radarbrasil.conf` passa a ser cópia fiel de `/etc/nginx/sites-available/radarbrasil` (bloco 443 e redirect 80→443 do certbot) com as proteções da 94a rodada, para instalar com `cp` + `nginx -t` em vez de mesclar à mão
- Removido o `location` do `acme-challenge` (desnecessário: o certbot `--nginx` cuida da validação no bloco da porta 80, que não tem o bloqueio)
- Conferido que os 4 sistemas do droplet (Radar, sistemahomol, ifem, legislativo) passam pelo Cloudflare, então fechar o firewall do droplet para as faixas do Cloudflare não derruba nenhum deles

---

## 2026-12-04 (94a rodada)

### fix: correções da auditoria de segurança (agente `seguranca-fnp`)

Auditoria completa (ataque + defesa) com o agente `seguranca-fnp` do repositório `dadosfnp/agentes-fnp`: nenhum achado crítico ou alto, 5 médios e 4 baixos, todos tratados abaixo (do mais grave ao mais leve).

- **Origem acessível sem passar pelo Cloudflare** (`deploy/nginx-radarbrasil.conf`): nginx só atende conexões vindas das faixas de IP do Cloudflare (as demais são fechadas com 444, exceto o `acme-challenge` do certbot), recupera o IP real do visitante via `CF-Connecting-IP` (`real_ip`) e deixa de anunciar a versão (`server_tokens off`). Falta aplicar no droplet e fechar também no firewall da DigitalOcean
- **`CLAUDE.md` público expondo infraestrutura**: IP do droplet, usuário SSH e autenticação dos remotos movidos para `CLAUDE.local.md` (no `.gitignore`)
- **Limites do assistente burláveis com pedidos simultâneos** (`apps/assistente/views.py`): a vaga é reservada no banco antes de chamar o Gemini, então pedidos simultâneos se enxergam e não passam do limite juntos; com o `real_ip` do nginx, o limite por IP passa a ser por visitante (antes era por nó do Cloudflare). Novo `limit_req` no nginx para `/assistente/api/` e log de aviso quando o limite é atingido (só o início do hash do IP)
- **XSS armazenado a partir das planilhas**: textos escapados antes de entrar no HTML em `mapa-georreferenciado.js` (sugestões e popup), `financiamento-climatico.js` (opções dos filtros) e `avaliacao-painel.js` (links da ficha); backend valida link com `urllib.parse` (`link_seguro()`: só http/https com domínio e sem aspas/`<>`/espaço) em vez de `startswith("http")`. Conferido com Playwright injetando `<img onerror>` em todas as respostas das APIs: 0 elementos injetados (antes: 6 no Mapa, 91 no Financiamento, 2 atributos `onmouseover` na ficha)
- **Dependências com CVEs** (67 avisos em 9 pacotes): Django 6.0.11, certifi, cryptography, httplib2, idna, oauthlib, pyasn1, sqlparse e urllib3 atualizados; `pip-audit` sem achados e agora roda no CI. `oauth2client` (descontinuado) removido: `sheets_reader` usa `gspread.service_account*` com escopo só `spreadsheets.readonly` (antes: acesso total ao Drive); leitura real conferida (Fichas, Financiamento, Mapa PT/EN e CALCULO)
- **`/admin/` sem limite de tentativas**: `limit_req` no nginx para `/admin/login/` (5/min por IP)
- **Sem CSP e CDN sem SRI**: CSP nativa do Django 6 (`SECURE_CSP` em `settings.py`), scripts inline com `nonce`; `integrity`/`crossorigin` nos scripts e CSS de unpkg, cdnjs e plot.ly. Conferido com Playwright em todas as páginas nos 3 idiomas: zero violações, mapas, gráficos e GA funcionando
- **Histórico do assistente forjável**: cada resposta sai assinada (HMAC); turnos "assistente" do histórico só entram com assinatura válida e com o texto do banco, nunca o do cliente
- **Voto 👍/👎 em resposta dos outros**: o voto exige a assinatura da resposta (antes bastava o mesmo hash de IP, compartilhado por quem caía no mesmo nó do Cloudflare)
- Hardening: `Permissions-Policy` e `nosniff` nos estáticos (nginx), GitHub Actions fixadas por SHA, `SECURE_BROWSER_XSS_FILTER` removido (sem efeito nos navegadores atuais)
- Cache-busters: `avaliacao-painel.js` v=8, `financiamento-climatico.js` v=6, `mapa-georreferenciado.js` v=12, `assistente.js` v=6
- Testes: 65 (novos: pedido simultâneo no limite, link da planilha, histórico forjado, voto sem assinatura)

---

## 2026-12-04 (93a rodada)

### docs: CLAUDE.md com o estado de 2026-12-04 (Search Console, Analytics, DNS no Cloudflare)

- Novo resumo de 2026-12-03/04: sitemap, Search Console (sitemap Processado, 8 páginas), Googlebot bloqueado com 403 pelo Cloudflare e liberado, Google Analytics 4 e aviso de cookies LGPD
- Infraestrutura corrigida: o DNS do `fnp.org.br` está no Cloudflare (nameservers `angelina`/`leland.ns.cloudflare.com`), não em conta DigitalOcean; certificado do droplet renovando sozinho (válido até 2027-01-14)
- Remoto da organização documentado como `prod` (não mais `nucleo`); remotos em `cbf5a30`; `base.css` v=29 na tabela de versões
- `.gitignore`: `static/doc/Relatorio_Vers_6.pdf` (original de 94 MB do relatório, fica só local)

---

## 2026-12-03 (92a rodada)

### feat: aviso de cookies (LGPD), Google Analytics só depois do aceite

- O Google Analytics deixa de carregar direto: o `gtag.js` só é baixado quando o visitante clica em "Aceitar" no aviso de cookies. Sem escolha ou com "Recusar", nenhuma requisição vai ao Google
- Escolha guardada no `localStorage` (`rb-cookies`); "Preferências de cookies" (rodapé e rodapé do assistente) apaga a escolha e os cookies `_ga*` e reabre o aviso (revogação, LGPD art. 8, par. 5)
- Cookie do GA restrito ao host `radarbrasil.fnp.org.br` (`cookie_domain`), sem compartilhar com outros sites `*.fnp.org.br`
- Textos em PT/EN/ES (`.po` + `.mo` compilados); `base.css` v=29
- Conferido com Playwright em 1440px e 390px: zero requisições ao Google antes do aceite e depois de recusar; aceite carrega o GA e persiste no reload

---

## 2026-12-03 (91a rodada)

### feat: Google Analytics 4 em todas as páginas

- Tag do GA4 (`gtag.js`) no `<head>` do `base.html`, então vale para todas as páginas, nos 3 idiomas
- O ID vem da variável `GA_MEASUREMENT_ID` do `.env` (context processor `apps/municipios/context_processors.py`); vazia, a tag nem é renderizada, para o dev local e os testes não contarem como visita
- **Depois do deploy:** adicionar `GA_MEASUREMENT_ID=G-...` no `.env` do droplet e rodar `docker compose up -d --force-recreate`
- Teste novo: sem ID não há tag; com ID a tag aparece com o ID certo (62 testes)

---

## 2026-12-03 (90a rodada)

### feat: sitemap.xml para o site aparecer no Google

- O `robots.txt` anunciava `/sitemap.xml`, mas a rota não existia (404): o Google não tinha a lista das páginas para indexar
- `/sitemap.xml` com as 8 páginas públicas do menu (Landing, Sobre, Metodologia, Nível País, Painel, Componentes, Mapa, Financiamento), via `django.contrib.sitemaps` (já vem no Django, sem dependência nova); `/inicio/` fica de fora porque só redireciona para a Landing
- `robots.txt` passa a bloquear `/admin/`, `/i18n/`, `/assistente/` e `/indicadores/api/` (rotas técnicas, sem conteúdo para busca)
- Título da Landing: "Radar Brasil - Federalismo Climático" (era só "Radar Brasil"), traduções EN/ES já existentes no `.po`
- Teste novo: sitemap responde, lista só páginas que abrem com 200 e o `robots.txt` aponta para ele (61 testes)
- Arquivo de verificação do Google Search Console servido em `/google493b9d733f25258b.html` (rota em `setup/urls.py`; não remover, senão o site perde a verificação)
- **Depois do deploy:** clicar em "Verificar" no Search Console e enviar `https://radarbrasil.fnp.org.br/sitemap.xml`

**Arquivos:** `apps/municipios/sitemaps.py`, `setup/urls.py`, `setup/settings.py`, `base_templates/robots.txt`, `templates/municipios/landing.html`, `apps/indicadores/tests.py`, `docs/CHANGELOG.md`

---

## 2026-11-24 (89a rodada)

### feat: relatório "Panorama do Federalismo Climático Brasileiro" na Landing

- Nova seção no fim da Landing, abaixo de "Eixos de avaliação do Radar", a pedido do time: capa do relatório + "Acesse o relatório do Radar Brasil e conheça o PANORAMA DO FEDERALISMO CLIMÁTICO BRASILEIRO." + botões "Ler o relatório" (nova aba) e "Baixar PDF" (detalhes de design em `docs/design.md`)
- PDF publicado como `static/doc/radar-brasil-panorama-federalismo-climatico-2025.pdf`, otimizado de 94 MB (`Relatorio_Vers_6.pdf`) para 4,2 MB sem perda de texto/vetores — o original não entra no repo (perto do limite de 100 MB do GitHub e pesado demais pra baixar no celular)
- 7 strings novas traduzidas em EN/ES (`django.po` + `.mo` recompilados via polib); em EN/ES a linha de meta avisa "Documento em português"
- A pedido do usuário, a Landing ficou toda branca: removido também o fundo cinza `#f7f9fc` da seção "linha de frente" (as divisórias finas entre seções continuam)
- **Redesenho no mesmo dia (pedido do usuário: card "fora do tema da Landing"):** saíram o card navy, os anéis e o ciano. Agora segue o padrão das outras seções — frase do time como título centralizado (mesmo estilo de `.lp-frontline-title`/`.lp-eixos-title`, nome do relatório destacado em `#264584`), card branco com raio 16px e a sombra dos cards de "linha de frente" (máx. 620px), capa reta 150px, título do card "Relatório · Versão 2025" no estilo de `.lp-frontline-card-title`, botões pílula com os valores de `.pm-tabs` (`#264584`/`#1a3070` sólido e contorno azul). Nenhuma string nova de tradução
- **Versão final (mesmo dia, pedido do usuário com referência de CTA):** trocado o card por uma chamada simples no fim da página — título centralizado (frase do time), linha de apoio "Relatório · Versão 2025 · PDF · 32 páginas · 4,2 MB" e um único botão pílula grande "Baixar o relatório" (`#264584`, hover `#1a3070`, sombra azul, ícone de download, atributo `download`; largura cheia no celular). Capa (`relatorio-panorama-capa.jpg`) e as strings "Ler o relatório"/"(abre em nova aba)" removidas por não terem mais uso; string nova "Baixar o relatório" em EN/ES
- Cache-buster: `landing.css` v=26

**Arquivos:** `templates/municipios/landing.html`, `static/css/landing.css`, `static/doc/radar-brasil-panorama-federalismo-climatico-2025.pdf`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `locale/es/LC_MESSAGES/django.po`, `locale/es/LC_MESSAGES/django.mo`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

---

## 2026-11-23 (88a rodada)

### fix: níveis do Painel ▸ Visão Geral (e Landing) passam a vir da aba CALCULO da planilha

- Usuário apontou que os níveis do site não batiam com a aba CALCULO da planilha "BANCO DE DADOS_2025" (`1489lXS…`). Três causas: (1) o site fazia média simples dos componentes, a planilha pondera pelo Fator de Relevância (Fr 1-3) de cada componente; (2) o Nível Eixo do site era a média dos critérios já arredondados, sem o peso 2 do critério — a planilha calcula a nota de cada componente com o peso e pondera pelo Fr; (3) `round()` do Python arredonda ,5 pro par (`round(2.5) == 2`), o `ROUND` do Sheets sobe (3)
- Novo modelo `NotaCalculada` (eixo, posicao, nota; migração `0004`) — posicao 0 = nota do eixo, 1..n = critério C01..C0n (mesma ordem de `ORDEM_CRITERIOS`, conferida na aba METODOLOGIA)
- `sync_sheets_db --sheet calculo` (também incluso no `all`) lê as linhas "Nível Eixo – …" da aba CALCULO com valores não formatados (precisão total); recusa substituir as notas se não vierem os 4 eixos
- `dados_para_grafico` usa essas notas e arredonda como o `ROUND` do Sheets (`arredondar()`, ,5 sobe); se a tabela estiver vazia, cai na média simples antiga como reserva
- Efeito visível: Programas ▸ Monitoramento e Avaliação (2,50) passa de 2 para 3; demais níveis iguais aos da planilha (Gov 4/3/3/2/3 eixo 3; Pol 3/2/4/2 eixo 3; Pro 2/3/3/3/3 eixo 3; Fin 2/2/2 eixo 2)
- Testes novos em `NotaCalculadaTest` (60 testes no total)

**Arquivos:** `apps/indicadores/models.py`, `apps/indicadores/migrations/0004_notacalculada.py`, `apps/indicadores/services/sheets_reader.py`, `apps/indicadores/services/painel_multinivel.py`, `apps/indicadores/management/commands/sync_sheets_db.py`, `apps/indicadores/tests.py`, `docs/CHANGELOG.md`

---

## 2026-11-20 (87a rodada)

### fix: título "Nível País" movido pro topo da página

- Usuário apontou (com print) que o título "Nível País" ficava no meio da página, dentro do bloco de texto explicativo abaixo do mapa, diferente do padrão de título no topo que as demais páginas internas usam (ex. Painel ▸ Visão Geral)
- Adicionado `<h1 class="np-page-title">` logo no início de `.np-page`, antes do card do mapa, com o mesmo estilo de `.pm-page-title`; removido o `<h2>` duplicado que vivia dentro de `.np-intro-header`
- No mobile (`<=900px`), o título fica oculto junto com `.np-intro`, mantendo o mapa em tela cheia como já era
- Cache-buster: `nota-pais.css` v=14

**Arquivos:** `templates/municipios/nota-pais.html`, `static/css/nota-pais.css`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-20 (86a rodada)

### fix: 5 ajustes pedidos pelo usuário (rota `/inicio/`, textos do Painel, níveis redondos, badge da Metodologia, eixos de Componentes)

- `/inicio/`: a página antiga ("Explore os eixos do Radar Brasil", substituída pela Landing na reestruturação de 2026-11-16) continuava acessível direto pela URL, fora de uso e desatualizada — a rota agora redireciona (301) pra Landing (`municipios:home`) em vez de renderizar o template antigo
- Painel ▸ Visão Geral (e Landing, que usa a mesma função de serviço): texto de cada eixo trocado de avaliativo ("A governança climática brasileira funciona, mas...") para definição do que o eixo mede (ex. "Acompanhe os arranjos institucionais e mecanismos de participação federativa que estruturam a ação climática multinível."), em PT/EN/ES, a pedido do usuário com referência visual anexada
- Painel ▸ Visão Geral (e Landing): Nível Eixo e nível médio de cada critério agora são números redondos ("3/5") em vez de uma casa decimal ("2.8/5") — `round(soma/total, 1)` virou `round(soma/total)` em `dados_para_grafico`; teste `VisaoGeralPainelTest` ajustado (2.8 arredonda pra 3)
- Metodologia: removido o badge superior "Metodologia" com bolinha verde piscando acima do título do hero (pedido do usuário); badge idêntico no Sobre ("Sobre o Radar Brasil") mantido, fora do escopo do pedido
- Componentes: seleção de eixos trocada do estilo antigo de "abas de pasta" (navy, ícone colorido) pro mesmo estilo de pílula azul do Painel ▸ Visão Geral (`.pm-tabs`) — header virou branco com o título como heading acima da fileira de pílulas; ícones SVG e abreviação `data-short` de cada aba removidos (sem uso fora do estilo antigo); mobile unificado numa faixa de scroll horizontal única (removido o padrão à parte de "abas estilo iOS" do breakpoint de 480px)
- Conferido com `pytest apps -q` (58 testes), `flake8 apps setup` e `black apps setup --check` depois das mudanças de backend
- Cache-buster: `avaliacao-painel.css` v=17

**Arquivos:** `apps/municipios/views.py`, `apps/indicadores/services/painel_multinivel.py`, `apps/indicadores/tests.py`, `templates/municipios/metodologia.html`, `templates/municipios/avaliacao-painel.html`, `static/css/avaliacao-painel.css`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-18 (85a rodada)

### fix: favicon continuava sumindo em Nível País/Painel/Mapa mesmo em aba anônima

- Depois do fix anterior (favicon.ico/png como fallback), o usuário reportou que o ícone continuava faltando especificamente em Nível País, Painel e Mapa (Sobre funcionava) — confirmado mesmo em aba anônima, o que descarta cache do navegador
- Conferido na própria produção: HTML idêntico (as 4 tags `<link>` de ícone) e arquivos `favicon.ico`/`favicon-32.png` respondendo 200 corretamente em todas as páginas — não achada nenhuma diferença de código entre as páginas que funcionam e as que não funcionam. Nenhum JS do projeto mexe em `document.head`/tags de ícone
- Adicionado um fallback adicional e padrão de mercado: rota `/favicon.ico` na raiz do site (redirect 301 pra `/static/img/favicon.ico`) — navegadores pedem esse caminho automaticamente por convenção, independente das tags `<link>` da página, e cobre qualquer inconsistência entre como cada página processa os ícones declarados no `<head>`

**Arquivos:** `setup/urls.py`, `docs/CHANGELOG.md`

---

## 2026-11-18 (84a rodada)

### fix: ícone da aba do navegador sumia ao navegar entre páginas internas

- Usuário reportou: favicon aparecia na página inicial, mas sumia (ícone genérico) em outras páginas (ex. Mapa)
- HTML idêntico em todas as páginas (confirmado, não era bug de template) — é um bug conhecido do Chrome/Edge com favicon só em SVG não sendo mantido de forma confiável ao navegar entre páginas do mesmo site
- Corrigido adicionando `favicon.ico` (fallback universal) + PNG 32x32 + `apple-touch-icon.png` 180x180, ao lado do SVG existente — gerados a partir do `avatar-principal.svg` via Chromium headless + Pillow (ferramentas de build locais, nenhuma dependência nova no projeto)

**Arquivos:** `base_templates/base.html`, `static/img/favicon.ico`, `static/img/favicon-32.png`, `static/img/apple-touch-icon.png`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-18 (83a rodada)

### fix: contagem de países signatários da Coalizão CHAMP atualizada (77 → 80)

- KPI "PAÍSES SIGNATÁRIOS" no Nível País atualizado de 77 pra 80, a pedido do usuário
- O número "78" na linha do tempo da página Sobre (marco histórico datado da fundação da coalizão) não foi alterado — é um fato de um momento específico do passado, diferente do contador atual

**Arquivos:** `templates/municipios/nota-pais.html`, `docs/CHANGELOG.md`

---

## 2026-11-18 (82a rodada)

### fix: Painel ▸ Visão Geral no mobile — bolhas empilhadas e cards espremidos

- Usuário reportou prints: (1) as 4 bolhas de eixo quebravam em 2 linhas desbalanceadas (3+1) no mobile; (2) ao abrir um critério, a barrinha de progresso + "X/5" apareciam comprimidas
- Causa 1: `.pm-tabs ul` usava `flex-wrap: wrap` sem override mobile — corrigido pra faixa de scroll horizontal numa linha só (`flex-wrap: nowrap; overflow-x: auto`), padrão de chips mobile nativo, sem barra de scroll visível
- Causa 2: `.pm-criterio-score` no mobile usava `width: 100%; margin-left: 28px` — margin soma **fora** da largura de 100%, estourando a linha e forçando o flex-shrink a espremer a barrinha+label numa faixa mais estreita do que cabia. Trocado por `padding-left: 44px` (fica **dentro** do `width:100%`, já que `box-sizing: border-box` é global)
- Aumentado o respiro geral (`.pm-eixo-expandido`, `.pm-criterio-header` com mais padding/gap) e o tamanho dos segmentos da barrinha no mobile
- Conferido com Playwright em viewport de 390px: sem overflow horizontal da página, faixa de bolhas com scroll de verdade, barrinha de progresso dentro dos limites do card
- Cache-buster: `painel-multinivel.css` v=24

**Arquivos:** `static/css/painel-multinivel.css`, `templates/municipios/painel-multinivel.html`, `docs/CHANGELOG.md`

---

## 2026-11-18 (81a rodada)

### fix: total do Mapa Georreferenciado 3,4x maior em inglês/espanhol que em português

- Usuário reportou print: o valor total no canto do Mapa Georreferenciado mudava de R$ 185,9 bi (PT) pra R$ 633 bi (EN/ES) — mesmo dataset, só o idioma mudando
- Causa: `mapa_georreferenciado.py` comparava `reg.perfil == "Investimento Único"` (string fixa em português) pra decidir como agregar cada registro (Único: mínimo por município; Agrupado: uma vez por empreendimento). O campo `perfil` **não é normalizado** pro PT canônico na importação (diferente de `eixo`) — a planilha EN grava o valor já em inglês ("Single Investment"/"Pooled Investment"). Resultado: todo registro em inglês caía sempre no branco "Agrupado" por engano, somando valores que deveriam contar só uma vez (o mínimo) por município — pré-existente, não introduzido nesta sessão, só achado agora
- Corrigido comparando contra um conjunto `{"Investimento Único", "Single Investment"}` em vez de uma string fixa
- Confirmado com os dados reais: PT e EN agora dão o mesmo total exato (R$ 185.952.979.274, 561 municípios)

**Arquivos:** `apps/indicadores/services/mapa_georreferenciado.py`, `docs/CHANGELOG.md`

---

## 2026-11-18 (80a rodada)

### fix: badge "Nivel 5" ilegível em espanhol (texto escuro sobre fundo verde-escuro)

- Usuário reportou print: na página Componentes, o badge do nível máximo ficava com texto difícil de ler em espanhol
- Causa: o JS aplica a cor de fundo do badge via `style="background-color:..."` inline (vem do backend, independente de idioma); a CSS só definia `color: #ffffff` (texto branco, necessário pro fundo verde-escuro) pros seletores `[data-nivel="Nível 5"]` e `[data-nivel="Level 5"]` — faltava `[data-nivel="Nivel 5"]` (espanhol, sem acento). Mesma causa também fazia a estrela/destaque de nível máximo não aparecer em espanhol (`isMax` no JS só comparava com as strings PT/EN)
- Corrigido: adicionados os seletores `Nivel 0`–`Nivel 5` (espanhol) em todas as regras de cor do badge na CSS, e a 3ª variante no `isMax` do JS. Confirmado que o CSS computa `rgb(255,255,255)` pro texto do badge "Nivel 5" depois do fix
- Cache-busters: `avaliacao-painel.css` v=16, `avaliacao-painel.js` v=7

**Arquivos:** `static/css/avaliacao-painel.css`, `static/js/avaliacao-painel.js`, `templates/municipios/avaliacao-painel.html`, `docs/CHANGELOG.md`

---

## 2026-11-18 (79a rodada) — hotfix durante o deploy

### fix: campos do Financiamento Climático estouravam limite de 500 caracteres em produção

- Durante o `sync_sheets_db` do deploy desta sessão, `financiamento [pt]` quebrou em produção: `psycopg2.errors.StringDataRightTruncation: value too long for type character varying(500)`. A coluna "Origem dos Recursos" da planilha V01 tem valores com até 843 caracteres (parágrafo inteiro), e o campo `origem` era `CharField(max_length=500)`
- Como o `delete()` do idioma já roda antes do `bulk_create()`, a falha deixou a tabela `RegistroFinanciamento` **vazia** em produção pro português até o fix
- Corrigido convertendo todos os 9 campos de texto livre da tabela (`programa` já era `TextField`; `setor`, `modalidade`, `origem`, `valor`, `contrapartida`, `federal`, `estadual`, `municipal`, `ente`) de `CharField(500)` pra `TextField` — nenhum deles é campo curto de verdade (o sheet EN antigo já tinha frases longas em Federal/Estadual/Municipal/Ente também). Migração `0003_alter_registrofinanciamento_contrapartida_and_more`
- Testado localmente: migração aplicada, `sync_sheets_db --sheet financiamento --lang pt` reimportando as 49 linhas sem erro

**Arquivos:** `apps/indicadores/models.py`, `apps/indicadores/migrations/0003_alter_registrofinanciamento_contrapartida_and_more.py`, `docs/CHANGELOG.md`

---

## 2026-11-18 (78a rodada)

### fix: Painel ▸ Visão Geral, Nível País e Landing todos em português quando o idioma era espanhol

- Auditoria em todos os arquivos JS achou 4 pontos que ainda escolhiam o texto com um booleano binário "é inglês?" (`isEn`), caindo pro português sempre que não fosse inglês — ou seja, invisíveis em inglês, mas quebrados em espanhol:
  - `avaliacao-painel.js`: rótulo do eixo no topo da página de Componentes ("Governança" fixo em espanhol) e os rótulos "Nível 1"–"Nível 5" do modal de níveis
  - `painel-multinivel.js` (o maior gap): praticamente toda a página "Visão Geral" — "Nível Eixo", "Eixo", "Voltar para a visão geral", "componentes avaliados", "peso" — e, mais grave, a própria contagem de níveis do waffle/barrinha de progresso ficava **zerada** em espanhol, porque o código comparava com a chave "Nível 1" (PT) enquanto a API já devolve "Nivel 1" (ES, sem acento) — não era só texto, quebrava a visualização de dado
  - `nota-pais.js` e `landing.js`: o badge de hover do Brasil no mapa-múndi ("BRASIL 2025 · 3/5 · Nível País") e os nomes dos ~90 países do mapa (dicionário só tinha PT e EN, sem ES — teriam voltado em português)
- Corrigido com um `lang` de 3 vias (`pt`/`en`/`es`) no lugar do booleano, em todos os 4 arquivos; criado `NOMES_ES` (mesmas ~90 chaves ISO3 de `NOMES_PT`) pros nomes de país
- Conferido com Playwright local em espanhol: Painel ▸ Visão Geral com waffle colorido e contagem certa, badge do Nível País, tudo certo
- Cache-busters: `avaliacao-painel.js` v=6, `painel-multinivel.js` v=13, `nota-pais.js` v=2, `landing.js` v=4

**Arquivos:** `static/js/avaliacao-painel.js`, `static/js/painel-multinivel.js`, `static/js/nota-pais.js`, `static/js/landing.js`, 4 templates (cache-buster), `CLAUDE.md`, `docs/CHANGELOG.md`

---

### fix: Assistente (RAG) indisponível em produção — cota Gemini esgotada + 3ª reserva que nunca existiu

- Usuário reportou o widget do Assistente em produção respondendo "indisponível" pra qualquer pergunta
- Testados os 3 modelos de `GEMINI_MODELS` direto na API: `gemini-3.5-flash` com cota diária esgotada (429 — a bateria de tradução desta sessão, na mesma conta/chave Gemini da produção, consumiu a cota), `gemini-3.1-flash-lite` com 503 momentâneo, `gemini-3-flash` com 404 (**nunca existiu** na API — bug permanente, não relacionado à cota, presente desde 2026-10-21 quando essa 3ª reserva foi adicionada; o Assistente rodava com só 2 reservas reais desde então)
- Corrigido o bug permanente: 3ª reserva trocada por `gemini-3.1-flash-lite-preview` (testada e respondendo rápido, nunca testada/rejeitada neste projeto antes — ao contrário de `gemini-3.5-flash-lite`, que já tem histórico documentado de travar 15-45s com o contexto completo do Assistente, por isso não foi escolhida apesar de também estar disponível)
- O esgotamento de cota em si só se resolve com o reset diário (~24h) — não tem fix de código pra isso
- Usuário confirmou que a chave Gemini de produção e a de desenvolvimento local são a mesma conta, e decidiu não separar (não tem outra conta disponível); combinado avisar antes de qualquer tradução em lote grande daqui pra frente
- **Pendente do usuário:** atualizar `GEMINI_MODELS` no `.env` real do droplet (mesmo valor) + `docker compose up -d --force-recreate`

**Arquivos:** `apps/assistente/servico.py`, `.env.example`, `.env` (local), `CLAUDE.md`, `docs/CHANGELOG.md`

---

## 2026-11-18 (77a rodada)

### feat: Financiamento Climático migrado pro V01 + tradução automática EN/ES via Gemini

- Usuário questionou se o banco novo (V01 + C1) realmente substituía as 4 tabelas antigas por completo. Investigação encontrou: Financiamento Climático **também** migrou pro V01 (aba nova `Financiamento_climatico`, achado não documentado antes) — Mapa Georreferenciado continua na planilha própria de sempre (nome do arquivo no Drive é "Financiamento", só coincidência, sem relação com a tabela de Financiamento Climático — confusão desfeita com o usuário)
- `sheets_reader.py`: `ler_financiamento("pt")` agora lê a aba `Financiamento_climatico` do V01 em vez da planilha separada antiga
- `sync_sheets_db.py`: `_importar_financiamento` reescrito no mesmo padrão de Fichas/Parâmetros — PT é a única fonte, EN/ES gerados via Gemini (`traducao.py`). Todos os 10 campos (`programa`, `setor`, `modalidade`, `origem`, `valor`, `contrapartida`, `federal`, `estadual`, `municipal`, `ente`) traduzem livremente, nenhum é chave de lookup
- **Bug real achado e corrigido durante a migração:** `_has_ente_value()` (filtro "Nível de Governo") usava um conjunto fixo de strings pra detectar valor zero ("R$ 0,00" etc.) — o espanhol formata como "0,00 R$" (símbolo depois do número), que não batia com nenhuma entrada do conjunto, fazendo um repasse zerado parecer "com valor" só em espanhol. Reescrito pra confiar no valor numérico sempre que o texto tem algum dígito, independente de formatação/idioma
- **Drive-by fix:** campo `ente` (coluna real: "Tipo do repasse/financiamento") sempre voltava vazio — o código procurava por colunas "Ente"/"Ente Federado", que nunca existiram na planilha. Corrigida a busca da coluna (valor real hoje: sempre "Valores indisponíveis", dado ainda não preenchido pela equipe, mas pelo menos chega ao banco)
- Testado de ponta a ponta com a planilha real: 49 financiamentos (antes 46) em PT/EN/ES, endpoints da API conferidos nos 3 idiomas
- `apps/indicadores/views.py`: `_lang_sem_es()` (fallback pro inglês quando não há banco em espanhol) agora só se aplica ao Mapa — Financiamento Climático já tem ES de verdade

**Arquivos:** `apps/indicadores/services/sheets_reader.py`, `apps/indicadores/management/commands/sync_sheets_db.py`, `apps/indicadores/services/financiamento_climatico.py`, `apps/indicadores/views.py`, `CLAUDE.md`, `docs/CHANGELOG.md`

---

## 2026-11-18 (76a rodada)

### fix: pill do idioma ainda invadindo o logo FNP (cascata de `position` entre duas classes)

- A correção da 74a rodada não resolvia de verdade: `.rb-lang-form` (`position: absolute`) e `.rb-lang-select` (`position: relative`) são duas classes do **mesmo elemento**, mesma especificidade — vencia quem vinha depois no arquivo (`.rb-lang-select`). Com `position: relative`, o pill nunca saía do fluxo do flex, virando um 2º item ao lado do logo FNP (explica a 1ª screenshot do usuário, "ao lado" do logo) e, com o deslocamento `bottom: -26px` aplicado sobre essa posição de flex, acabava sobrepondo ~19px do logo (2ª screenshot, "entrando" no logo de novo)
- Confirmado com medição via Playwright local antes/depois (não só inferência do CSS): coluna do logo FNP media 307px com o bug (logo + pill contando como 2 itens do flex) e volta a 184px depois do fix (só o logo, pill de volta a `position: absolute` de verdade)
- Corrigido unificando as duas declarações de posicionamento numa regra só (`.rb-lang-select { position: absolute; bottom: -26px; right: 16px }`), removendo a regra conflitante de `.rb-lang-form`
- `base.css` `v=28`

**Arquivos:** `static/css/base.css`, `base_templates/base.html`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-18 (75a rodada)

### feat: espanhol completo na interface (menu, botões, textos do Painel/Nível País/Mapa)

- `settings.LANGUAGES` ganha `("es", "Español")`; `LocaleMiddleware` passa a servir a plataforma inteira em espanhol
- `locale/es/LC_MESSAGES/django.po` criado do zero: as 617 strings do `django.po` (PT→EN) traduzidas para espanhol via Gemini, em lotes, com o mesmo script de tradução batch usado pro banco (um uso único de build, não liga em `TraducaoCache` — essa é exclusiva do `sync_sheets_db`). Revisão manual: 69 traduções saíram idênticas ao PT, todas cognatos esperados (Mapa, Filtrar, Programas, Peso, Componentes etc.) — mesmo padrão já documentado pras Fichas/Parâmetros. Padronizado "Financiamiento" (não "Financiación") em todo o arquivo, pra bater com o termo já usado em "Financiamiento Climático" e com os dicionários novos do Painel. Compilado pra `django.mo` via `polib` (sem `msgfmt` local)
- `static/js/i18n.js`: novo dicionário `DICT.es`, espelhando `DICT.en` string a string (estágios, filtros, popups do mapa, mensagens de estado, Painel, Financiamento, Nível País etc.) — `RBi18n.getLang()` já lia os 2 primeiros caracteres do `<html lang>`, então o `es` passa a funcionar sem nenhuma mudança de lógica, só o dicionário novo
- Backend: `apps/indicadores/services/painel_multinivel.py` e `avaliacao_painel.py` ganham o equivalente ES de todo dicionário que já tinha EN (`NOME_EIXO_ES`, `_CRITERIO_DISPLAY_ES`, `_ES_CRITERIO`, `_DESCRICAO_EIXO_ES`, `_DESCRICAO_CRITERIO_ES`, `_PESO_CRITERIO_ES`, `_CAMPOS_LABELS` com 3ª coluna, `_INVALID_ES`) — os ternários binários `"X_EN if lang == 'en' else X_PT"` viram lookups `{"en": X_EN, "es": X_ES}.get(lang, X_PT)` em todos os pontos de uso
- `apps/indicadores/views.py` (`_lang`) e `apps/municipios/views.py` (`landing`) passam a reconhecer `es` (antes só reconheciam `en`, com fallback silencioso pra `pt`). Nova `_lang_sem_es()`: Mapa Georreferenciado e Financiamento Climático ainda não têm banco em espanhol (só Fichas/Parâmetros têm, via tradução automática) — em vez de devolver uma consulta vazia pro usuário em espanhol, caem pro inglês nesses dois mapas/tabelas especificamente
- Conferido com dados reais (não só mock): Painel ▸ Visão Geral, Componentes e os cards de eixo da Landing retornam labels/descrições/pesos corretos em espanhol; Mapa e Financiamento confirmados caindo pro inglês em vez de vazio
- 58 testes existentes continuam passando sem alteração (a suíte não tinha asserção amarrada aos ternários binários antigos)
- Pendente: nenhuma UI nova — o seletor de idioma (ver 73a/74a rodadas) ganha a 3ª opção "Español" no mesmo commit

**Arquivos:** `setup/settings.py`, `locale/es/LC_MESSAGES/django.po`, `locale/es/LC_MESSAGES/django.mo`, `static/js/i18n.js`, `apps/indicadores/services/painel_multinivel.py`, `apps/indicadores/services/avaliacao_painel.py`, `apps/indicadores/views.py`, `apps/municipios/views.py`, `base_templates/base.html`, `static/img/flags/es.svg`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-18 (74a rodada)

### fix: seletor de idioma vazando como aba duplicada no desktop + invadindo o logo da FNP

- Usuário reportou, com prints: o pill de idioma aparecia duplicado no desktop (uma cópia inline no menu, como se fosse uma 5ª aba "BR Português ∨" ao lado de "Mapa", e outra sobre/ao lado do logo FNP) e sem bandeira (aparecia o texto "BR")
- Causa 1: o item de idioma pensado só pro dropdown mobile (dentro do painel do hamburguer) usava a mesma estrutura/classes dos dropdowns "Sobre"/"Painel", que são visíveis por padrão no desktop — nada escondia esse item fora do mobile
- Causa 2: o pill desktop usava `position: absolute; top: 100%` relativo à caixa do logo FNP, que por estar numa linha mais alta que sua própria altura fazia o pill ficar colado ao lado do logo em vez de abaixo, e eventualmente escapava do header sticky flutuando sobre o conteúdo da página
- Causa 3: bandeiras emoji (🇧🇷/🇬🇧) não têm glifo colorido no Windows/Chrome — caem pro fallback de texto ("BR")
- Corrigido: item mobile só aparece `<=900px` (mesmo limiar do hamburguer); pill desktop reposicionado com os valores (`bottom: -26px; right: 16px`) já documentados como corretos pro antigo pill PT|EN; bandeiras emoji trocadas por SVG local (`static/img/flags/`), independente de fonte do sistema operacional

**Arquivos:** `base_templates/base.html`, `static/css/base.css`, `static/img/flags/br.svg`, `static/img/flags/gb.svg`, `static/img/flags/es.svg`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-18 (73a rodada)

### feat: seletor de idioma redesenhado (bandeira + nome + chevron)

- Pílula PT|EN substituída por um dropdown com bandeira + nome do idioma atual + seta, expandindo para mostrar os idiomas disponíveis — pedido do usuário com referência de outro site
- Desktop: componente novo (`.rb-lang-select`), mesmo visual dos dropdowns Sobre/Painel já existentes, ancorado à direita
- Mobile: reaproveita o mesmo padrão de cascata do Sobre/Painel dentro do painel do hamburguer, sem CSS/JS novo
- Espanhol ainda não entra como opção (falta a infraestrutura de interface — próximo passo)

**Arquivos:** `base_templates/base.html`, `static/css/base.css`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-18 (72a rodada)

### feat: novo banco PT (Fichas/Parâmetros) + tradução automática PT→EN/ES via Gemini

- Fichas e Parâmetros PT passam a ler a planilha combinada "V01_BANCO DE DADOS_2025" (abas `Saida_fichas`/`Saida_parametros`), que a equipe de dados confirmou preservar exatamente as mesmas colunas de sempre — conferido coluna a coluna antes de qualquer mudança. Acesso da conta de serviço liberado; sync local rodado com sucesso: 100 fichas (era 98), 434 parâmetros (era 412)
- Novo serviço `apps/indicadores/services/traducao.py`: gera as versões EN e ES de Fichas/Parâmetros automaticamente via Gemini a partir do conteúdo PT, em vez de depender de uma planilha EN mantida à mão (que deixa de ser lida para essas duas tabelas). Cache em `TraducaoCache` (nova migração) por hash do texto evita retraduzir conteúdo inalterado a cada sync
- Campos que nunca passam por tradução livre: `eixo`/`nivel` (chaves canônicas PT, usadas em lookups internos) e `avaliacao`/`criterio` (vocabulário fixo de 12 valores, para nunca divergir dos dicionários já existentes no Painel)
- Espanhol adicionado como terceiro idioma do banco (Fichas/Parâmetros); Financiamento e Mapa continuam só PT/EN por enquanto
- Dois bugs corrigidos rodando a tradução de verdade (não só com mock): cache gravava uma tradução que falhou (todos os modelos indisponíveis) como se fosse definitiva, impedindo nova tentativa depois; e uma resposta do Gemini sem texto (bloqueio/vazia) quebrava o parse em vez de cair no fallback
- Ajuste de qualidade: a instrução inicial mandava preservar "Decreto nº"/"Lei nº" por inteiro; corrigida para traduzir as palavras ("Decree No.", "Law No.") preservando só o número de identificação

**Arquivos:** `apps/indicadores/services/traducao.py`, `apps/indicadores/services/sheets_reader.py`, `apps/indicadores/management/commands/sync_sheets_db.py`, `apps/indicadores/models.py`, `apps/indicadores/migrations/0002_traducaocache.py`, `apps/indicadores/tests.py`, `.env.example`, `CLAUDE.md`, `docs/CHANGELOG.md`

---

## 2026-11-17 (71a rodada)

### fix: Cloudflare servindo nota-pais.js e i18n.js de setembro (cache nunca invalidado)

- Depois de confirmar duas vezes que o código-fonte estava certo (sem pins/nomes de país no `nota-pais.js`, tradução presente no `i18n.js`) mas a produção continuava mostrando o comportamento antigo, investiguei direto os headers HTTP da produção (`curl -I`) em vez de assumir que era o droplet
- Achado: a produção está atrás do **Cloudflare** (não documentado até agora) e todo estático serve com `Cache-Control: immutable, max-age=31536000` (WhiteNoise) — sem um `?v=N` na URL, o Cloudflare nunca revalida e guarda a mesma resposta por até 1 ano, **nenhum rebuild no droplet muda isso**, porque o CDN nem chega a reconsultar a origem
- `static/js/nota-pais.js` e `static/js/i18n.js` eram os únicos 2 arquivos JS/CSS do projeto inteiro referenciados sem `?v=` (confirmado via grep em todos os templates) — Cloudflare servia cópias de setembro/2026 (`Last-Modified` confirmou), por isso as correções de pins/nomes de país e de tradução pareciam "não aplicadas" mesmo já corrigidas e deployadas
- Adicionado `?v=1` aos dois; regra registrada no `CLAUDE.md` para nunca mais deixar um JS/CSS próprio sem cache-buster

**Arquivos:** `base_templates/base.html`, `templates/municipios/nota-pais.html`, `CLAUDE.md`, `docs/CHANGELOG.md`

---

## 2026-11-17 (70a rodada)

### fix: cores do Painel ▸ Visão Geral invertidas

- Retângulo que abraça o resumo do eixo + critérios (`.pm-eixo-expandido`) estava cinza claro com os cards de critério (`.pm-criterio-item`) em navy; invertido a pedido do usuário: retângulo agora navy, cards de critério agora cinza claro
- Todas as cores de texto, badge de peso, barrinha de 5 segmentos, explicação do waffle, régua e legenda do grid dentro dos dois blocos foram adaptadas (opacidade/tom invertidos) pra continuar legíveis nos novos fundos

**Arquivos:** `static/css/painel-multinivel.css`, `templates/municipios/painel-multinivel.html`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-17 (69a rodada)

### fix: 6 strings dos 3 cards "linha de frente" sem tradução EN

- Ao revisar se a reestruturação toda tinha tradução EN completa, uma varredura de todo `{% trans %}` dos templates contra o `django.po` achou 6 strings sem nenhuma entrada no `.po` (nunca passaram por `makemessages`): os 3 títulos ("Quem sente primeiro"/"Quem executa"/"Quem deve participar") e as 3 descrições dos cards de "Os municípios estão na linha de frente..." na Landing — na versão EN do site essas 6 strings apareciam em português
- Adicionadas ao `django.po` com tradução EN; `.mo` recompilado via `polib`
- Também encontradas (não corrigidas agora, fora do escopo desta sessão): 4 strings sem tradução EN em `sobre.html` ("Cidade" e 3 parágrafos do FAQ), introduzidas em setembro/2026, pré-existentes a esta reestruturação

**Arquivos:** `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `docs/CHANGELOG.md`

---

## 2026-11-17 (68a rodada)

### fix: build do droplet quebrava por msgid duplicado no django.po

- `docker compose build` falhava em `compilemessages` (`msgfmt: found 2 fatal errors`): dois `msgid` duplicados em `locale/en/LC_MESSAGES/django.po` — "Eixos de avaliação" (linhas 625/1906) e "Mapa" (linhas 382/1918), ambos com a mesma tradução, só cadastrados duas vezes por descuido ao longo da sessão
- Duplicatas removidas (mantida só a primeira ocorrência de cada); `.mo` recompilado via `polib` (sem `msgfmt` local, conforme já documentado)

**Arquivos:** `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `docs/CHANGELOG.md`

---

## 2026-11-17 (67a rodada)

### fix: retângulo branco entre "Eixos de avaliação" e o rodapé na Landing

- O fundo acinzentado (`#f7f9fc`) de "Eixos de avaliação do Radar" não chegava até o rodapé — sobrava uma faixa branca (fundo da página) entre o fim da seção e o rodapé navy
- Cores das duas últimas seções invertidas: "Os municípios estão na linha de frente..." (`.lp-frontline-section`) ganha o tom acinzentado; "Eixos de avaliação do Radar" (`.lp-eixos-section`, última antes do rodapé) vira branco puro, igual ao fundo da página — sem seam visível

**Arquivos:** `static/css/landing.css`, `templates/municipios/landing.html`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-17 (66a rodada)

### fix: bolhas de eixo do Painel invertidas — fundo azul, letras brancas

- A paleta azul/branco da rodada anterior (65a) deixou a pílula inativa clara (fundo `#f5f8fa`, texto navy) e só a ativa em navy sólido; usuário pediu o inverso
- Agora todas as pílulas (ativa e inativas) têm fundo navy `#264584` e texto branco; hover/ativa usa um navy mais escuro (`#1a3070`) pra ainda sinalizar a seleção

**Arquivos:** `static/css/painel-multinivel.css`, `templates/municipios/painel-multinivel.html`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-17 (65a rodada)

### fix: bolhas de eixo do Painel na paleta azul/branco

- `.pm-tabs button` (bolhas Governança/Políticas e Planos/Programas/Linhas de Financiamento no Painel ▸ Visão Geral) usava paleta laranja/pêssego sem relação com a identidade visual; trocada pelo azul/branco já usado nos filtros do Nível País e do Mapa Georreferenciado (inativa `#f5f8fa`/`#1a3070`, hover `#e4ecf7`, ativa `#264584`/branco)

**Arquivos:** `static/css/painel-multinivel.css`, `templates/municipios/painel-multinivel.html`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-17 (64a rodada)

### fix: removida a setinha de dropdown dos eixos na Landing

- As linhas de "Eixos de avaliação do Radar" na Landing tinham um ícone de seta (chevron) copiado do padrão de acordeão do Painel ▸ Visão Geral, mas na Landing essas linhas não abrem/fecham nada — a seta sugeria uma interação que não existe
- Ícone e CSS correspondente removidos; layout do restante da linha (título, descrição, nota) sem alteração

**Arquivos:** `templates/municipios/landing.html`, `static/css/landing.css`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-17 (63a rodada)

### fix: fotos nos eixos da Landing + ícones reais na linha de frente

- "Eixos de avaliação do Radar": linhas voltam a ter foto de fundo (mesmas do Painel ▸ Visão Geral) com overlay escuro e texto branco, conforme nova referência enviada — a rodada anterior só tinha acertado a estrutura em lista, não a foto
- "Os municípios estão na linha de frente": ícones genéricos trocados pelos ícones reais pedidos (nuvem de chuva, prédio, aperto de mãos) — Phosphor Icons Fill (MIT), buscados via GitHub
- Círculo de fundo dos ícones trocado do ciano genérico para o navy da identidade visual

**Arquivos:** `templates/municipios/landing.html`, `static/css/landing.css`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-17 (62a rodada)

### fix: 3 seções da Landing quebradas/faltando ou com layout errado

- Pirâmide União/Estados/Municípios ficava invisível na Landing (`opacity: 0` permanente — a animação que revela só existia no script inline de `sobre.html`, nunca carregado aqui); replicada em `landing.js`
- Seção "Os municípios estão na linha de frente..." era um banner único genérico (implementado sem referência visual na rodada anterior); reconstruída como os 3 cards reais pedidos (foto + ícone + título + descrição: "Quem sente primeiro" / "Quem executa" / "Quem deve participar"), mesmas 3 fotos já usadas no triângulo
- Seção "Eixos de avaliação do Radar" trocada do grid de 4 cards com foto de fundo para a lista de linhas cinza-claro (título + descrição à esquerda, nota grande + "Nível Eixo" à direita), conforme referência enviada
- Linha divisória sutil adicionada entre "Por que avaliar" e "Os municípios estão na linha de frente" (mesmo estilo já usado acima de "Eixos de avaliação")

**Arquivos:** `templates/municipios/landing.html`, `static/css/landing.css`, `static/js/landing.js`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-17 (61a rodada)

### fix: véu do Brasil escurecido no Mapa Georreferenciado

- O véu da rodada anterior (60a, `fillOpacity: 0.22`) ficou claro demais sobre o fundo branco sólido — mais claro até que o cinza sólido dos países vizinhos, o oposto da foto de referência do usuário (onde o Brasil fica mais escuro que o entorno)
- Confirmado com o usuário: manter a paleta branco/cinza (não voltar a usar tile de mapa real) só que com o véu bem mais visível
- `fillOpacity` subida para `0.45` e borda para `weight: 1.5` / `opacity: 0.75` — navy translúcido agora fica mais escuro que o cinza sólido dos vizinhos

**Arquivos:** `static/js/mapa-georreferenciado.js`, `templates/municipios/mapa-georreferenciado.html`, `docs/mapa-georreferenciado.md`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-17 (60a rodada)

### fix: veu translucido no Brasil + cores originais das bolinhas

- O dourado da rodada anterior (59a) não agradou — revertido pro azul original `#264584`
- Brasil deixa de ser preenchimento sólido e volta a ser um véu translúcido (`fillOpacity: 0.22`, borda a 50% de opacidade) — mesmo valor usado antes do redesign dos mapas, quando havia tiles OSM por baixo; assim as bolinhas navy sólidas não competem mais com o fundo
- Países vizinhos continuam sólidos (cinza, fronteira branca), mantendo a delimitação pedida na rodada anterior (58a)

**Arquivos:** `static/js/mapa-georreferenciado.js`, `templates/municipios/mapa-georreferenciado.html`, `docs/mapa-georreferenciado.md`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-17 (59a rodada)

### fix: bolinhas de financiamento camufladas sobre o Brasil navy

- A correção anterior (58a rodada) deixou as bolinhas de "Financiamento" na mesma cor navy do preenchimento do Brasil — ficavam camufladas no mapa
- `COR_FINANCIAMENTO` trocada para dourado `#FFCC3C` (mesmo tom do badge de nota do Brasil em `.rb-brasil-badge-*`, já usado na identidade pra destacar sobre o navy); "Sem Financiamento" segue laranja-vermelho, sem mudança

**Arquivos:** `static/js/mapa-georreferenciado.js`, `templates/municipios/mapa-georreferenciado.html`, `docs/mapa-georreferenciado.md`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-17 (58a rodada)

### fix: Mapa Georreferenciado sem fronteiras de países vizinhos

- A rodada anterior (57a) tinha trocado o tile raster por um polígono isolado só do Brasil — ficava um blob sem contexto nenhum ao redor
- Trocado pelo mesmo GeoJSON mundial do Nível País (Natural Earth): todos os países em cinza, Brasil em navy, fronteiras brancas — mesma paleta e fonte de dados, só com o zoom/centro já fixos no Brasil em vez do zoom mundial

**Arquivos:** `static/js/mapa-georreferenciado.js`, `templates/municipios/mapa-georreferenciado.html`, `docs/mapa-georreferenciado.md`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-17 (57a rodada)

### fix: 11 ajustes finos (menu, mapas, painel, landing)

- Fotos dos cards de eixo menos azuis (overlay preto neutro em vez de navy)
- Bolhas de eixo do Painel sempre visiveis desde a Visão Geral (antes so apareciam ao abrir um eixo)
- Nova secao na Landing "Os municípios estão na linha de frente..." entre "Por que avaliar" e "Eixos de avaliação"
- Botão "Critérios e Parâmetros de Avaliação" removido da Visão Geral
- Mapa Georreferenciado: abandonado tile raster de terceiro — fundo branco solido + Brasil cinza solido via GeoJSON (mesma logica vetorial do Nível País), cor exata garantida e sem depender de provedor externo
- Retângulo cinza unico envolvendo resumo + critérios de cada eixo no Painel
- Nível País: nomes de país escritos e pins vermelhos removidos do mapa
- Filtros do Mapa Georreferenciado convertidos pro mesmo tema claro do Nível País
- Hero da Landing: linha divisória e scrim branco removidos; texto com halo branco pra nunca ficar ilegível sobre o Brasil; mapa recentralizado pra afastar o Brasil da área do texto
- Badge da nota do Brasil padronizado (nota grande) entre os dois mapas via classes globais `.rb-brasil-badge-*`

**Arquivos:** `static/js/painel-multinivel.js`, `static/css/painel-multinivel.css`, `templates/municipios/painel-multinivel.html`, `static/js/mapa-georreferenciado.js`, `static/css/mapa-georreferenciado.css`, `static/js/nota-pais.js`, `static/css/nota-pais.css`, `static/js/landing.js`, `static/css/landing.css`, `static/css/base.css`, `templates/municipios/landing.html`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-16 (56a rodada)

### fix: rename EN quebrado para criterio de genero/raca/etnia

- Achado ao testar o Painel com dados reais: a chave de rename em EN ("Gender, Race and Ethnicity Representation") nunca batia com o valor real salvo no banco ("Representation of Gender, Race and Ethnicity") — bug pre-existente, nao introduzido nesta reestruturacao, so ficou visivel agora porque a Visao Geral nova depende do nome renomeado pra achar descricao/peso
- Corrigida a chave nos dois dicts (`_CRITERIO_DISPLAY_EN`, `_EN_CRITERIO`); teste novo com o valor real do banco
- Mesma chave errada estava duplicada em `apps/indicadores/services/avaliacao_painel.py` (usado pela pagina Componentes) — corrigida tambem, conferida via busca em todo o `apps/` (nao sobrou nenhuma outra ocorrencia)

**Arquivos:** `apps/indicadores/services/painel_multinivel.py`, `apps/indicadores/services/avaliacao_painel.py`, `apps/indicadores/tests.py`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-16 (55a rodada)

### fix: correcoes apos teste real no navegador (menu, mapa, comentario vazando)

- Capitalizacao do dropdown "Sobre" corrigida ("O Que É o Radar" → "O que é o Radar", idem "Por Que Avaliar...")
- Mapa Georreferenciado estava quebrado em producao: CARTO Positron passou a exigir API key. Revertido pro tile OSM (sempre gratuito) + filtro CSS pra manter o visual sobrio
- **Achado tecnico:** comentario Django `{# #}` nao suporta multiplas linhas — vaza como texto literal na pagina. Corrigido em 3 templates (`painel-multinivel.html`, `landing.html`, `_federalismo_triangle.html`)
- Banco de dev populado via `sync_sheets_db` (dados reais agora disponiveis pra testar filtros/mapa/painel localmente)
- Fonte do menu aumentada (1.051rem → 1.25rem, degraus do nav fluido escalados) — só 4 itens agora, sobrava espaco

**Arquivos:** `base_templates/base.html`, `static/css/base.css`, `static/css/mapa-georreferenciado.css`, `static/js/mapa-georreferenciado.js`, `templates/municipios/mapa-georreferenciado.html`, `templates/municipios/painel-multinivel.html`, `templates/municipios/landing.html`, `templates/municipios/_federalismo_triangle.html`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-16 (54a rodada)

### fix: Painel - Visao Geral refeita pra bater com os slides dos especialistas

- Usuario apontou que a primeira entrega (abas sempre visiveis) nao batia com os slides detalhados que ele mandou — reescrito do zero em 2 etapas: visao inicial com os 4 eixos recolhidos (foto de fundo, sem bolhas) e, so ao abrir um, bolhas de navegacao + aquele eixo expandido com criterios em cards navy (nao brancos)
- KPI strip e header navy "Painel Multinível" com abas removidos — nao apareciam em nenhum slide
- Texto do waffle trocado pra bater literalmente com o slide
- `painel-multinivel.css` v=19, `painel-multinivel.js` v=11 (reescrita quase total dos dois)

**Arquivos:** `templates/municipios/painel-multinivel.html`, `static/css/painel-multinivel.css`, `static/js/painel-multinivel.js`, `static/js/i18n.js`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

---

## 2026-11-16 (53a rodada)

### feat: Landing - redesign completo (hero mapa + novas secoes)

- Quinta e ultima etapa da reestruturacao pedida pelos especialistas (menu, mapas, landing, Nivel Pais, Painel)
- Hero antiga (iframe so-Brasil + card de chips) substituida por mini-mapa Leaflet mundial (mesma paleta/tooltip do Nivel Pais) com titulo/subtitulo novos; hover no Brasil mostra a nota
- Nova secao "Por que avaliar o Federalismo Climatico?" (triangulo extraido pra partial reutilizavel com Sobre) e "Eixos de avaliacao do Radar" (4 cards com Nivel Eixo vindo do backend do Painel)
- Sidebar "Sobre/Midia/Agenda" + grade "Nossos Paineis" tiradas da pagina a pedido do usuario, mas em stand-by — envolvidas em `{% comment %}` em vez de apagadas, pra poder voltar facil
- Fix critico: imagem de fundo via `{% static %}` nao pode ser concatenada na mao (quebra com storage de manifest em producao) — corrigido aqui e retroativamente no `painel-multinivel.js` da rodada anterior
- `landing.css` v=15, `landing.js` v=1 (novo), `painel-multinivel.js` v=10

**Arquivos:** `templates/municipios/landing.html`, `templates/municipios/_federalismo_triangle.html`, `templates/municipios/sobre.html`, `templates/municipios/painel-multinivel.html`, `static/css/landing.css`, `static/css/metodologia.css`, `static/js/landing.js`, `static/js/painel-multinivel.js`, `apps/municipios/views.py`, `apps/indicadores/services/painel_multinivel.py`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

---

## 2026-11-16 (52a rodada)

### feat: Painel - Visao Geral com acordeao de criterios

- Quarta etapa da reestruturacao pedida pelos especialistas (menu, mapas, landing, Nivel Pais, Painel)
- Dentro do eixo ativo (troca por abas continua exclusiva), cada criterio agora nasce colapsado (nome, descricao, peso quando houver, barrinha de nivel) e expande pra revelar o waffle detalhado; varios podem ficar abertos ao mesmo tempo
- Card de resumo do eixo com foto de fundo, descricao e "Nivel Eixo X/5"
- Backend: `dados_para_grafico` ganha `nivel_eixo` (media simples, sem ponderacao), `total_componentes`, `descricao_eixo` e por criterio `descricao`/`peso`/`nivel_medio`
- 2 testes novos com `RegistroParametro` real conferindo os calculos
- `painel-multinivel.css` v=18, `painel-multinivel.js` v=9

**Arquivos:** `apps/indicadores/services/painel_multinivel.py`, `apps/indicadores/tests.py`, `static/js/painel-multinivel.js`, `static/css/painel-multinivel.css`, `static/js/i18n.js`, `templates/municipios/painel-multinivel.html`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-16 (51a rodada)

### style: Nivel Pais — mapa primeiro, texto reduzido

- Terceira etapa da reestruturacao pedida pelos especialistas (menu, mapas, landing, Nivel Pais, Painel)
- Mapa (filtros + Leaflet) passa a vir antes do texto explicativo; texto reduzido para 1 paragrafo de contexto + 1 frase sobre a nota do Brasil 2025 + definicao + as 3 etapas de calculo, sem o subtitulo "linha de base", o destaque e o fechamento antigos
- Achado durante o teste: essa pagina e a unica fonte de onde o Assistente extrai a nota do Brasil (nao existe no banco) — texto ajustado pra manter "Nivel Pais 3" em ordem de leitura e nao quebrar essa fonte (`ContextoTest.test_paginas_da_plataforma_entram_como_fontes_nos_dois_idiomas`)
- Textos novos traduzidos em EN; `.mo` recompilado via `polib`

**Arquivos:** `templates/municipios/nota-pais.html`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-16 (50a rodada)

### feat: cascata no menu (Sobre, Painel) + reordenacao

- Segunda etapa da reestruturacao pedida pelos especialistas (menu, mapas, landing, Nivel Pais, Painel)
- Menu: "Sobre" e "Painel" viram dropdowns com sub-itens; ordem nova Sobre → Nível País → Painel → Mapa; "Financiamento Climático" oculto do menu (rota continua no ar); "Mapa Georreferenciado" renomeado para "Mapa"
- Dropdown construido do zero (hover/focus-within no desktop, sanfona por clique no mobile) — nao existia nenhum mecanismo assim no projeto
- 2 ids de ancora novos em `sobre.html` (`#sb-o-que-e`, `#sb-por-que-avaliar`) com `scroll-margin-top` pra nao ficarem atras do header sticky
- 2 blocks novos (`menu_painel_active_sub`, `menu_avaliacao_active_sub`) em `painel-multinivel.html`/`avaliacao-painel.html`/`linha-do-tempo.html` — Django nao aceita repetir o mesmo nome de `{% block %}` no mesmo template pai (testado antes de aplicar)
- 5 strings novas traduzidas em EN; `.mo` recompilado via `polib`
- `base.css` v=23, `sobre.css` v=27, `metodologia.css` v=55

**Arquivos:** `base_templates/base.html`, `static/css/base.css`, `static/css/sobre.css`, `static/css/metodologia.css`, `templates/municipios/sobre.html`, `templates/municipios/metodologia.html`, `templates/municipios/painel-multinivel.html`, `templates/municipios/avaliacao-painel.html`, `templates/municipios/linha-do-tempo.html`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

---

## 2026-11-16 (49a rodada)

### style: fundo do site 100% branco + paleta consolidada dos mapas

- Primeira etapa da reestruturacao pedida pelos especialistas tecnicos (menu, mapas, landing, Nivel Pais, Painel) — este bloco cobre fundo branco e paleta de mapas, o resto vem em rodadas seguintes
- Removida a textura `fundo-bg.png` do `html` e das zonas de hero (Inicio, Landing, Metodologia); `--color-bg-page` passa de azul claro para branco
- Nivel Pais e Mapa Georreferenciado consolidados na mesma paleta (oceano branco, continente cinza, Brasil navy, fronteiras brancas): oceano do Nivel Pais era azul claro, agora branco; Mapa Georreferenciado trocou o tile OSM colorido por CARTO Positron sem rotulos. Novos tokens `--map-ocean-color`/`--map-land-color`/`--map-brazil-color`/`--map-border-color` em `tokens.css`
- Rotulo da barra de filtros do Nivel Pais alinhado ao padrao visual (maiusculas/peso/espacamento) do Mapa Georreferenciado
- `base.css` v=22, `tokens.css` v=3, `inicio.css` v=13, `landing.css` v=14, `metodologia.css` v=54, `nota-pais.css` v=12, `mapa-georreferenciado.js` v=5

**Arquivos:** `static/css/base.css`, `static/css/tokens.css`, `static/css/inicio.css`, `static/css/landing.css`, `static/css/metodologia.css`, `static/css/nota-pais.css`, `static/js/mapa-georreferenciado.js`, `static/js/nota-pais.js`, `base_templates/base.html`, `templates/municipios/inicio.html`, `templates/municipios/landing.html`, `templates/municipios/metodologia.html`, `templates/municipios/nota-pais.html`, `templates/municipios/mapa-georreferenciado.html`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-11-12 (48a rodada)

### fix: terceiro modelo de fallback do Gemini no Assistente

- Producao ficou indisponivel por dois dias (2026-10-21) com os dois modelos do Assistente respondendo 503 (alta demanda) ao mesmo tempo — cota/sobrecarga do plano gratuito afetando `gemini-3.5-flash` e `gemini-3.1-flash-lite` juntos
- Terceiro modelo de reserva (`gemini-3-flash`) adicionado a `GEMINI_MODELS`; a pergunta so fica indisponivel se os tres falharem
- `ASSISTENTE_ORCAMENTO_S` (orcamento por pergunta) de 25 para 40s, para cobrir as 3 tentativas de 15s cada com folga
- Testado: 34/34 testes do Assistente passando, `flake8`/`black --check` limpos

**Arquivos:** `apps/assistente/servico.py`, `.env.example`, `docs/CHANGELOG.md`

---

## 2026-10-23 (47a rodada)

### fix: acentos e pontuacao corrompidos (Nivel Pais e dados EN)

- Filtro "Regioes Monitoradas" do Nivel Pais mostrava "Ãfrica" e "Ãsia": o proprio template estava com o texto corrompido (UTF-8 salvo como Latin-1), o que tambem impedia a traducao EN de ser encontrada. Corrigido para "África" e "Ásia" (e um comentario no mesmo arquivo)
- Varredura de toda a producao (9 paginas, APIs, filtros dos 4 eixos e tabela/ficha de cada componente, PT e EN, 562 pedidos): PT limpo; alem do template, 73 trechos corrompidos so nos dados EN: Mapa (`api/mapa/dados`, 49), Financiamento (`api/financiamento/tabela`, 4), nomes e fichas de componentes (`api/avaliacao`, 20, ex.: "National Climate Change Fund â€“ FNMC"). Todos de pontuacao: "â€“" (–), "â€™" (’), "â€œ" (“) e "â€‹" (espaco invisivel)
- `sheets_reader._corrigir_mojibake` reescrita: corrige trecho a trecho em vez da celula inteira, reconhece o byte inicial "â" (antes so "Ã"/"Â") e continuacoes lidas como Latin-1 ou cp1252, so converte sequencias que formam UTF-8 valido e remove o espaco invisivel U+200B. Acento legitimo na mesma celula ("Câmara – São Paulo") fica intacto
- Teste novo `CorrigirMojibakeTest` (48 no total)
- **Depois do deploy, rodar `sync_sheets_db` no droplet** para reimportar as planilhas com a correcao

**Arquivos:** `templates/municipios/nota-pais.html`, `apps/indicadores/services/sheets_reader.py`, `apps/indicadores/tests.py`, `docs/CHANGELOG.md`, `CLAUDE.md`

---

## 2026-10-22 (46a rodada)

### style: fresta clara abaixo do rodape

- Sobravam 0,6 a 1,4 px entre o rodape e o fim da pagina (altura fracionada), mostrando o fundo claro do `html` como uma linha branca
- `.rb-footer-landing` com sombra solida navy de 4px logo abaixo, cobrindo a fresta sem mudar a altura da pagina
- Conferido com Playwright em Nivel Pais, Sobre, Inicio, Metodologia e Landing, nas escalas 100%, 125% e 150%
- `base.css` v=21

**Arquivos:** `static/css/base.css`, `base_templates/base.html`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

---

## 2026-10-20 (45a rodada)

### docs: fim de expediente

- `CLAUDE.md`: estado dos remotos (`b74d213`), configuracao do `.env` do droplet (chave do Gemini e tempos limite do paliativo), pendencias (deploy de `b74d213`, revogar tokens do GitHub expostos, decisao do plano pago) e resumo do dia

**Arquivos:** `CLAUDE.md`, `docs/CHANGELOG.md`

---

## 2026-10-20 (44a rodada)

### feat: Assistente usa os textos das paginas da plataforma como fonte

- Usuario perguntou o Nivel Pais do Brasil e o assistente respondeu que nao havia a informacao: o Nivel Pais (Brasil 2025 = 3) e a metodologia de calculo so existem no texto das paginas, que nao estavam no contexto
- `contexto.ler_paginas()`: renderiza os templates de Nivel Pais, Metodologia, Sobre, Inicio e Landing no idioma da pergunta e corta o texto em secoes (h1-h3), ignorando menu, rodape, scripts, desenhos, o proprio chat e o FAQ (que ja entra como [P..]). Formulas MathML saem em uma linha (`NE k = [ ∑ ( NPa ⋅ Fr ) ] / ∑ Fr`) e tabelas com colunas separadas por `|`
- Cada secao vira uma fonte `[S..]` com link para a pagina; editar a pagina ou recompilar as traducoes atualiza o assistente sozinho (versao do contexto inclui a data dos templates e do `.mo`)
- 21 secoes por idioma; contexto de ~41,7k para ~50,4k tokens por pergunta (+21% de custo por pergunta)
- Citacoes em lista (`[F11, F29]`), que o modelo as vezes escreve, agora viram links no chat e contam como fonte; prompt pede um ID por colchete
- Golden set: 3 perguntas novas (Nivel Pais, calculo do Nivel Eixo, fator de relevancia)
- Teste real no Gemini: "Qual e a nota em Nivel Pais para o Brasil" responde Nivel Pais 3 citando a pagina; "Como e calculado o Nivel Eixo?" traz a formula citando a Metodologia; nenhum numero sem lastro
- Calculo automatico do Nivel Eixo/Pais a partir do banco ficou de fora: o fator de relevancia (peso 1 a 3) de cada componente e o criterio prioritario de cada eixo nao estao nas planilhas
- 2 testes novos (47 no total); `assistente.js` v=5

**Arquivos:** `apps/assistente/contexto.py`, `apps/assistente/servico.py`, `apps/assistente/avaliacao.py`, `apps/assistente/golden_set.json`, `apps/assistente/tests.py`, `static/js/assistente.js`, `base_templates/base.html`, `docs/CHANGELOG.md`, `CLAUDE.md`

---

## 2026-10-20 (43a rodada)

### style: icone do Assistente com o simbolo do Radar Brasil

- Estrelinha generica de IA trocada pelo simbolo do Radar Brasil com uma estrelinha ao lado, no botao flutuante, no cabecalho e no estado vazio do chat
- Desenho unico em `<symbol>` reaproveitado com `<use>`; `assistente.css` v=6

**Arquivos:** `templates/assistente/_widget.html`, `static/css/assistente.css`, `base_templates/base.html`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

---

## 2026-10-20 (42a rodada)

### style: icones de voto do Assistente redesenhados

- Polegares util/nao util com desenho proprio cada um (Lucide); antes o SVG estava malformado e o "nao util" era o "util" espelhado, ficando torto
- Voto escolhido fica com o polegar preenchido
- `assistente.css` v=5, `assistente.js` v=4

**Arquivos:** `static/css/assistente.css`, `static/js/assistente.js`, `base_templates/base.html`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

---

## 2026-10-19 (41a rodada)

### docs: fim de expediente, Assistente de dados em producao

- `feature/assistente-dados` integrada em `next` e `main` (fast-forward, `916669a`) e publicada em `origin` e `prod`; deploy no droplet com `GEMINI_API_KEY` no `.env`
- `CLAUDE.md`: estado atual, secao do Assistente, CI com 45 testes (`pytest apps`), tokens separados por remoto (escopo `workflow` necessario para alterar a CI), pendencias (chave da service account no historico publico, plano pago, cron de retencao)

**Arquivos:** `CLAUDE.md`, `docs/CHANGELOG.md`

---

## 2026-10-16 (40a rodada)

### fix: Assistente compativel com celular e tablet

- Medicao com Playwright (iPhone 13 em pe e deitado, Galaxy S9+, iPad Mini) mostrou 5 problemas: campo com fonte de 14px (o iPhone da zoom na pagina ao tocar); alvos de toque de 28 a 42px (padrao do projeto: 44px); celular deitado com painel flutuante de 222px de altura cobrindo o cabecalho; pagina de tras rolando junto com o chat; teclado podendo cobrir o campo
- Telas de toque (`pointer: coarse`): campo com 16px, botoes limpar/fechar/votar com 44px e enviar com 46px, sugestoes com 44px de altura minima, citacoes com area de toque ampliada (~44px) sem mudar o visual
- Tela cheia tambem no celular deitado (`max-height: 500px` + toque), com cabecalho compacto; rodape de IA/DPO mantido (transparencia); altura `100dvh` e ajuste ao teclado via `visualViewport`
- Pagina de tras travada enquanto o chat ocupa a tela (`html.as-travado`); rolagem da conversa nao vaza para a pagina (`overscroll-behavior: contain`)
- Botao "voltar" do celular fecha o chat em vez de sair da pagina (`history.pushState` ao abrir em tela cheia)
- No celular o teclado so sobe quando o visitante toca no campo (antes subia ao abrir o chat e a cada resposta, cobrindo o texto)
- iPad e desktop: painel flutuante como antes; desktop sem mudanca visual
- `assistente.css` v=4, `assistente.js` v=3. Validado com Playwright nos 4 aparelhos + desktop, sem erros no console e sem rolagem horizontal

**Arquivos:** `static/css/assistente.css`, `static/js/assistente.js`, `base_templates/base.html`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

---

## 2026-10-14 (39a rodada)

### perf: Assistente responde ou desiste rapido quando o Gemini gratuito esta lento

- Usuario relatou respostas muito demoradas. Medicao nos registros: 4-5s com o `gemini-3.5-flash`; apos a cota diaria dele acabar (20/dia), as perguntas caiam nas reservas lentas (`gemini-3-flash-preview` 8-17s, `gemini-3.5-flash-lite` 17s). Teste direto em 14/10: plano gratuito sobrecarregado em todos os modelos (503 em 1s nos rapidos; `3-flash-preview` travando 24-30s ate falhar)
- Causa que piorava tudo: o SDK do Google repetia cada chamada que falhava ate 5 vezes com espera crescente, e nao havia tempo limite (uma chamada chegou a travar por mais de 400s no teste)
- Correcoes em `servico.py`: SDK sem repeticoes (`attempts=1`, a reserva e a nossa lista); tempo limite de 15s por chamada (`GEMINI_TIMEOUT_S`) e teto de 25s por pergunta incluindo reservas (`ASSISTENTE_ORCAMENTO_S`); modelo com cota diaria esgotada (429) fica marcado no cache e e pulado ate a cota voltar (prazo lido do `retryDelay` do Google); timeout e 500/504 tambem passam para a reserva; reservas lentas removidas da lista padrao (fica `gemini-3.5-flash` + `gemini-3.1-flash-lite`)
- Resultado com o Google sobrecarregado: mensagem de indisponivel em 3-6s, contra 30s a mais de 1 min antes
- Nivel de "raciocinio" (thinking) do modelo nao foi alterado: o ganho nao pode ser medido com o servico sobrecarregado; medir quando normalizar
- 3 testes novos (45 no total)

**Arquivos:** `apps/assistente/servico.py`, `apps/assistente/tests.py`, `.env.example`, `docs/CHANGELOG.md`

---

## 2026-10-13 (38a rodada)

### feat: Assistente, respostas reaproveitadas, feedback, revisao no admin e retencao (LGPD)

- **Respostas reaproveitadas:** a primeira pergunta de uma conversa, se ja foi respondida com os mesmos dados, devolve a resposta guardada sem chamar a IA (~0,5s no teste, contra ~10s) e sem contar no limite diario. Chave = pergunta normalizada (sem acento, caixa, espacos e pontuacao final) + idioma + versao dos dados (`versao_respostas()`: fichas, financiamentos, Mapa e FAQ); qualquer `sync_sheets_db` ou edicao do FAQ invalida tudo. Perguntas de acompanhamento (com historico) e respostas marcadas como nao uteis nunca sao reaproveitadas
- **Feedback no widget:** "Esta resposta foi util?" com 👍/👎 abaixo de cada resposta; voto gravado em `InteracaoAssistente.util`, pode ser trocado e persiste na conversa. `POST /assistente/api/avaliar/` so aceita interacoes do proprio visitante (hash do IP) nas ultimas 24h
- **Revisao pela equipe:** interacoes no admin do Django (`/admin/`), so leitura, com busca por pergunta/resposta e filtros por feedback, reaproveitamento, idioma, modelo e erro
- **Retencao (LGPD):** `python manage.py limpar_assistente [--dias N] [--simular]` apaga interacoes mais antigas que `ASSISTENTE_RETENCAO_DIAS` (padrao 90, a confirmar com o DPO); rodar diariamente via cron no droplet
- Migration 0002 (`chave_cache`, `em_cache`, `util`); `assistente.css` v=3, `assistente.js` v=2; 4 strings EN
- 8 testes novos (42 no total); validado no navegador: voto gravado e mantido entre paginas, mesma pergunta em outra sessao respondida em 0,5s

**Arquivos:** `apps/assistente/views.py`, `apps/assistente/urls.py`, `apps/assistente/models.py`, `apps/assistente/migrations/0002_interacaoassistente_chave_cache_and_more.py`, `apps/assistente/contexto.py`, `apps/assistente/admin.py`, `apps/assistente/management/commands/limpar_assistente.py`, `apps/assistente/tests.py`, `templates/assistente/_widget.html`, `static/js/assistente.js`, `static/css/assistente.css`, `base_templates/base.html`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `.env.example`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

### chore: Mais modelos gratuitos na lista de reserva do assistente

- Decisao do usuario: seguir no plano gratuito por enquanto (desenvolvimento e testes internos)
- Cada modelo tem cota diaria propria; a lista de reserva passa a ter 4 modelos que responderam no teste de 2026-10-13: `gemini-3.5-flash` (~2s), `gemini-3.1-flash-lite` (~2s), `gemini-3-flash-preview` (~14s), `gemini-3.5-flash-lite` (~44s). Fora da lista: `gemini-3.6/3.7/3.8-flash` e `gemini-flash-latest` (503 ou cota esgotada no teste) e `gemini-flash-lite-latest` (~120s)

**Arquivos:** `apps/assistente/servico.py`, `.env.example`, `docs/CHANGELOG.md`

### feat: Avaliador do assistente (golden set) e cota real do plano gratuito

- `python manage.py avaliar_assistente [--lang en] [--limite N] [--pausa S] [--saida arquivo.json]`: roda as perguntas do FAQ (fonte esperada = a propria pergunta) + `apps/assistente/golden_set.json` (4 casos semente: Mapa, ficha, agregacao regional e recusa fora de escopo; substituir pelas 20-30 perguntas dos especialistas)
- `avaliacao.py` pontua cada resposta: respondeu sem erro, citou a fonte esperada (ou recusou quando devia) e **todo numero da resposta tem lastro nos dados** (contexto ou retorno de `consultar_mapa`), com tolerancia de arredondamento pela forma escrita ("R$ 724,6 milhões" bate com 724.603.778; "R$ 724,9 milhões" e reprovado)
- `servico.responder()` passa a devolver `dados_ferramentas` (o que `consultar_mapa` retornou ao modelo)
- Primeira rodada real (PT): **8 de 8 respostas obtidas aprovadas** (fonte certa, nenhum numero sem lastro); as 5 restantes falharam por cota
- **Cota real do plano gratuito:** `gemini-3.5-flash` = **20 requisicoes por dia por projeto** (`GenerateRequestsPerDayPerProjectPerModel-FreeTier`); perguntas que usam `consultar_mapa` gastam 2 requisicoes. Inviavel para o volume previsto (~4.800 perguntas/dia)
- 5 testes novos (35 no total)

**Arquivos:** `apps/assistente/avaliacao.py`, `apps/assistente/golden_set.json`, `apps/assistente/management/__init__.py`, `apps/assistente/management/commands/__init__.py`, `apps/assistente/management/commands/avaliar_assistente.py`, `apps/assistente/servico.py`, `apps/assistente/tests.py`, `docs/CHANGELOG.md`

### fix: Assistente, falhas inesperadas viravam erro 500 sem registro; DPO trocado

- Pergunta do usuario sem resposta no teste local: o `runserver` dele estava com uma versao antiga do `servico.py` carregada (referencia a `MODELO`, nome ja removido); o arquivo atual funciona. Solucao: reiniciar o servidor
- O episodio mostrou uma falha real: qualquer erro fora de `AssistenteIndisponivel` (ex.: queda de rede que o SDK nao trata como erro da API) virava pagina 500, sem registro e com o widget mostrando so a mensagem generica. Agora a view captura qualquer excecao: registra `Tipo: mensagem` em `InteracaoAssistente.erro`, loga com traceback e responde 503 em JSON com a mensagem amigavel
- DPO do widget: `mutiraobrasil@fnp.org.br` (era `nucleo.dados@fnp.org.br`, que continua como contato de seguranca no `SECURITY.md`)
- 1 teste novo (falha inesperada); total 30

**Arquivos:** `apps/assistente/views.py`, `apps/assistente/tests.py`, `templates/assistente/_widget.html`, `docs/design.md`, `docs/CHANGELOG.md`

### style: Botao do assistente no modelo do sistema FNP

- Sem a borda branca de 3px; fundo navy `#1f3266` (um tom acima do rodape `#101d4f`, para nao sumir sobre ele) com sombra suave
- Icone trocado pelo "brilhos" do Assistente FNP (estrela de 4 pontas + "+" no canto superior direito), tambem no cabecalho e no estado vazio do painel
- `assistente.css` v=2

**Arquivos:** `templates/assistente/_widget.html`, `static/css/assistente.css`, `base_templates/base.html`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

### feat: Assistente de dados, etapa 3 (widget do chat no lugar do "voltar ao topo")

- Pedido do usuario: o botao flutuante do chat substitui o botao "voltar ao topo" no canto inferior direito, em todas as paginas
- Removidos: botao `#rb-scroll-top` e seu JS (`base.html`) e o CSS `.rb-scroll-top` (`components.css` v=3)
- Novo widget (`templates/assistente/_widget.html`, `static/css/assistente.css` v=1, `static/js/assistente.js` v=1), no padrao da referencia "Assistente FNP": botao navy com icone de IA; painel com cabecalho navy (limpar, expandir, fechar); estado vazio com 3 sugestoes clicaveis; entrada com envio; indicador "Consultando os dados do Radar Brasil..."; rodape com aviso de IA, "nao insira dados pessoais" e DPO `nucleo.dados@fnp.org.br`
- Citacoes `[F12]`/`[P3]`/`[MAPA]` viram numeros clicaveis que levam a lista "Fontes" da resposta, com link para a fonte (externos em nova aba)
- Seguranca: texto do modelo sempre escapado antes de virar HTML (so negrito, listas e paragrafos sao aplicados); links aceitos apenas `http(s)` ou caminho interno; token CSRF do proprio template (cookie CSRF e HttpOnly)
- Conversa guardada no `sessionStorage` (sobrevive a troca de pagina); Esc fecha; mobile (<= 600px) em tela cheia; no Mapa Georreferenciado em <= 900px o botao sobe para acima da legenda do mapa
- 19 strings EN no `django.po` + `django.mo`
- Validado com Playwright: pergunta real respondida em ~6s com citacao e fonte, persistencia entre paginas, Esc, mobile, sem sobreposicao com legenda/controles do mapa, sem erros no console. 1 teste novo (29 no total)

**Arquivos:** `templates/assistente/_widget.html`, `static/css/assistente.css`, `static/js/assistente.js`, `base_templates/base.html`, `static/css/components.css`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `apps/assistente/tests.py`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

### fix: Assistente de dados, primeiro teste real com o Gemini

- Chave `GEMINI_API_KEY` criada na conta `nucleo.dados@fnp.org.br` (plano gratuito, sem faturamento)
- Corrigido: o cliente do Gemini era descartado na mesma linha e o Python fechava a conexao no meio da requisicao; agora fica referenciado. Troca para a interface de chat do SDK (`chats.create` + `send_message`), recomendada para chamada de funcao
- Modelos testados em 2026-10-13: `gemini-flash-latest` e `gemini-3.8-flash` com 503 (alta demanda), `gemini-2.5-*` indisponiveis para contas novas, `gemini-3.5-flash` respondendo em ~1,7s. Padrao: `gemini-3.5-flash` com reserva automatica `gemini-3.1-flash-lite` quando o principal responde 503 ou 429 (variavel `GEMINI_MODELS`)
- Teste real (4 perguntas, 5 a 12s cada, ~44 mil tokens de entrada): FAQ respondido citando [P2]; Niteroi via `consultar_mapa` (5 empreendimentos, R$ 724,6 mi); CONDRAF com os 5 niveis conferidos contra a base; pergunta sobre eleicao recusada como fora do escopo
- 1 teste novo (reserva de modelo); total 28

**Arquivos:** `apps/assistente/servico.py`, `apps/assistente/tests.py`, `.env.example`, `docs/CHANGELOG.md`

### feat: Assistente de dados, etapa 2 (Gemini Flash e API do chat)

- Provedor: Gemini Flash no plano gratuito do Google AI Studio (decisao do usuario; a API do Claude nao tem plano gratuito). SDK oficial `google-genai` 2.30.0; `google-auth` atualizado para 2.62.0 (exigencia do SDK; sync das planilhas conferido)
- `servico.py`: instrucao de sistema com regras de grounding (responder so com as fontes, nunca inventar numeros, citar IDs `[F12]`/`[P3]`/`[L5]`/`[MAPA]`, recusar fora de escopo, tratar texto das fontes como dado) + todo o contexto; `consultar_mapa` exposta como funcao ao modelo; ultimas 6 mensagens como memoria; so IDs de fontes que existem viram citacao
- `POST /assistente/api/perguntar/`: valida a pergunta (ate 500 caracteres), limites em janela de 24h contados no banco (20 por visitante e 500 no total, ajustaveis por variavel de ambiente), cota esgotada ou falha do provedor vira 503 com mensagem amigavel em PT/EN
- Modelo `InteracaoAssistente` (migration 0001): pergunta, resposta, fontes, modelo, tokens, latencia e erro, com o IP so como hash com sal (LGPD)
- `.env.example`: `GEMINI_API_KEY`, `GEMINI_MODEL`, `ASSISTENTE_LIMITE_IP_DIA`, `ASSISTENTE_LIMITE_TOTAL_DIA`
- 7 testes novos (Gemini simulado): citacoes, cota esgotada, chave ausente, validacao, limite por visitante, 503 sem contar no limite

**Arquivos:** `apps/assistente/servico.py`, `apps/assistente/models.py`, `apps/assistente/migrations/0001_initial.py`, `apps/assistente/views.py`, `apps/assistente/urls.py`, `apps/assistente/tests.py`, `setup/urls.py`, `requirements.txt`, `.env.example`, `docs/CHANGELOG.md`

### feat: Assistente de dados, etapa 1 (contexto e consulta ao Mapa)

- Novo app `apps/assistente` (base do chat de dados do Radar Brasil; ainda sem modelo de linguagem, sem endpoint e sem widget)
- `contexto.py`: monta todo o conteudo textual como fontes numeradas para ir inteiro no prompt: FAQ da pagina Sobre (`[P1]`..`[P9]`, lido do proprio template e traduzido pelo `.po`), fichas tecnicas com os criterios avaliados (`[F1]`..), linhas de financiamento (`[L1]`..). Reaproveita `get_ficha()`/`get_tabela()` (mesmos rotulos e renomeacoes do site). Cache por processo, invalidado a cada `sync_sheets_db` ou edicao do FAQ
- Tamanho medido: 153 fontes, ~41 mil tokens por idioma (PT e EN); arquitetura enxuta aprovada pelo usuario (sem embeddings/vector store enquanto o corpus couber no contexto)
- `ferramentas.py`: `consultar_mapa()` agrega os empreendimentos do Novo PAC (RegistroMapa) por municipio (sem diferenciar acento), UF, regiao, eixo e estagio: totais, investimento estimado, divisao por estagio/eixo/executor e os 15 maiores empreendimentos
- 7 testes novos em `apps/assistente/tests.py`; CI passa a rodar `pytest apps` (antes so `apps/indicadores/tests.py`)

**Arquivos:** `apps/assistente/__init__.py`, `apps/assistente/apps.py`, `apps/assistente/contexto.py`, `apps/assistente/ferramentas.py`, `apps/assistente/tests.py`, `setup/settings.py`, `.github/workflows/ci.yml`, `docs/CHANGELOG.md`

---

## 2026-09-30 (37a rodada)

### style: Mapa animado como fundo do hero no mobile (Metodologia e Sobre)

- No mobile (<= 900px) o mapa HUD animado do hero ficava escondido (`display: none`), deixando titulo e subtitulo sobre fundo liso
- Agora o mapa ocupa o hero inteiro atras do texto (posicao absoluta, `opacity: .4`, sem capturar toque) e o texto fica por cima (`z-index: 1`)
- Vale para as duas paginas que usam o hero `.meto-hero-*`; `metodologia.css` v=53
- Validado com Playwright a 390 e 768px nas duas paginas: texto legivel, sem scroll horizontal

**Arquivos:** `static/css/metodologia.css`, `templates/municipios/metodologia.html`, `templates/municipios/sobre.html`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

---

## 2026-09-30 (36a rodada)

### style: Indicador do scroll-stack de fotos no estilo bolinhas

- Tracos horizontais da 1a versao ficaram "crus"; testada uma versao com contador "01 / 04", trilho e icone de mouse, que o usuario nao aprovou
- Versao final: 4 bolinhas verticais, a da foto atual vira pilula navy alongada com transicao suave; demais em azul claro
- Validado com Playwright: acompanha as 4 fotos e o recomeco do ciclo, sem erros no console

**Arquivos:** `templates/municipios/sobre.html`, `static/css/sobre.css`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

### feat: Indicador de rolagem no scroll-stack de fotos (Sobre)

- As fotos da secao "Federalismo Climatico" rolam com a roda do mouse, mas nada sinalizava isso ao usuario
- Novo indicador a esquerda da foto: um traco por foto (4), o da foto atual mais longo e navy `#264584`, os demais curtos `rgba(38,69,132,.32)`; atualizado no mesmo `updateScrollPhotos()` e com transicao suave
- So desktop (> 900px), onde a rolagem por roda existe; no mobile as fotos trocam por toque
- Validado com Playwright a 1280, 1440 e 1920px: indicador centrado na foto, a 22px dela, acompanhando a rolagem nos dois sentidos

**Arquivos:** `templates/municipios/sobre.html`, `static/css/sobre.css`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

### style: Textos pequenos dos graficos do Fact Sheet mais legiveis

- Rotulos das categorias, textos verticais das barras ("Em acompanhamento" / "Em analise") e notas de rodape estavam muito pequenos
- Aumentados (rotulos 7 para 9px, textos das barras 6.5 para 8.5px, notas 7.5 para 9.5px, antes do zoom 1.4; mobile tambem maior) e com mais contraste sobre o fundo escuro
- Validado com Playwright em PT e EN a 1440, 800 e 390px: rotulos cabem nas colunas, nada fora dos cards

**Arquivos:** `static/css/sobre.css`, `docs/design.md`, `docs/CHANGELOG.md`

### style: Bloco de evolucao do Fact Sheet em azul escuro

- Mesmo layout de cards, na paleta de azul escuro da antiga folha 02 do Fact Sheet: fundo `#161c4e`, cards `#1d2560`, destaque `#adc6e5`, textos brancos
- Barras de 2025 em azul claro com numeros em navy; barras sem resultado, grade e eixos em azul translucido
- Validado com Playwright em PT e EN a 1440, 800 e 390px

**Arquivos:** `templates/municipios/sobre.html`, `static/css/sobre.css`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

### style: Titulo do hero do Sobre no mesmo padrao da Metodologia

- O estilo ja era identico (Sora 800, 40px, mesma cor, conferido com Playwright), mas o texto do Sobre e mais longo e quebrava em 3 linhas ("O que é o Radar / Brasil - Federalismo / Climático?"), enquanto o da Metodologia fecha em 2
- No desktop (>= 901px) o h1 do Sobre avanca 24px sobre o padding-right de 32px da coluna: fecha em 2 linhas ("O que é o Radar Brasil -" / "Federalismo Climático?") sem mudar fonte ou tamanho
- As duas paginas agora quebram igual em todas as larguras (3 linhas ate 1100px, 2 linhas a partir de 1180px), em PT e EN

**Arquivos:** `static/css/sobre.css`, `docs/design.md`, `docs/CHANGELOG.md`

### style: Graficos do Fact Sheet no novo layout de cards

- Bloco "Evolucao do Federalismo Climatico brasileiro no tempo" com cabecalho (sobretitulo, titulo, subtitulo, selo "Atualizacao 2025-2026") e graficos em cards brancos com sobretitulo, titulo, icone/selo do ano e nota de rodape
- Graficos (SVG) com barras de cantos arredondados, anos e eixos sem resultado em cinza com texto vertical, valores na base das barras e eixos alinhados as grades
- Titulos dos graficos de componentes encurtados para "Componentes avaliados em 2025/2026"
- 16 novas strings EN no `django.po` + `django.mo` recompilado
- Validado com Playwright em PT e EN a 1440, 800 e 390px: nada fora da folha ou dos cards, sem erros

**Arquivos:** `templates/municipios/sobre.html`, `static/css/sobre.css`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

### fix: Graficos do Fact Sheet desalinhados e vazando as margens

- Graficos "Nivel Pais ao longo do tempo" e "Numero de componentes avaliados em 2025/2026" refeitos em SVG inline (antes: dezenas de `div` em posicao absoluta que desalinhavam conforme a largura)
- Layout pela referencia: duas colunas iguais, titulos em uma linha, barras largas, anos futuros em cinzas progressivos
- Estetica harmonizada com o topo da folha: cards arredondados, DM Sans, titulos navy, grade tracejada e eixos com setas
- CSS dos graficos reduzido de ~300 para ~90 linhas
- Validado com Playwright em PT e EN a 1440, 800 e 390px: nada fora da folha ou dos cards, titulos em uma linha, sem erros

**Arquivos:** `templates/municipios/sobre.html`, `static/css/sobre.css`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

### fix: Gauge do Fact Sheet serrilhado

- Divisas entre as fatias apareciam serrilhadas (`conic-gradient` com paradas duras nao tem antialiasing)
- Gauge redesenhado em SVG inline: 4 setores de anel em arcos vetoriais, filetes brancos via `stroke` e numeros em `<text>`; CSS do gradiente e do furo (`::after`) removido

**Arquivos:** `templates/municipios/sobre.html`, `static/css/sobre.css`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

### style: Areas em azul claro do Fact Sheet iguais a referencia

- Cards, botao "Sobre o Radar Brasil" e card de avaliacao reestilizados pela imagem de referencia: fonte DM Sans, novos icones (mapa do Brasil, monitor com grafico, relogio), cores, espacamentos e gauge com filetes brancos entre as fatias
- Novo icone `static/img/icon-brasil-fact-sheet.svg` (variante recolorida de `avatar-principal.svg`)
- DM Sans 700 incluida no link de fontes da pagina Sobre
- Validado com Playwright em PT e EN a 1440, 800 e 390px

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `static/img/icon-brasil-fact-sheet.svg`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

### feat: Novo titulo e subtitulo do hero da pagina Sobre

- Titulo: "O que é o Radar Brasil - Federalismo Climático?" (era "Como avaliamos o Radar Brasil?"); espaco inseparavel antes do hifen para ele nao abrir a linha seguinte
- Subtitulo: "Esta plataforma de avaliação do federalismo climático brasileiro é uma iniciativa da FNP no âmbito do Programa Mutirão Brasil, em parceria com o C40 e o GCoM."
- Traducoes EN adicionadas no `django.po` + `django.mo` recompilado

**Arquivos:** `templates/municipios/sobre.html`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `docs/CHANGELOG.md`

### feat: Fact Sheet substituido pela versao "Evolucao do Federalismo Climatico"

- Pagina Sobre: as 2 folhas A4 antigas deram lugar a uma folha unica (topo com cards + avaliacao, e bloco de evolucao com grafico do Nivel Pais por ano e componentes avaliados em 2025/2026), a partir do HTML/CSS fornecido
- CSS escopado em `.sb-infographic`; ampliacao de 140% no desktop via `zoom` (sem hack de margem); `sobre.css` v=26
- Corrigidos defeitos do design original: fatias e numeros do gauge, coluna direita dos graficos cortada, anos sobrepostos, texto cortado no primeiro card, botao quebrando linha e sobreposicao no mobile
- i18n: 7 novas strings EN no `django.po` + `django.mo` recompilado
- Validado com Playwright em PT e EN a 1440, 800 e 390px: sem scroll horizontal, sem erros no console, animacoes terminam visiveis

**Arquivos:** `templates/municipios/sobre.html`, `static/css/sobre.css`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `docs/design.md`, `docs/CHANGELOG.md`, `CLAUDE.md`

---

## 2026-09-28 (35a rodada)

### docs: Skills recomendadas, CONSTRAINTS.md e grafo local

- `CLAUDE.md`: nova secao "Skills recomendadas neste projeto" (quando usar cada skill aqui + particularidades para agentes) e atualizacao do estado de 2026-09-28
- `CONSTRAINTS.md` (novo): barra minima de qualidade em 3 dimensoes (peso de imagens <= 500 KB, testes nos services, acessibilidade basica); ainda sem verificacao no CI
- `.gitignore`: ignora `graphify-out/` (grafo de conhecimento gerado localmente pelo graphify)

**Arquivos:** `CLAUDE.md`, `CONSTRAINTS.md`, `.gitignore`, `docs/CHANGELOG.md`

---

## 2026-09-28 (34a rodada)

### chore — Nota Metodologica atualizada

- Substituicao do PDF `static/doc/Mutirão Brasil - Nota Metodológica 01 (Radar Brasil).pdf` pela versao revisada

**Arquivos:** `static/doc/Mutirão Brasil - Nota Metodológica 01 (Radar Brasil).pdf`, `docs/CHANGELOG.md`

---

## 2026-09-23 (33a rodada)

### fix — Encoding corrompido (mojibake) em textos vindos do Google Sheets

- Cards do Mapa Georreferenciado mostrando nomes como "SÃ£o LuÃ­s" em vez de "São Luís" -- classico caso de texto UTF-8 lido/colado como Latin-1/cp1252 (cada caractere acentuado virou dois: "ã" -> "Ã£", "í" -> "Ã­")
- Apanhado geral no banco (dev, `.venv` local) confirmou o mesmo padrao tambem em `RegistroFicha` e `RegistroParametro` (ex.: "PAC SeleÃ§Ãµes" em vez de "PAC Seleções"), em PT e EN -- nao era so no Mapa nem so em EN
- Causa: o texto ja vem assim da celula da planilha (alguem colou conteudo mal decodificado); o `sync_sheets_db` so importa o que esta na Sheet, sem corrigir
- Corrigido na leitura (`sheets_reader.py`): nova funcao `_corrigir_mojibake()` tenta o round-trip `encode('latin-1').decode('utf-8')` em toda celula de texto, mas so quando a celula contem os marcadores classicos desse tipo de corrupcao ('Ã' ou 'Â'); se o round-trip falhar (nao e mojibake de verdade, ex.: "PAVIMENTAÇÃO" com Ç/Ã legitimos), o texto original e mantido intacto -- sem falsos positivos
- Aplicado nos 3 pontos de leitura das planilhas (`_ler`, `ler_financiamento`, `ler_mapa`) -- cobre fichas, parametros, financiamento e mapa, PT e EN, automaticamente a cada `sync_sheets_db`
- Validado com Playwright/scan direto no banco: strings corrompidas (Seleções, Consórcio, Sertão, Pajeú) corrigidas corretamente; strings limpas e o caso "PAVIMENTAÇÃO" (Ç/Ã legitimos em maiusculas) permanecem intactos
- **Nao corrige dados ja salvos automaticamente** -- precisa rodar `sync_sheets_db` novamente (reimporta e substitui os registros de cada idioma) para os dados existentes no banco de producao serem corrigidos

**Arquivos:** `apps/indicadores/services/sheets_reader.py`, `docs/CHANGELOG.md`

---

## 2026-09-23 (32a rodada)

### fix — Landing (EN): chips do card "Knowledge in Action" quebravam linha (landing.css v13)

- `.lp-info-chip` com `padding: 3px 10px` -- em EN "Dashboards" + "Maps" + "Data" ultrapassavam a largura disponivel do card (`.lp-info-card`, 210px) por poucos pixels, e "Data" caia para uma segunda linha
- Em PT ("Painéis"/"Mapas"/"Dados") cabia normalmente, entao so aparecia com EN selecionado
- Corrigido reduzindo o padding horizontal do chip para `8px` (testado com Playwright: minimo que cabe e 9px, usado 8px com margem de seguranca); adicionado `white-space: nowrap` como reforço
- Testado com Playwright headless em PT e EN: nenhuma quebra em nenhum dos dois idiomas

**Arquivos:** `static/css/landing.css`, `templates/municipios/landing.html`, `docs/CHANGELOG.md`, `docs/design.md`

---

## 2026-09-23 (31a rodada)

### fix — Header: revisao do fix de menu (base.css v20) — nav desktop fluido em vez de hamburger

A 30a rodada (abaixo) resolveu a quebra de linha estendendo o hamburger para `max-width:1600px`, mas isso fez a versao desktop de qualquer notebook comum (1366/1440/1600px) virar hamburger — feedback do usuario: "quero que a versao desktop fique como versao desktop... nao colocar o sanduiche do mobile como solucao".

**Revertido** o hamburger em 1600px. **Nova abordagem:** fonte/padding dos nav-links e altura das logos encolhem em 6 degraus conforme a tela estreita, mantendo o menu completo em uma linha (nav desktop de verdade, nao dropdown):

| max-width | fonte do link | padding-x | logo Radar | logo FNP |
|---|---|---|---|---|
| (base) >1600px | 1.051rem | 18px | 74px | 62px |
| 1600px | 0.95rem | 14px | 68px | 56px |
| 1440px | 0.875rem | 12px | 64px | 52px |
| 1300px | 0.8125rem | 10px | 58px | 48px |
| 1180px | 0.75rem | 8px | 52px | 42px |
| 1080px | 0.6875rem | 6px | 46px | 38px |
| 980px | 0.625rem | 5px | 42px | 34px |

Cada degrau foi encontrado empiricamente com Playwright headless (menor fonte que ainda cabe em uma linha em cada largura, com margem de seguranca). Abaixo de **900px** nem 10px de fonte cabe mais em uma linha — essa faixa (janela estreita/tablet, nao notebook real) e a unica que ainda colapsa para hamburger, igual ao padrao mobile ja existente em `<=768px`.

Testado com Playwright headless em 31 larguras (375px a 1920px, incluindo todas as resolucoes comuns de notebook: 1920/1600/1536/1440/1400/1366/1300/1280/1024): menu sempre em uma linha ate 920px, sem sobrepor a logo FNP; hamburger so entra abaixo de 900px.

**Arquivos:** `static/css/base.css`, `base_templates/base.html`, `docs/CHANGELOG.md`, `docs/design.md`

---

## 2026-09-23 (30a rodada)

### fix — Header: menu de navegacao quebrava linha em notebooks (base.css v19)

- Com a fonte cheia dos 7 itens do menu (`Sobre, Metodologia, Paineis, Componentes, Financiamento Climatico, Mapa Georreferenciado, Nivel Pais`), so cabiam em uma linha a partir de ~1570px de largura efetiva
- Havia dois breakpoints intermediarios (1280px/1024px) tentando encolher fonte/padding dos links para caber, mas nao eram suficientes -- o menu quebrava para 2-3 linhas em qualquer largura entre ~769px e ~1565px (a maioria dos notebooks comuns, e qualquer tela com escala de SO/zoom do navegador reduzindo a largura efetiva, ex.: usuario precisando ir para 90% de zoom para caber)
- Corrigido estendendo o breakpoint do menu hamburger (que ja existia para mobile <=768px) para `max-width: 1600px` -- acima disso o menu aparece em uma linha normalmente, abaixo disso colapsa para o dropdown, nunca mais quebra
- Removidas as regras de encolher fonte dos nav-links nos breakpoints 1280px/1024px (obsoletas, o menu ali agora esta sempre no modo dropdown); mantido apenas o encolhimento progressivo das logos nesses breakpoints
- Testado com Playwright headless em 16 larguras (375px a 1920px): nenhuma quebra de linha em nenhuma largura, dropdown abre corretamente em coluna unica
- **Revisado na 31a rodada** apos feedback do usuario -- ver acima

**Arquivos:** `static/css/base.css`, `base_templates/base.html`, `docs/CHANGELOG.md`, `docs/design.md`

---

## 2026-09-23 (29a rodada)

### fix — i18n EN: strings faltando no Fact Sheet (Sobre) e na intro do Nível País

- `sobre.html`: titulo "Fatores predominantes para a avaliacao da governanca multinivel?" (Sheet-02, `.factor-title h3`) usava `{% trans %}` mas o msgid nao existia no `django.po` — aparecia em portugues mesmo com EN selecionado
- `nota-pais.html`: bloco `.np-intro` inteiro (2 paragrafos do topo + card "Brasil - linha de base 2025" com 2 paragrafos + 3 definicoes de nivel + badge "Brasil 2025" + destaque + fechamento) foi reescrito em algum momento anterior mas o `django.po` ainda so tinha a versao antiga do texto ("No Mapa Mundi abaixo...") -- 11 strings novas adicionadas
- `django.mo` recompilado (547 entradas) via polib
- Testado com Playwright headless (cookie `django_language=en`): todas as strings renderizam em ingles corretamente, incluindo caracteres especiais (em-dash em "Brazil — 2025 baseline")

**Arquivos:** `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `docs/CHANGELOG.md`

---

## 2026-09-23 (28a rodada)

### fix — Sobre: legenda do gauge descentralizada + overflow horizontal na pagina

Dois problemas distintos identificados e corrigidos na secao Fact Sheet (Sobre):

**1. Legenda perdia a centralizacao apos a animacao de entrada (causa raiz do bug reportado):**
- `.legend` centraliza via `left:50%; transform: translateX(-50%)`
- A entrada v23 aplicou `animation: fs-up` na legenda ao entrar no viewport; a keyframe `fs-up` define `transform: translateY(...)` sem o `translateX(-50%)`
- CSS nao mescla transforms — a animation substitui o `transform` inteiro pela duracao (e permanentemente, por causa do `fill-mode: both`), entao a legenda perdia o -50% em X assim que a animacao rodava, ficando com a borda esquerda no centro do sheet e o restante cortado a direita
- Corrigido com nova keyframe `fs-up-centered` que reafirma `translateX(-50%)` em todos os frames; `.legend` passou a usar essa animation em vez de `fs-up`
- Testado com Playwright headless: centro da legenda e do sheet coincidem exatamente apos a animacao (antes: ~178px de diferenca)

**2. Overflow horizontal fantasma na pagina:**
- `.fact-sheets` ocupa 100% da largura de `.sb-infographic` (full-bleed, `.rb-main` expandido) antes do `transform: scale(1.4)`
- O `scale` amplia essa caixa larga inteira a partir do centro, criando uma area invisivel maior que a viewport e gerando scrollbar horizontal na pagina (sem conteudo visivel nela)
- Corrigido com `overflow-x: hidden` em `.sb-infographic`, contendo o overflow escalado sem afetar o layout visivel
- Confirmado via Playwright: `scrollWidth` da pagina volta a ser igual ao `innerWidth`

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/CHANGELOG.md`, `docs/design.md`

---

## 2026-09-23 (27a rodada)

### fix — Modal ficha tecnica (Componentes): overlay atras do header ao rolar a pagina

- `.ap-modal-overlay` tinha `z-index: 1000`, menor que `.rb-header-wrapper` (`z-index: 1001`)
- O cabecalho colorido do modal (titulo, botao PDF, X de fechar) ficava coberto pelo header sticky do site
- Corrigido para `z-index: 1100` — acima do header em qualquer posicao de rolagem

**Arquivos:** `static/css/avaliacao-painel.css`, `templates/municipios/avaliacao-painel.html`, `docs/CHANGELOG.md`, `docs/design.md`

---

## 2026-09-18 (26a rodada)

### style — Fact Sheet v23: animacoes de entrada nos elementos

- Keyframes: fs-up (fade+translateY), fs-from-left (fade+translateX), fs-pop (fade+scale), fs-fade
- IntersectionObserver (threshold 0.08) adiciona .fs-animate + .fs-visible a cada .fact-sheet quando entra no viewport
- Sheet-01 hero: h1, h2, outline-btn em cascata (delay 0.10s-0.28s); cards 01-03 deslizam da esquerda (delay 0.36s-0.64s); hero-wave e network em fade junto com h1
- Sheet-01 evaluation: speech em pop (0.18s); gauge em pop (0.36s); numeros do gauge fade apos o gauge (0.82s); legenda up (0.74s)
- Sheet-02: h2 + pills em cascata da esquerda; factor-title up; paragrafos do factor-copy em cascata (0.22s-0.70s)
- Progressive enhancement: sem JS os elementos ficam visiveis; prefers-reduced-motion desativa tudo

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/CHANGELOG.md`

---

## 2026-09-18 (25a rodada)

### content — FAQ sobre.html: dois textos atualizados

1. "Qual o escopo do Radar Brasil?" - resposta substituida: paragrafo unico -> dois paragrafos com o escopo federal e os tres fatores do recorte (acessibilidade, agenda CHAMP, papel da Uniao)
2. "Quais os fatores predominantes para a avaliacao da governanca multinivel?" - novo paragrafo inserido sobre ponderacao por relevancia federativa (peso 2 no criterio principal, peso 1 nos demais)

**Arquivos:** `templates/municipios/sobre.html`, `docs/CHANGELOG.md`

---

## 2026-09-18 (24a rodada)

### style — Fact Sheet v22: h2 e botao subidos para nao sobrepor cards

- h2 "Federalismo climatico": top:72px -> top:58px
- outline-btn: top:98px -> top:76px
- Botao bottom agora em ~100px vs cards em top:108px — 8px de folga sem sobreposicao

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/CHANGELOG.md`

---

## 2026-09-18 (23a rodada)

### style — Fact Sheet v21: botao com fundo branco + curva 3x mais grossa

1. outline-btn: background rgba(255,255,255,0.92) + color:#161c4e + z-index:10 (aparece acima dos cards)
2. hero-wave: stroke-width 2.5 -> 7.5 (3x mais grossa); top:55px -> top:120px (centraliza a curva no meio dos 440px do hero)

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/CHANGELOG.md`

---

## 2026-09-18 (22a rodada)

### style — Fact Sheet v20: curva SVG S-curve + relogio card-03

1. hero-band removido: substituido por SVG .hero-wave com path bezier S-curve (M0 100 C 100 20, 200 180, 297 100 S 494 20, 594 100) — curva passa pelo centro dos 3 icones (y≈155px do hero), stroke rgba(255,255,255,0.22)
2. card-03 icon: revertido de termometro para relogio analogico (circle + polyline) conforme referencia

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/CHANGELOG.md`

---

## 2026-09-18 (21a rodada)

### style — Fact Sheet v19: botao hero, hero-band e icones 02/03

1. outline-btn: movido de top-right (top:22/right:18) para abaixo do h2 (top:98/left:28) + background:transparent explicito
2. hero-band: faixa semi-transparente (rgba branco 9%) de 46px no nivel dos icones circulares (top:130), conectando visualmente os tres cards
3. card-02 icon: monitor com polyline de linha de tendencia (era monitor com linhas horizontais)
4. card-03 icon: termometro com marcacoes (era relogio), relacionando medicao climatica

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/CHANGELOG.md`

---

## 2026-09-18 (20a rodada)

### style — Fact Sheet v18: escala 140% via CSS transform

- `.fact-sheets`: `transform: scale(1.4); transform-origin: top center; margin-bottom: 648px`
- margin-bottom compensa overflow inferior do scale: (820+28+772) × 0.4 = 648px
- Abordagem via transform preserva todos os posicionamentos absolutos internos sem recalculo

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/CHANGELOG.md`

---

## 2026-09-18 (19a rodada)

### style — Fact Sheet v17: legenda do gauge em linha unica

- legend: `flex-wrap: nowrap` (era `wrap`) + `gap: 8px` (era 10px) — todos os 4 itens ficam na mesma linha centralizada

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/CHANGELOG.md`

---

## 2026-09-18 (18a rodada)

### style — Fact Sheet v16: legenda centralizada + curvinhas inferiores corrigidas

1. legenda: centralizada em relacao a folha via `left: 50%; transform: translateX(-50%)` (era `left: 12px`)
2. ft-bl / ft-br: border-radius corrigidos — a curva deve apontar para o INTERIOR da caixa: .ft-bl agora `0 17px 0 0` (canto superior-direito arredondado) e .ft-br agora `17px 0 0 0` (canto superior-esquerdo arredondado), espelhando o comportamento dos cantos superiores

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/CHANGELOG.md`

---

## 2026-09-18 (17a rodada)

### style — Fact Sheet v15: gauge corrigido (at 50% 100%) + curvinhas em 4 cantos do factor-title

1. gauge conic-gradient: adicionado `at 50% 100%` — centra o gradiente na borda inferior (centro real do semicirculo), exibindo corretamente as 4 cores nos 180° visiveis
2. gauge numeros: reposicionados para o centro geometrico de cada segmento com centro em (155,155) — n32: left:46 top:93; n18a: left:118 top:37; n18b: left:184 top:38; n30: right:38 top:96
3. n18b: cor alterada para navy (#161c4e) para contraste no segmento claro (#adc6e5)
4. speech-tail: posicionado em `right: 24px` (era `left: calc(50%+40px)`) — aponta para a direita em direcao ao gauge, como se o grafico "falasse"
5. factor-title cantos inferiores: adicionados `.ft-corner .ft-bl` e `.ft-corner .ft-br` via HTML `<span>` — cria as 4 curvinhas navy (topo + base) da caixa azul

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-09-18 (16a rodada)

### style — Fact Sheet v14: 5 ajustes finos de fidelidade ao design de referencia

1. card-01 icon: globo SVG substituido por avatar-principal.svg (img com card-avatar-icon 56px)
2. card-body: top:64px + min-height:248px (era 58/300) — corrige corte na borda inferior do pill dentro do hero 440px
3. conic-gradient do gauge: reescrito para cobrir apenas os 180° visiveis (from 270deg); segmentos agora em 58.8/33.1/33.1/55.1 graus — exibe 4 cores; gauge deslocado left:142px; numeros em posicoes originais (n32 left:45 top:62, n18a left:118 top:12, etc.)
4. speech-tail: alterado de seta direita para triangulo apontando para baixo (border-top:26px solid #adc6e5)
5. method-pills: reposicionados (top:64/150/236px, era 86/172/258) para que o ultimo pill caiba dentro dos 318px da secao; h2 methodology compactado (0.9rem, padding-top:14px)
6. factor-title::before/::after: movidos do rodape (bottom) para o topo (top) — cria os "abaulados" (curvas concavas nas quinas superiores da caixa azul) conforme referencia

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-09-18 (15a rodada)

### style — Fact Sheet v13: reconstrucao com design system do usuario (sobre.css v13)

Paleta correta: navy #161c4e / slate #536084 / blue #adc6e5 / light #efefef

Redesign completo seguindo o CSS de design system fornecido:

**Sheet 01 (594x820px):**
- `.sheet01-hero` (440px): fundo slate #536084, h1/h2 absolutos, outline-btn pill, 3 arcos decorativos .network
- `.info-card` × 3: posicao absoluta (left 42/229/416px), `.round-icon` circulo 90px (efefef/adc6e5/efefef), `.card-body` pill border-radius:62px min-height:300px
- card-02: round-icon fundo adc6e5, card-body fundo navy #161c4e
- `.sheet01-evaluation` (380px): fundo branco
- `.speech` balao arredondado fundo #adc6e5 com `.speech-tail` triangulo para a direita
- `.gauge` semicirculo 310x155px via `conic-gradient(from 270deg, ...)` + `::after` furo branco
- `.gauge-number` × 4 (n32/n18a/n18b/n30): n32 em navy para contraste sobre segmento claro
- `.legend` com `.dot` circulares coloridos por eixo

**Sheet 02 (583x772px):**
- `.methodology` (318px): h2 em #adc6e5, 3 `.method-pill` escalonados em staircase
- `.pill-label` circulo 80px slate, `.pill-copy` texto branco
- `.factors` (454px): fundo navy #161c4e
- `.factor-title` box azul #adc6e5 com `::before`/`::after` cantos navy recortados
- `.chevrons` dois `<span>` com `border-right + border-bottom + rotate(45deg)` formando V duplo
- `.factor-copy` paragrafos brancos com `.lead`, `.relevance` e pesos

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-09-18 (14a rodada)

### style — Reconstrucao completa do Fact Sheet seguindo design system fornecido (sobre.css v12)

Paleta correta: #1f3350 (navy-900) / #3c4d6b (navy-700) / #4a5b78 (navy-600) / #a9c1e0 (blue-300) / #cfdcef (blue-200)

Estrutura completamente refeita:
- Header: fundo #3c4d6b, padding-bottom 80px para ícones sobreporem
- Icon row: 3 circulos brancos 72px com box-shadow, margin-top -44px sobrepostos ao header
- sb-info-icon-circle--filled: variante navy-900 com icone branco (col do meio)
- Cards de texto (sb-info-card): fundo #1f3350, rabinho ::before apontando para cima
- sb-info-card--alt: variante #14233a para col do meio
- strong nos cards: display:block para separar do texto
- Eval section: fundo #cfdcef, h3 Sora 1.1rem #3c4d6b
- Grafico horseshoe: cores atualizadas para paleta nova (gray-200/navy-600/blue-300/navy-900)
- sb-info-step: badge navy-700 com margin-right -26px sobrepos pill navy-900
- sb-info-highlight: fundo navy-900, pill #cfdcef com texto #22304a
- Chevrons: dois span com caracter U+2304 (down-pointing curved angle) empilhados
- sb-info-wtag: bold #a9c1e0

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-09-18 (13a rodada)

### style — Segunda rodada de fidelidade do Fact Sheet ao design de referencia (sobre.css v11)

- sb-info-callout: speech bubble em #c0d8f0 com triangulo CSS ::after apontando para o grafico
- sb-info-chevron: refeito com ::before/::after formando V real (barras anguladas 35deg)
- sb-info-factors-pill: cor #3558a0 (azul medio, contraste claro contra fundo #0f1c47)
- sb-info-right: fundo #d4e5f5 (azul mais saturado)
- sb-info-orb: tamanho 64px
- Texto das colunas: text-align justify
- Versao CSS bump para v=10 no template

**Arquivos:** `static/css/sobre.css`, `templates/municipios/sobre.html`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-09-17 (12a rodada)

### style — Redesign Fact Sheet em Sobre para fidelidade ao design de referencia (sobre.css v10)

- Zona escura (sb-info-dark-zone): header + 3 colunas agora compartilham fundo navy #101d4f
- Orbs circulares (sb-info-orb): circulo 58px border-radius:50%, fundo rgba(255,255,255,.12), icone SVG branco 26px
- Texto das colunas: cor branca/rgba nos paragrafos e strong (no dark-zone)
- Grafico horseshoe: 270 graus com rotate(135), viewBox ajustado, max-width 240px
- Painel direito: fundo #c8d8ea; bolhas navy escuro #172c62 com texto branco
- Fatores: fundo #101d4f; sb-info-factors-pill em #1e3575 arredondado; sb-info-factors-chevrons com dois chevrons CSS diagonais; lista com texto branco e marcadores quadrados
- Responsivo: breakpoint 920px (era 860px)

**Arquivos:** `static/css/sobre.css`, `docs/design.md`, `docs/CHANGELOG.md`

---

## 2026-09-17 (11a rodada)

### feat — Fact Sheet nativo em Sobre + correcao nav EN "Sobre" -> "About"

**fix: nav EN "Sobre" (locale/en/LC_MESSAGES/django.po + django.mo)**
- Adicionada entrada `msgid "Sobre" msgstr "About"` ao arquivo de traducoes EN
- Corrige item do menu que aparecia em portugues na versao EN

**feat: infografico Fact Sheet restaurado em sobre.html (sobre.css v9)**
- Substituido o placeholder removido por infografico nativo HTML/CSS fiel ao design Visme
- Dois paineis em grid 1fr/1fr (responsivo: 1 coluna em mobile <=860px)
- Painel esquerdo:
  - Header navy escuro com marca "Radar Brasil / Federalismo climatico" e badge "Sobre o Radar Brasil"
  - 3 colunas com icones SVG: O que e / Fontes dos dados / Recorte temporal
  - Secao "O que o Radar Brasil avalia?" com grafico donut semicirculo SVG (4 segmentos: 32/18/18/30)
  - Legenda 2x2 com cores por eixo
- Painel direito:
  - Titulo "Como avaliamos o federalismo climatico?"
  - 3 bolhas escalonadas (staircase): EIXOS / CRITERIOS / PARAMETROS com setas de fluxo
  - Secao "Fatores predominantes" com chips Peso 3/2/1 + descricoes
- Todos os textos com suporte i18n ({% trans %})
- 11 novas entradas EN no django.po (535 total): "Sobre", "O que e o Radar Brasil:", "Fontes dos dados...", "Recorte temporal:", "O que o Radar Brasil avalia?", "Como avaliamos o federalismo climatico?", "Eixos", "Criterios", "Parametros", "Dimensao especifica...", "Foram definidos 5 niveis..."
- django.mo recompilado (535 entradas)

**Arquivos:** `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `templates/municipios/sobre.html`, `static/css/sobre.css`

---

## 2026-09-17 (10a rodada)

### feat — Traducoes EN completas para Sobre e Metodologia (django.po + django.mo)

- Adicionadas ~170 novas entradas em locale/en/LC_MESSAGES/django.po
- Total: 524 strings compiladas no django.mo (era 349)
- Sobre: hero "Como avaliamos o Radar Brasil?" + descricao; FAQ completo (10 pares Q&A)
- Metodologia: hero desc atualizada (componentes); secao 1 atualizada (componentes)
- Criterios — definicoes e parametros de todos os eixos:
  - Governanca: Operacionalidade, Espaco de Dialogo Federativo, Diversidade e
    Representatividade, Comunicacao e Transparencia, Sustentabilidade Financeira
  - Politicas e Planos: Operacionalidade, Espaco de Dialogo Federativo,
    Sustentabilidade Financeira, Comunicacao e Transparencia
  - Programas: Cooperacao Federativa, Capilaridade e Alcance Territorial,
    Sustentabilidade Financeira, Fortalecimento da Capacidade Local,
    Monitoramento e Avaliacao
  - Linhas de Financiamento: Desenho Participativo, Capacidade de Execucao
    Descentralizada, Monitoramento e Prestacao de Contas
- Escopo: contagens atualizadas (32/18/18/30); novos labels "componentes de
  governanca" e "politicas ou planos"
- Nota Metodologica: aria-label e body text do bloco
- Calculo: todos os textos novos (Fator de Relevancia, cards Parcial/Eixo/Pais,
  tabelas, legendas); Peso 1/2/3 com descricoes e exemplos
- UI: "Informacao" e "Clique em um criterio para ver sua definicao..."

## 2026-09-17 (9a rodada)

### fix — Linha de divisao entre "Por que avaliar" e fotos restaurada em Sobre (sobre.css v8)

- body.sobre-page .meto-scroll-section: border-top alterado de none para 1px solid rgba(38,69,132,.10)
- Restaura a linha fina de divisao de secao padrao entre a secao de federalismo e a secao de fotos

## 2026-09-17 (8a rodada)

### fix — Russia cinza no mapa Nota Pais; nota metodologica dentro da coluna; linha fantasma em Sobre removida (metodologia.css v52, sobre.css v7)

**fix: Russia cinza no mapa Nota Pais (nota-pais.js)**
- mouseout handler restaurava fillColor para CONTINENT_COLORS["Europe"] = "#4E80C5" (azul)
- Corrigido: mouseout agora usa fillColor gray identico ao estado inicial e ao applyFilter
  - iso === "BRA" → "#264584" (Brasil continua azul)
  - match → "#B0BCC8" (cinza medio para paises filtragem ativa)
  - !match → "#D0D8DF" (cinza mais claro para paises fora do filtro)

**fix: bloco Nota Metodologica dentro da coluna de texto (metodologia.html + metodologia.css v52)**
- Bloco meto-nota-block movido de volta para dentro de meto-scope-text-col
  (estava fora do meto-scope-grid, ocupando largura total)
- Colocado apos o meto-scope-timeline (linha do tempo de abrangencia)
- Stats sidebar continua visivel ao lado, como desejado
- CSS: removidos border-top e padding-top do bloco; gap 48px → 28px; margin-top 40px → 24px
- Dimensoes da capa: 260x368px → 200x283px (scale 0.4370 → 0.3361) para caber na coluna
- Mobile (<=900px): 220x311px → 180x255px (scale 0.3697 → 0.3025)

**fix: linha de separacao fantasma em Sobre (sobre.css v7)**
- Linha visual entre "Por que avaliar o Federalismo Climatico?" e secao de fotos
- Causa: border-top herdado do meto-scroll-section ou artefato do overflow
- Corrigido com: body.sobre-page .meto-scroll-section { border-top: none }
  e body.sobre-page .meto-federalism-section { border-bottom: none }

## 2026-09-17 (7a rodada)

### style — Nota Metodologica: layout cover esquerda + texto direita (metodologia.css v51)

- Nota Metodologica movida para bloco full-width abaixo do grid "O que avaliamos?"
- Capa do PDF (iframe) como elemento principal no lado esquerdo, clicavel (link para PDF)
- Texto descritivo + CTA "Abrir documento" no lado direito
- Removidos: meto-nota-row, meto-nota-card, meto-nota-info, meto-nota-desc
- Adicionados: meto-nota-block, meto-nota-cover-link, meto-nota-text-side, meto-nota-body-text, meto-nota-cta-btn
- Responsive mobile (<=900px): coluna unica, cover centralizada

## 2026-09-17 (6a rodada)

### style — Cards com fundo #f6f8ff e linhas de divisao entre secoes restauradas (metodologia.css v50, sobre.css v6)

- Cards e caixas de texto: background alterado para #f6f8ff (RGB 246 248 255)
  - meto-concept-box, meto-tl-card, meto-def-card, meto-eixo-card: #fff/#f5f8ff → #f6f8ff
  - meto-scope-timeline, meto-nota-card, meto-calc-card: #fff/rgba → #f6f8ff
  - meto-stat-pill: rgba(255,255,255,.72) → #f6f8ff
- Linhas de divisao entre secoes restauradas (border-top):
  - meto-federalism-section: border-top 1px solid rgba(38,69,132,.10)
  - meto-timeline-section: border-top 1.5px solid rgba(38,69,132,.12)
  - meto-howwe-section: border-top 1px solid rgba(38,69,132,.10)
  - meto-criteria-section: border-top 1px solid rgba(38,69,132,.08)
  - meto-scope-section: border-top 1px solid rgba(38,69,132,.10)
  - meto-calc-section: border-top 1px solid rgba(38,69,132,.10)
- Linha de divisao do factsheet restaurada (sobre.css):
  - sb-factsheet-placeholder: border-bottom 1.5px solid rgba(38,69,132,.12)

## 2026-09-17 (5a rodada)

### fix — Fundo das paginas Sobre e Metodologia: var(--color-bg-page) em vez de transparent (metodologia.css v48, sobre.css v4)

- Corrige aparencia branca causada por transparent (fundo-bg.png muito claro)
- body.metodologia-page e body.sobre-page: transparent → var(--color-bg-page) (#d9e8f5)
- Resultado: azul claro consistente em toda a pagina, igual ao fundo global do site

## 2026-09-17 (4a rodada)

### style — Fundos das secoes transparentes para usar cor global do site (metodologia.css v47, sobre.css v3)

- Removidos todos os backgrounds brancos e azulados das secoes de Sobre e Metodologia
- Body de metodologia-page e sobre-page: #ffffff → transparent
- Secoes alteradas para transparent: meto-federalism-section, meto-timeline-section,
  meto-howwe-section, meto-criteria-section, meto-scope-section, meto-calc-section
- Factsheet placeholder: gradient → transparent
- Todas as secoes agora expoe o fundo global (fundo-bg.png, azul claro) uniformemente
- Cards internos (meto-eixo-card, meto-def-card, meto-stat-pill, etc.) mantêm fundo branco

## 2026-09-17 (3a rodada)

### style — Sobre: fact sheet movido para apos o hero (sobre.html)

- Secao `sb-factsheet-placeholder` deslocada de antes para depois do bloco `meto-hero-zone`
- Ordem correta: hero com mapa animado aparece primeiro; fact sheet exibido logo abaixo

### style — Metodologia: hero recebe mapa animado e layout 2 colunas (metodologia.html, metodologia.css v46)

- Hero saiu do modo "compact" (sem coluna direita) e passou a ter `meto-hero-right` com iframe `mapa-brasil-hud.html`
- Layout agora identico ao da pagina Sobre: titulo/badge/descricao a esquerda, mapa HUD a direita
- Secao "O que avaliamos?": texto da Nota Metodologica e card PDF agora aparecem lado a lado
- Adicionado `.meto-nota-row` (flex gap-28 align-start) para o par descricao + nota-card
- CSS bump v45 → v46

### style — Nivel Pais: titulo simplificado e intro redesenhada (nota-pais.html, nota-pais.css v11)

- Titulo alterado de "Nivel Pais - Radar Brasil" para "Nivel Pais"
- Redesign visual da secao intro: hierarquia tipografica clara, secao Brasil em card grid 2 colunas
- Badge navy "3 / Nivel Pais / Brasil 2025" exibido ao lado do texto explicativo
- Steps 1→2→3 (Nivel Parcial, Nivel Eixo, Nivel Pais) com numeros circulares navy
- Paragrafo de destaque e paragrafo de fechamento com classes proprias
- CSS bump v10 → v11

## 2026-09-17 (2a rodada)

### fix — Sobre: pagina full-width igual a Metodologia (sobre.css v2)

- Adicionada regra `body.sobre-page .rb-main { max-width: 100%; margin: 0; padding: 0 }` em sobre.css
- Sem essa regra, `.rb-main` do base.css limitava o conteudo a 1000px (aparencia "estreita")
- Atualizada versao do CSS de ?v=1 para ?v=2 e metodologia.css de ?v=44 para ?v=45 no sobre.html

### style — Metodologia: definicoes completas de todos os criterios (metodologia.html, metodologia.css v45)

- Todos os 17 criterios nos 4 eixos agora possuem definicao e 5 parametros de nivel expandiveis
- Eixo Governanca: Operacionalidade (ja tinha), Espaco de Dialogo Federativo, Diversidade e Representatividade, Comunicacao e Transparencia, Sustentabilidade Financeira
- Eixo Politicas e Planos: Operacionalidade, Espaco de Dialogo Federativo, Sustentabilidade Financeira, Comunicacao e Transparencia
- Eixo Programas: Cooperacao Federativa, Capilaridade e Alcance Territorial, Sustentabilidade Financeira, Fortalecimento da Capacidade Local, Monitoramento e Avaliacao
- Eixo Linhas de Financiamento: Desenho Participativo da Linha de Financiamento (nome corrigido), Capacidade de Execucao Descentralizada, Monitoramento e Prestacao de Contas
- Substituido paragrafo de hint (meto-criteria-hint) por icone (i) ao lado do titulo com tooltip flutuante navy

## 2026-09-17

### feat — Nova pagina Sobre (sobre.html, sobre.css, views.py, urls.py, base.html)

- Nova pagina `/sobre/` criada com view Django e URL propria
- Conteudo: placeholder Fact Sheet ("em breve"), hero compacto, secao federalismo com piramide SVG, scroll stack de 4 fotos, linha do tempo com 4 eventos (2023-2024), FAQ com 10 perguntas (accordion)
- Hero e secoes de contexto historico movidos de metodologia.html para sobre.html
- FAQ usa padrao accordion `aria-expanded` + `hidden`: somente uma pergunta aberta por vez
- CSS proprio `static/css/sobre.css` com estilos de placeholder, FAQ e componentes especificos
- Navegacao: aba "Sobre" inserida como primeiro item do menu em `base_templates/base.html`

### style — Metodologia: hero compacto, criterios expansiveis, pesos e textos atualizados (metodologia.html, metodologia.css v45)

- Hero substituido por versao compacta com badge "Metodologia" e titulo "Como avaliamos o Radar Brasil?"
- Secoes 1-3 (federalismo, scroll-stack, linha do tempo) removidas (movidas para Sobre)
- "instancia" substituido por "componente" em todos os textos da pagina
- Criterios de cada eixo agora sao botoes expansiveis (`aria-expanded`): clique abre definicao e parametros de nivel; somente um aberto por vez dentro de cada lista
- Criterio "Operacionalidade" do eixo Governanca: 5 parametros de nivel completos (fonte: Nota Metodologica)
- Demais criterios: indicador de parametros com link para a Nota Metodologica
- Texto introdutorio da secao Metodologia de Calculo atualizado
- Secao "Fator de Relevancia dos Componentes" adicionada (Peso 1, 2 e 3 com exemplos)
- Nota Metodologica: texto descritivo adicionado antes do card; texto "Para saber mais..." removido
- metodologia.css v45: estilos para criterio expansivel (chevron rotativo, painel detail), dica de interacao, caixa de pesos e `.meto-nota-desc`

### style — Navegacao: reordenacao das abas do menu global (base.html)

- Ordem anterior: Metodologia, Paineis, Componentes, Financiamento, Mapa, Nivel Pais
- Nova ordem: Sobre (novo), Metodologia, Paineis, Componentes, Financiamento, Mapa, Nivel Pais

### style — Nivel Pais: todos os paises cinza, Brasil azul (nota-pais.js, nota-pais.css v10)

- Mapa inicial: todos os paises recebem `fillColor: "#B0BCC8"` exceto Brasil (`#264584`, `fillOpacity: 0.92`)
- Filtro regional: paises fora do continente selecionado recebem tom mais claro; Brasil sempre azul independente do filtro

### style — Nivel Pais: novo texto introdutorio completo (nota-pais.html)

- Titulo alterado para "Nivel Pais - Radar Brasil"
- 2 paragrafos sobre a proposta CHAMP
- Subsecao "Brasil - linha de base 2025" com lista de tres niveis (Parcial, Eixo, Pais)
- Destaque (`.np-intro-destaque`) informando Nivel Pais 3 em 2025
- Paragrafo final sobre incorporacao progressiva de paises CHAMP

### style — Landing page: link "Sobre o Radar Brasil" atualizado (landing.html)

- Card "Sobre o Radar Brasil" agora aponta para `/sobre/` em vez de `/metodologia/`

## 2026-09-11

### feat — Financiamento Climatico: filtros em cascata (financiamento-climatico.js v5, financiamento_climatico.py, views.py, urls.py)

- Novo endpoint GET /indicadores/api/financiamento/filtros-disponiveis/ retorna opcoes validas para cada filtro dado os demais filtros ativos
- Nova funcao get_filtros_disponiveis() no service: para cada dimensao, aplica todos os outros filtros e retorna os valores distintos existentes
- MultiSelect ganha metodo updateAvailableOptions(newOpts): atualiza opcoes preservando selecoes ainda validas; retorna true se alguma selecao foi removida
- aplicarFiltros() agora chama atualizarOpcoesDisponiveis() (debounce 150ms) apos carregar graficos e tabela
- Se uma selecao for removida automaticamente por tornar-se incompativel, aplicarFiltros() e chamado novamente
- Exemplo: selecionar "BNDES - Framework..." restringe Setor a "Energia", Modalidade a "Nao reembolsavel" e Ente a "Estadual/Municipal" (sem Federal)

### fix — Financiamento Climatico: filtro Nivel de Governo corrigido com _parse_num (financiamento_climatico.py)

- Substituida abordagem ~Q(federal="") que retornava todos os 46 registros (todos tem campo nao-vazio)
- Nova funcao _filtrar_ente() aplica filtro em Python pos-queryset usando _parse_num() > 0 como criterio de valor real
- "R$ 0,00" corretamente identificado como sem repasse; "1", textos descritivos e valores monetarios como com repasse
- Filtro aplicado tanto em get_tabela() quanto em get_graficos() (grafico Repasses por Nivel de Governo)
- Removido import de Q (nao mais utilizado)
- Resultado: ente=Federal retorna 38 registros em vez de 46 incorretos

### fix — Financiamento Climatico: query string calculada uma vez e passada explicitamente para graficos e tabela (financiamento-climatico.js v4)

- aplicarFiltros() calcula _buildQS(_getFilters()) uma unica vez e passa como argumento para carregarGraficos(qs) e carregarTabela(qs)
- Elimina qualquer possibilidade de divergencia no estado dos filtros entre os dois fetch simultaneos
- Cache-buster atualizado para v4

### fix — Financiamento Climatico: checkboxes desmarcados no estado inicial; filtrar ao selecionar (financiamento-climatico.js v3)

- MultiSelect redesenhado: estado inicial com Set vazio = caixas desmarcadas + todos os dados exibidos
- Clicar em uma opcao marca apenas aquela caixa e filtra os dados por ela
- Selecionar todas as opcoes explicitamente volta ao estado sem filtro (Set limpo)
- Botao "Todos": marca todos explicitamente (todos os dados exibidos, caixas marcadas)
- Botao "Nenhum": desmarca tudo (todos os dados exibidos, caixas desmarcadas) = estado inicial

### fix — Financiamento Climatico: filtros aplicados na tabela e ente hardcoded (financiamento-climatico.js v2, financiamento_climatico.py)

- carregarTabela() agora envia _getFilters() para a API via query string, igual a carregarGraficos()
- Ao selecionar qualquer filtro, tabela e graficos filtram juntos
- Filtro "Nivel de Governo" (ms-ente) hardcoded com ["Federal", "Estadual", "Municipal"] independente do banco
- _aplicar_filtros() no backend corrigido: filtro de ente usa campos federal/estadual/municipal (nao o campo ente, que esta vazio no banco)
- Selecionar "Federal" filtra registros onde federal != ''; "Estadual" onde estadual != ''; "Municipal" onde municipal != ''
- Selecionar multiplos entes: OR logico (registro aparece se tiver qualquer dos entes selecionados)
- Cache-buster adicionado ao JS (?v=2) no template

### feat — Metodologia: card de miniatura da Nota Metodologica (metodologia.css v43)

- Adicionado card-link abaixo de "Para saber mais, acesse a nota metodologica."
- Card exibe iframe com a capa real do PDF (escalonado 13.4% via transform: scale)
- Chip "Nota Metodologica" / "Methodological Note", titulo "Mutirao Brasil", subtitulo "Radar Brasil 2025"
- CTA "Abrir documento" / "Open document" com icone de link externo
- Clique em qualquer ponto do card abre o PDF em nova aba
- PDF salvo em static/doc/ e comitado no repositorio
- iframe carregado via JS (data-pdf) para evitar problemas de encoding com o nome do arquivo
- Hover: translateY(-2px) + box-shadow + border mais escura
- EN: "Nota Metodologica" -> "Methodological Note", "Abrir documento" -> "Open document"

---

## 2026-09-09

### fix — Criterio "Sustentabilidade Financeira" restrito ao eixo Governanca (painel_multinivel.py, avaliacao_painel.py)

- "Financiamento" → "Sustentabilidade Financeira" agora ocorre SOMENTE quando eixo_front == "Governanca"
- Eixos Politicas e Planos e Programas exibem "Financiamento" (PT) / "Financing" (EN) sem renomear
- Correcao aplicada em dados_para_grafico (painel_multinivel.py) e get_tabela (avaliacao_painel.py)
- EN verificado: "Financing" mantido nos eixos Politicas/Planos e Programas; "Financial Sustainability" somente em Governance

---

### fix — Mapa Georreferenciado: sugestoes de municipio respeitam filtros ativos (js v4)

- _getSuggestions le UF, Regiao, Porte, Eixo, Modalidade, Estagio, Executor ativos no DOM
- Replica exatamente o criterio de filtrar(): selecionar AM→ so aparece municipios do AM
- Sem financiamento oculto nas sugestoes quando toggle "Exibir sem financiamento" esta desligado
- Evita conflito entre sugestao de municipio e filtros de estado/regiao ativos

---

### feat — Mapa Georreferenciado: autocomplete de municipio e fechamento automatico do filtro (css v12, js v3)

- Autocomplete em tempo real: a partir de 2 caracteres aparece dropdown com ate 8 sugestoes (nome + UF)
- Correspondencia com normalizacao de acentos (sao → São Paulo) e prioridade por "começa com" antes de "contém"
- Navegacao por teclado: setas cima/baixo selecionam item, Enter confirma, Escape fecha
- Selecionar sugestao preenche o campo, filtra os marcadores e fecha o painel de filtros no mobile automaticamente
- Pressionar Enter sem sugestao selecionada tambem fecha o painel no mobile
- Evento customizado mg:filter-selected desacopla JS do mapa do IIFE do template

---

### style — Mapa Georreferenciado: card overlay centralizado substitui bottom sheet no mobile (css v11)

- Em <=900px: clique no municipio abre card centralizado na tela (position fixed top 50% left 50%)
- Card com animacao de escala (0.90 → 1.0) e fade-in; spring effect via cubic-bezier(.34,1.30,.64,1)
- Largura: calc(100vw - 32px), max-width 380px, max-height 78vh com scroll interno
- Backdrop semitransparente rgba(10,20,60,.40) fecha ao clicar fora
- Conteudo: mesmo buildPopup() do desktop (header navy, rows, programas)
- flex-wrap: nowrap em mg-popup-prog-meta: badge de estagio e valor na mesma linha

---

### fix — Mapa Georreferenciado: badge de estagio e valor na mesma linha no bottom sheet mobile (css v10)

- `.mg-sheet-body .mg-popup-prog-meta { flex-wrap: nowrap }` evita que o status badge e o valor quebrem linha no sheet full-width
- Popup mobile agora identico ao popup desktop: badge + valor alinhados horizontalmente em uma unica linha

---

### style — Mapa Georreferenciado: redesign visual do bottom sheet mobile (css v11, js v4)

- Cabecalho branco: nome do municipio em Sora 1.125rem bold navy; badge pill para contagem de programas
- Linhas de dados: icone + rotulo cinza + valor right-aligned bold navy (padrao IFEM)
- Programas: fundo cinza claro, nome bold, barra de progresso e percentual
- Botao CTA navy full-width na base: links para Financiamento Climatico ou Painel Multinivel
- Bordas sutis rgba entre secoes, sem fundo navy no header

---

### feat — Mapa Georreferenciado: bottom sheet mobile substitui popup Leaflet (css v10, js v3)

- Em <=900px: clique no marker abre bottom sheet deslizante na parte inferior da tela (pattern Google Maps)
- Popup Leaflet desabilitado em mobile via display:none e sem bindPopup nos markers mobile
- Bottom sheet com backdrop semitransparente, handle de arrasto e botao fechar (x)
- Fechar via botao, backdrop ou clique no mapa
- max-height 62vh: mapa permanece visivel no topo; conteudo scrollavel se longo
- Desktop: comportamento original (popup Leaflet) preservado sem alteracoes

---

### fix — Mapa Georreferenciado: popup nao cortado em mobile (mapa-georreferenciado.css v9, js v2)

- CSS: `max-width: calc(100vw - 24px) !important` no `.leaflet-popup-content-wrapper` em <=900px
- CSS: `.mg-popup { min-width: 0; max-width: 100% }` e `word-break: break-word` nos valores
- JS: `minWidth` e `maxWidth` do `bindPopup` calculados com `Math.min(..., window.innerWidth - 24)` para nunca exceder o viewport

---

### feat — Mapa Georreferenciado: bottom sheet mobile com visual identico ao popup desktop (css v9, js v2)

- Em <=900px: clique no marker abre bottom sheet na base da tela -- mesmo HTML do popup desktop
- Sem reestilizacao do mg-popup: cabecalho navy, rows com icone/label/valor, programas com barra de progresso
- Popup Leaflet desabilitado em mobile via display:none + sem bindPopup nos markers mobile
- Backdrop semitransparente, handle, botao fechar, fecha ao clicar no mapa ou backdrop

---

### revert — Mapa Georreferenciado: reverte alteracoes de popup mobile (volta ao estado anterior)

- Reverte css v9/v10/v11 e js v2/v3/v4 -- bottom sheet e tentativas anteriores removidos
- Popup Leaflet original restaurado (minWidth 320, maxWidth 400, autoPan)
- CSS e HTML do mapa voltam ao estado do commit f0af82c

---

### style — Metodologia: linha divisoria entre secao de fotos e Historico (metodologia.css v42)

- `border-top: 1.5px solid rgba(38,69,132,.12)` adicionado ao `.meto-timeline-section`
- Cria separacao visual sutil entre o scroll-stack de fotos e o titulo "Historico do Federalismo Climatico"

---

### fix — Metodologia de Calculo: layout horizontal das formulas MathML corrigido (metodologia.css v41)

- `display="block"` substituido por `displaystyle="true"` nos tres elementos `<math>` -- mantem fracoes em tamanho display sem forcar quebra de linha
- Toda a formula encapsulada em `<mrow>` raiz para o browser tratar como expressao unica em linha
- CSS: removido `display: block` de `.meto-calc-formula math` que conflitava com o flex container
- Resultado: NP=..., NE_k=..., NP_BR=... renderizam como expressao horizontal com fracao vertical centrada

---

### style — Metodologia de Calculo: formulas renderizadas com KaTeX (metodologia.css v39)

- Carrega KaTeX 0.16.9 (cdnjs) para tipografia matematica profissional (sigma escalado, fracoes proporcionais, espacamento TeX)
- Formulas substituidas por `<span class="meto-katex" data-formula="...">` com LaTeX correto
- CSS: `justify-content: center` corrige centralizacao das formulas nos cards
- CSS: `.meto-calc-formula .katex` define cores por tema (navy claro / branco no card navy)

---

### style — Metodologia de Calculo: formulas corretas e legendas de variaveis (metodologia.css v38)

- Card Nivel Parcial: formula corrigida para [Σ(C-1)+(Cx·2)]/(ΣC+1); tabela mostra Cx com peso 2
- Card Nivel Eixo: formula corrigida para [Σ(NPa·Fr)]/ΣFr; contagem Governanca 31→32
- Card Nivel Pais: legenda adicionada (NE_k, NP_BR)
- CSS `.meto-calc-legend`: lista de definicao de variaveis no rodape de cada card
- metodologia.css v=37→v=38

---

### fix — Atualiza contagem Governanca para 32 instancias e ordena criterios por ORDEM_CRITERIOS

- `painel-multinivel.js`: `EIXO_COUNTS.Governanca.count` 31 → 32
- Template `painel-multinivel.html`: cache-buster JS v=7 → v=8
- `avaliacao_painel.py` `get_tabela`: ordena criterios por `ORDEM_CRITERIOS` predefinido em vez de por valor do nivel
  - Importa `ORDEM_CRITERIOS` e `_EN_CRITERIO` de `painel_multinivel`
  - Fallback para ordenacao por nivel quando eixo nao tem ordem predefinida

---

### style — Logo Radar Brasil +20%: 62px → 74px desktop, FNP mantido em 62px (base v18)

- Radar Brasil: 62px → 74px desktop, 50px → 60px (<=1280px), 44px → 53px (<=1024px), 36px → 43px mobile
- Logo FNP: sem alteracao (62/50/44/36px por breakpoint)
- Grid `align-items: center` centraliza ambos os logos no mesmo eixo visual mesmo com alturas diferentes
- Pill: padding-bottom ajustado para 30px — espaco simetrico (6px acima do Radar = 6px abaixo do pill)
- base.html v=18

---

### style — Alinha logos do header: Radar Brasil = FNP, espacamento simetrico (base v17)

- Logo Radar Brasil igualado ao FNP em todos os breakpoints: desktop 62px, <=1280px 50px, <=1024px 44px, mobile 36px
- Pill PT|EN: `position: absolute; top: 100%; margin-top: 4px` relativo ao container FNP logo
- Espacamento header-top: `padding: 6px 0 36px` — 6px acima dos logos = 6px abaixo do pill (simetria)
- CSS duplicado do `.rb-header-logo` mesclado em um unico bloco limpo
- `align-self: flex-start` removido de ambos os logos (desnecessario com alturas identicas)
- `base.html` v=17

---

### style — Logo header -30% e correcoes de altura do header (base v16, avaliacao-painel v15, nota-pais v10, mapa-georreferenciado v8)

- Radar Brasil logo: 124px → 87px (desktop), 96px → 67px (≤1280px), 80px → 56px (≤1024px), 68px → 48px (mobile ≤768px)
- Pill PT|EN: `bottom: -26px` → `-8px` para manter dentro do header menor; `-2px` em ≤1024px
- Header mobile agora ~68px — atualizado em todos os `calc(100svh - Npx)`:
  - `avaliacao-painel.css`: `inset: 88px` → `68px`; `max-height: calc(100svh - 88px - 20px)` → `68px`
  - `nota-pais.css`: `88px` → `68px`, `96px` → `76px`
  - `mapa-georreferenciado.css`: `88px` → `68px`, `96px` → `76px`
  - `base.css` (nav dropdown): `max-height: calc(100vh - 96px)` → `68px`

---

### chore — Atualiza logo-radar-positivo-monocromatico.svg

- Nova versao do logo positivo monocromatico substitui o arquivo anterior

---

### fix — Mobile: 3 correções adicionais (metodologia touch, painel-multinivel overflow, ficha tecnica inset)

**1. Metodologia — navegacao por toque nas fotos mobile**
- Adicionado handler `touchstart`/`touchend` no JS do scroll-stack
- Tap ou swipe esquerda avanca para a proxima foto (ciclo entre 4 fotos)
- Swipe direita volta para a foto anterior
- Fotos mostradas com `display: block/none` + `transform: none` sem animacao de desktop

**2. Painel Multinivel — overflow das celulas waffle corrigido (painel-multinivel v17)**
- Causa raiz: `min-width: auto` (default flex) nos containers forcava expansao para ~700px
- Fix: `min-width: 0` em `.pm-grid-container`, `.pm-grid-row`, `.pm-grid-cells`, `.pm-grid-ruler-cells`
- `overflow: hidden` adicionado ao `.pm-chart-area` no mobile para conter overflow residual

**3. Avaliacao Painel — modal ficha tecnica corrigida no mobile (avaliacao-painel v14)**
- Fix mais robusto: `inset: 88px 0 0` no overlay em vez de `padding-top: calc(88px + 8px)`
- Overlay inicia geometricamente abaixo do header (nao apenas empurra conteudo via padding)
- Elimina ambiguidade de z-index e alinhamento flex

---

### fix — Mobile: 4 correções de layout (metodologia v37, avaliacao-painel v13, painel-multinivel v16)

**1. Metodologia — fotos scroll-stack no mobile corrigidas**
- `overflow: visible` no `.meto-scroll-sticky` em mobile (removia overflow: hidden que deixava foto[3] visivel sobre o texto)
- Todas as fotos com `display: none` por padrão no mobile; apenas `[data-photo="0"]` com `display: block`
- `margin-left: 0` no `.meto-scroll-text` mobile (base CSS tem `-10vw` que causava overflow)
- `padding: 0` no `.meto-scroll-sticky` mobile

**2. Metodologia — quadrinhos dos eixos (critérios) no mobile**
- `<=600px`: `.meto-nivel-pills { width: 100%; gap: 5px }` — pills ocupam largura total da linha
- Cada pip: `flex: 1; height: 32px; border-radius: 8px` — quadrinhos se esticam para preencher espaço
- Font-size 0.75rem (era 0.625rem)

**3. Avaliação Painel — ficha técnica (modal) não coberta pelo header**
- `<=900px`: `.ap-modal-overlay { padding-top: calc(88px + 8px); align-items: flex-start }` — modal inicia abaixo do header
- `.ap-modal-box { max-height: calc(100svh - 88px - 20px) }` — limita altura ao espaço disponível

**4. Painel Multinível — critérios melhor formatados no mobile**
- Linha separadora entre critérios: `border-bottom: 1px solid rgba(38,69,132,.08)`
- Label do critério: `font-size: 0.75rem; font-weight: 700; color: #1a2f5a`
- Células com `padding-bottom: 4px` para espaçamento visual
- Legenda: `flex-wrap: wrap; gap: 8px 14px`

---

## 2026-09-08

### feat — Landing: chips "Painéis", "Mapas" e "Dados" tornados clicáveis

- `templates/municipios/landing.html`: `<span class="lp-info-chip">` substituídos por `<a>` com links para Painéis (`municipios:inicio`), Mapa Georreferenciado (`indicadores:mapa_georreferenciado`) e Financiamento Climático (`indicadores:financiamento_climatico`)
- `static/css/landing.css` v12: adicionados `text-decoration: none`, `cursor: pointer`, `transition` e `a.lp-info-chip:hover` com fundo mais escuro

---

## 2026-09-08 — pendente commit (74ª entrada)

### Fix — Metodologia v36: sem peek inicial, inclinacao ao subir, loop sem frame branco

- translateY aumentado de 110% para 160% na CSS e JS — garante fotos ocultas abaixo do sticky boundary
- Animacao de entrada: rotate(-6deg) quando p=0 ate rotate(0deg) quando p=1 (leve inclinacao esquerda ao subir)
- Loop bidirecional sem frame branco: displayProg = ((prog - initProg) % 1 + 1) % 1 + initProg
  wraps de volta para initProg (foto 0 assentada) ao inves de prog=0 (todas ocultas)
- sticky padding reduzido: 80px -> 32px para reduzir espaco vazio acima/abaixo da foto
- metodologia.css v36

---

## 2026-09-08 — pendente commit (73ª entrada)

### Fix — Metodologia v35 + Painel v15: floating photo, loop scroll, numeros de escala

- Metodologia: overflow:hidden movido de .meto-scroll-photos para .meto-scroll-sticky — libera box-shadow e bordas arredondadas da foto visivel; fotos fora de tela ainda sao clipadas pelo pai
- Metodologia: scroll loop bidirecional — photoProgress nao tem clamp; displayProg = ((prog%1)+1)%1 faz wrap em qualquer direcao
- Painel: .pm-grid-tick height 10px→24px, padding-top 2px→8px — overflow-x:auto no container clipava implicitamente os numeros no eixo Y; fix garante visibilidade total
- Painel: .pm-grid-tick--label font-size 0.5625rem→0.625rem para melhor leitura
- metodologia.css v35 / painel-multinivel.css v15

---

## 2026-09-08 — pendente commit (72ª entrada)

### Style — Metodologia: primeira foto visivel na entrada + tag destacado + texto proximo (v34)

- JS: photoProgress inicializa em 1/n (primeira foto ja aparece sem precisar rolar)
- .meto-scroll-tag redesenhado como pill escuro (background:#101d4f, cor branca, border-radius:999px)
- .meto-scroll-text: padding-left removido, margin-left:-10vw aproxima texto da foto sem alterar dimensoes da imagem
- gap entre elementos do texto aumentado para 18px
- CSS v34

---

## 2026-09-08 — pendente commit (71ª entrada)

### Fix — Metodologia: overflow das fotos corrigido + ordem e 4ª foto (v33)

- `.meto-scroll-photos` alterado de `overflow: visible` para `overflow: hidden` — impedia fotos em translateY(110%) de vazar sobre secoes abaixo
- Fotos reordenadas: 1-clima, 2-sociedade, 3-natureza, 4-cidade
- Adicionada `cidade-metodologia.jpg` como 4ª foto (data-photo="3", z-index: 4)
- CSS v33

---

## 2026-09-08 — pendente commit (70ª entrada)

### Style — Metodologia: layout scroll-stack redesenhado (Medellin ref) + wheel-only animation (v32)

- Secao scroll-stack sem faixa navy: background transparente, secao sem altura fixa
- `.meto-scroll-sticky` convertido de `position: sticky` para `position: relative` com padding
- Cores do texto alteradas de branco para navy (#264584 e rgba(38,69,132,...))
- Fotos como card flutuante sobre fundo da pagina: `top: 6vh; bottom: 6vh; left: 14vw; right: 14vw; border-radius: 20px; box-shadow`
- `.meto-scroll-photos` com `height: 56vh` e `cursor: ns-resize`
- JS: animacao agora acionada somente via wheel sobre o container de fotos (e.preventDefault)
  - Substituido `window.addEventListener('scroll', ...)` por `scrollPhotosEl.addEventListener('wheel', ..., { passive: false })`
  - `photoProgress` (0 a 1) acumulado por `e.deltaY / 800`; sem rAF tick externo necessario
- CSS v32 / metodologia.css

---

## 2026-09-08 — pendente commit (69ª entrada)

### Style — Metodologia: fotos fullbleed no container, fundo navy restaurado (v28)

- Fundo navy #101d4f restaurado na secao scroll-stack
- Cores do texto revertidas para branco (tag verde #22c55e, quote rgba(255,255,255,.92))
- Fotos: top/left/right/bottom: 0 — preenche o container sem margens, border-radius: 0

---

## 2026-09-08 — pendente commit (68ª entrada)

### Style — Metodologia: fotos à esquerda, texto à direita, tamanho original (v27)

- Ordem invertida: fotos na coluna esquerda (58%), texto na direita (42%)
- Tamanho das fotos revertido: top/bottom/left 48px (era 80px)
- Padding do texto ajustado para lado direito: 48px 60px 48px 32px

---

## 2026-09-08 — pendente commit (67ª entrada)

### Style — Metodologia: numeros do escopo atualizados + scroll-stack ajustes (v26)

- Stats: 31→32 instancias de governanca; 17→18 politicas (label: "ou planos"); 17→30 linhas de financiamento
- Paragrafo descritivo atualizado com os novos numeros
- Scroll-stack: background `#101d4f` substituido por `transparent` (usa cor da pagina)
- Texto da secao: cores ajustadas de branco para navy (`rgba(38,69,132,...)`)
- Fotos menores: `top: 80px; bottom: 80px` (era 48px) + `box-shadow` adicionado
- Grid: 46/54 (era 42/58)

---

## 2026-09-08 — pendente commit (66ª entrada)

### Style — Metodologia: 3 melhorias visuais (metodologia.css v25)

**1. Bolinha SVG flutuando no diagrama de pirâmide (fix)**
- Causa: `<circle>` com `begin="0.87s"` e `begin="1.73s"` sem `cx`/`cy` renderizavam em (0,0) antes da animação começar.
- Fix: adicionado `opacity="0"` inicial + `<animate attributeName="opacity" dur="0.01s" begin="Xs" fill="freeze" to="0.80"/>` para tornar os círculos invisíveis até o `begin` de cada animação.

**2. Seção de fotos: substituída por scroll-stack (nova interação)**
- Carrossel de navegação lateral removido.
- Novo layout: `height: 300vh` com `position: sticky; height: 100vh`. Fotos começam em `translateY(110%)` e sobem progressivamente ao rolar. Cada foto descansada mostra `PEEK=26px` da borda das fotos atrás.
- Grid: texto à esquerda (42%) + fotos à direita (58%). Texto: tag verde, quote com barra lateral verde, fonte Sora itálico 1.375rem.
- Mobile (<=900px): collapsa para layout estático, apenas a primeira foto visível.
- JS: rAF-throttled scroll handler, `section.getBoundingClientRect().top` como referência.

**3. Timeline mobile: redesenho estilo foto 3**
- Breakpoint `<=600px`: ano como texto grande (Sora 1.25rem bold) em coluna de 66px à esquerda, sem borda/círculo.
- Linha vertical tracejada via `meto-timeline-track::after` a `left: 65px`.
- Conector horizontal: dot navy (10px) + linha tracejada via `meto-tl-connector::before/::after`.
- Ano com `background: #fff; z-index: 1` para cobrir a linha tracejada atrás do texto.

---

## 2026-09-08 — `main` (65ª entrada)

### Fix — remove faixa extra acima do header; usa box-shadow (base.css v15)

- Problema: `body.rb-body::before { position: fixed; height: 20px }` cobria o gap mas tornava o header visualmente maior (a faixa de 20px aparecia acima do conteúdo do header).
- Fix: removido o `::before` e substituído por `box-shadow: 0 -20px 0 20px var(--color-header-bg)` no `.rb-header-wrapper`. Box-shadow é parte da camada de composição do próprio elemento (z-index: 1001) — cobre o gap de renderização acima do sticky sem adicionar altura ao layout.

---

## 2026-09-08 — `main` (64ª entrada)

### Fix — faixa branca acima do header em todas as páginas exceto landing (base.css v14)

- Causa raiz: commit `937a219` removeu `.rb-header-wrapper::before` que cobria o gap de ~10px
  acima do sticky header. Gap expõe o fundo-bg.png (azul claro) que parece branco contra o header navy.
  Landing não é afetada porque `body.lp-body { background: #ffffff }` cobre o gap com branco invisível.
- Fix: `body.rb-body::before { position: fixed; top: 0; height: 20px; background: var(--color-header-bg); z-index: 1000; pointer-events: none }`.
  Elemento fixed cobre o gap com navy, independente de compositing do sticky header. Não afeta landing.

---

## 2026-09-04 — `main` (63ª entrada)

### Fix — espaço branco acima do header: background-color navy no html (base.css v13)

- Adicionado `var(--color-header-bg)` como background-color fallback no elemento `html`:
  `background: var(--color-header-bg) url('fundo-bg.png') center top / cover no-repeat fixed`
- Causa: Chrome promove sticky+z-index:1001 para compositing layer e pode exibir a superfície branca do browser em lacunas de 1-10px acima do header
- Fix: com background-color navy no html, qualquer lacuna exibe navy (invisível contra o header) em vez de branco

---

## 2026-09-04 — `main` (62ª entrada)

### Fix — 3 correções: espaço acima do header, fundo timeline, traduções EN seção de cálculo (base.css v12, metodologia.css v24)

1. **Espaço branco acima do header:** Removido bloco `.rb-header-wrapper::before { top: -10px; height: 10px }` de `base.css` — pseudo-elemento estendia 10px acima do header sticky causando faixa visível.
2. **Timeline Metodologia — fundo branco:** Revertido background da `.meto-timeline-section` de `linear-gradient(navy)` para `#fff`, removido override de `color` do heading, revertidos conector/scrollbar para azul navy translúcido. Bolha circular navy (56×56px) mantida conforme solicitado.
3. **Metodologia EN — seção de cálculo:** Adicionadas 18 strings EN em `django.po` para toda a seção "Metodologia de Cálculo" (Nível Parcial, Nível Eixo, Nível País, fórmulas, tabelas). `.mo` recompilado (353 traduções).
- CSS: `base.css` v11->v12 | `metodologia.css` v23->v24
- i18n: 18 novas strings EN + `.mo` recompilado

---

## 2026-09-04 — `main` (61ª entrada)

### Fix/Style — 6 correções: encoding KPI, bolinha SVG perdida, Level 5 EN badge, waffle células cortadas, carousel texto, timeline navy (metodologia.css v23, avaliacao-painel.css v12, painel-multinivel.css v14)

1. **Nota País — encoding KPI labels:** Corrigido mojibake (C1 control chars) em "PAÍSES SIGNATÁRIOS" e "COMPROMISSOS CLIMÁTICOS" via substituição Python byte-level.
2. **Federalismo — bolinha perdida (SVG):** Removido `begin="1.3s"/"2.17s"/"0.43s"` dos círculos reversos — trocado por `begin="0s"` para evitar que ficassem em (0,0) SVG durante o delay.
3. **Nível 5 badge EN invisível:** Adicionado seletor `[data-nivel="Level 5"]` em `avaliacao-painel.css`; removido tamanho/padding/font-weight de `.ap-nivel-badge--max` (mantém apenas box-shadow glow).
4. **Waffle células cortadas:** Célula reduzida de 22px → 20px e gap de 4px → 3px; 31 células cabem em 752px disponíveis sem scroll.
5. **Carousel Metodologia — novo texto:** Quote atualizado para versão oficial com atribuição "Resolução N°3, de Julho de 2024 do Conselho da Federação"; nova classe `.meto-carousel-source` em subtom branco/translúcido.
6. **Timeline Metodologia — navy:** Bolha do ano: amarela → círculo navy `#264584` com borda branca e glow (border-radius: 50%, 56×56px); seção com background gradient navy `#101d4f → #264584`; linha horizontal, conector e scrollbar atualizados para branco/translúcido; heading branco.
- CSS: `metodologia.css` v22->v23 | `avaliacao-painel.css` v11->v12 | `painel-multinivel.css` v13->v14
- i18n: 3 novas strings EN no `django.po` + `.mo` recompilado (334 traduções)

---

## 2026-09-04 — `main` (60ª entrada)

### Fix/Style — 11 correções: z-index, encoding, badges, waffle, animação, carousel, timeline, cálculo (base.css v11, metodologia.css v22, painel-multinivel.css v13, avaliacao-painel.css v11)

1. **Nota País — mapa sobre header (z-index):** `.rb-header-wrapper` z-index 200 -> 1001, acima do Leaflet (topo 400-1000).
2. **Nota País — encoding mojibake:** Corrigidos todos os textos com acentuação quebrada (dupla codificação UTF-8/Latin-1): "Países", "terminômetro", "compromissos climáticos", "Américas", "África", "Ásia", "PAÍSES SIGNATÁRIOS", "COMPROMISSOS CLIMÁTICOS".
3. **Nível 5 badge invisível (Componentes):** cor do texto corrigida de `#1a4a35` para `#ffffff` — JS injeta background sólido via inline style, mas não sobrescreve color CSS.
4. **Nível 5 cor errada (waffle chart):** cor corrigida de azul `#7aaed4` para verde escuro `#1a4a35` no `painel_multinivel.py`.
5. **Waffle chart células cortadas:** `overflow: hidden` -> `overflow-x: auto` com scrollbar 2px; sincronização de scroll entre todas as linhas via JS.
6. **Waffle chart marcações a cada 5:** Régua de tick marks adicionada via JS abaixo do grid — números 5, 10, 15... alinhados com cada 5ª célula; scroll sincronizado com as linhas de dados.
7. **Ordem dos critérios (Componentes + Painéis):** Operacionalidade movida para primeira posição em Governança no `ORDEM_CRITERIOS` do backend.
8. **Federalismo — animação bidirecional:** Adicionados 3 círculos SVG com `keyPoints="1;0"` para percorrer os paths no sentido inverso (Estados→União, Municípios→União, Municípios→Estados).
9. **Nav notebooks — quebra de linha:** Adicionados breakpoints intermediários 769-1280px e 769-1024px com fontes e logos reduzidos proporcionalmente.
10. **Carousel Metodologia — texto:** Adicionado título "Federalismo Climático" acima do quote; texto do quote agora em itálico entre aspas.
11. **Timeline Metodologia — redesign:** Cards alinhados pelo topo; conectores flexíveis entre card e dot; bolha do ano redesenhada como pill amarela (`#f5c400`) na linha horizontal que agora fica na BASE da timeline.
12. **Metodologia — seção de cálculo:** Nova seção "Metodologia de Cálculo" ao final da página com 3 cards: Nível Parcial (fórmula + tabela critérios), Nível Eixo (fórmula + tabela eixos), Nível País (fórmula + tabela eixos), design em Navy+amarelo seguindo identidade Radar Brasil.
- CSS: `base.css` v10->v11 | `avaliacao-painel.css` v10->v11 | `painel-multinivel.css` v12->v13 | `metodologia.css` v21->v22
- JS: `painel-multinivel.js` v6->v7

---

## 2026-09-04 — `main` (59ª entrada)

### Style — Seletor de idioma mobile: globo no dropdown (base.css v10)

Seguindo o padrao do site C40 Cities: a pill PT/EN foi removida do header mobile e substituida por uma secao com icone de globo no fundo do menu hamburger.

- **Header mobile:** pill PT|EN oculta (`display: none`) — FNP logo sem concorrencia, altura voltou a 36px
- **Dropdown hamburger (mobile only):** nova secao `.rb-nav-lang-section` com icone SVG de globo + botoes PT e EN separados por borda translucida; secao oculta no desktop com `.rb-nav-lang-section { display: none }`
- **Desktop:** sem alteracao — pill no header continua funcionando normalmente
- CSS `base.css` v9 -> v10 | template `base.html` atualizado

---

## 2026-09-04 — `main` (58ª entrada)

### Fix — 5 bugs mobile (avaliacao-painel v10, linha-do-tempo v1, base.css v9)

1. **Modal "Ver Niveis" cortando tabela (avaliacao-painel):** modal alterado de bottom-sheet para centralizado em mobile (align-items: center + padding: 12px), evitando cobrir as linhas da tabela.
2. **Nivel 5 badge saindo da celula e cor incorreta:** cor do badge corrigida de azul (rgba 122,174,212) para verde escuro (rgba 26,74,53, cor #1a4a35); box-shadow reduzido a 1.5px; ap-nivel-cell com overflow:hidden para conter o badge.
3. **Linha do Tempo — barra de progresso cortando quadro:** adicionado @media <=480px com min-height:0, padding reduzido na construction-zone e padding-bottom:24px no lt-main para evitar clip pelo border-radius do wrapper.
4. **Pill PT|EN muito grande no mobile:** mudado de coluna empilhada para linha horizontal (flex-direction:row) ao lado do logo FNP; logo FNP reduzido de 34px para 30px; padding do botao reduzido a 3px 7px / font-size 0.625rem; removida sobreposicao do touch-target que reescrevia padding para 8px 14px.
5. **Menu sanduiche muito gordo:** padding dos links reduzido de 16px 24px para 11px 18px; font-size de 1rem para 0.9375rem — menu mais esbelto seguindo referencia IFEM.

---

## 2026-09-04 — `main` (57ª entrada)

### i18n — Auditoria completa EN: 86 novas traducoes na landing page (django.po 245→331 entradas)

Auditoria identificou que a landing page foi redesenhada sem adicionar as novas strings ao `locale/en/LC_MESSAGES/django.po`. Afetava desktop e mobile igualmente.

Strings adicionadas (todas ausentes ou com msgid diferente do template):
- Hero: "Informacao que transforma territorios", "Impulsionando Acao Climatica e Federativa", descricao da plataforma
- CTAs: "Explorar Paineis", "Conhecer o Projeto"
- Info card: "Conhecimento em Acao", "Explore nossos paineis e ferramentas...", chips "Mapas" e "Dados"
- Sidebar: "Sobre o Radar Brasil", "Conheca nossa missao..."
- Cabecalho dos paineis: "Nossos Paineis", "Explore conhecimento que gera solucoes", "Paineis tematicos para entender desafios..."
- Link "Ver todos os paineis"
- Labels dos 4 cards: "Panorama", "Analises", "Territorio", "Colaboracao"
- Botoes: "Acessar Painel", "Acessar painel Metodologia", "Explorar Mapa", "Ver Iniciativas"

Compilado com polib: 331 entradas no django.mo.

---

## 2026-09-03 — `next` (56ª entrada)

### Style — Rodape oculto no mobile (base.css v8)

`.rb-footer-landing { display: none }` adicionado ao breakpoint `<=768px`.
Remove o rodape de todas as paginas no mobile, liberando espaco para que os mapas (Nota Pais, Mapa Georreferenciado) e demais paginas ocupem a viewport inteira sem scroll indesejado.

---

## 2026-09-03 — `next` (55ª entrada)

### Fix — Mapas mobile verdadeiramente full-screen (nota-pais.css v9, mapa-georreferenciado.css v7)

Problema: mesmo com `height: calc(100svh - 88px)` no map-container, np-intro + padding + gap do np-page consumiam espaco acima do mapa impedindo visao full-screen.

Solucao: mover o `height` para o container pai (np-card / mg-layout) e aplicar no 900px breakpoint:
- `np-intro { display: none }` e `np-page { padding: 0; gap: 0 }` em 900px (antes so em 480px)
- `np-card { height: calc(100svh - 88px); flex-shrink: 0; border-radius: 0 }` — card ocupa exatamente o viewport menos o header
- `np-map-container { height: 100% }` — preenche o card
- Identico para mg-layout e mg-map-area no Mapa Georreferenciado
- KPI strip fica abaixo, acessivel via scroll vertical

---

## 2026-09-03 — `next` (54ª entrada)

### Style — Mobile UX: pill PT/EN, timeline vertical, mapas full-screen

**base.css v7:**
- PT/EN pill nao mais `position: absolute` sobreposto ao logo FNP no mobile
- `.rb-header-logo` passa a `flex-direction: column; align-items: flex-end; gap: 4px` em 768px
- `.rb-lang-form { position: static }` — pill empilha abaixo do logo FNP no fluxo normal

**metodologia.css v21:**
- Timeline em 600px convertida de scroll horizontal para layout vertical empilhado
- Cada evento: bolha do ano (60px) + card em linha horizontal `flex-direction: row`
- Linha horizontal (`::before`) ocultada; connector oculto; `overflow-x: visible`

**nota-pais.css v8 + mapa-georreferenciado.css v6:**
- Mapas passam de `65vh` para `calc(100svh - 88px)` em 900px (Google Maps pattern)
- Header mobile tem ~88px; mapa ocupa o restante da viewport
- KPI strip fica abaixo, acessivel via scroll vertical

---

## 2026-09-03 — `next` (53ª entrada)

### Fix — Nav mobile redesenhado: dropdown full-width + z-index correto (base.css v6)

**Problemas corrigidos:**
- Menu hamburger abria dentro da coluna 1fr (estreita), sobrepoendo logos laterais
- Nav dropdown nao cobria sidebars de filtros (z-index header 200 < sidebar 2100)
- Timeline da Metodologia cortava lado esquerdo em mobile (bug `justify-content: center` + `overflow-x: auto`)

**Solucoes:**
- `.rb-nav-links` em mobile: `position: absolute; top: 100%; left: 0; right: 0` relativo ao `.rb-header-wrapper` — dropdown full-width imediatamente abaixo do header
- JS (`base.html`): ao abrir o nav, `hdr.style.zIndex = '2300'` (acima dos sidebars em z-index 2100); reset ao fechar
- JS: fecha ao clicar fora do header (`document.click` com guard `!hdr.contains(e.target)`)
- `metodologia.css v20`: `justify-content: flex-start` na timeline em mobile — remove corte do lado esquerdo

---

## 2026-09-03 — `next` (52ª entrada)

### Fix — Menu hamburger invisivel no mobile (base.css v5)

**Bug critico:** `.rb-nav-hamburger span` usava `background: var(--hdr-700)` que e `#101d4f` — mesmo tom do fundo escuro do header. Barras eram invisiveis no mobile.

- Corrigido para `background: rgba(255,255,255,0.85)` (branco sobre fundo navy)
- Usuarios mobile agora conseguem ver e acionar o menu de navegacao

---

## 2026-09-03 — `next` (51ª entrada)

### Fix — Menu hamburger invisivel no mobile (base.css v5)

**Bug critico:** `.rb-nav-hamburger span` usava `background: var(--hdr-700)` que e `#101d4f` — mesmo tom do fundo escuro do header. Barras eram invisiveis no mobile.

- Corrigido para `background: rgba(255,255,255,0.85)` (branco sobre fundo navy)
- Usuarios mobile agora conseguem ver e acionar o menu de navegacao

---

## 2026-09-03 — `next` (50ª entrada)

### Style — Auditoria mobile completa: todas as paginas (9 arquivos CSS)

**Problemas corrigidos em todas as paginas para usuarios mobile:**

**base.css v5:**
- Touch targets: `.rb-social-icon` 44px, hamburger `padding: 13px 10px`, lang btn `padding: 8px 14px`

**inicio.css v12:**
- `.ini-card-eyebrow` 9px e `.ini-card-link` 11px elevados para `0.75rem` em `@media (max-width: 600px)`

**landing.css v11:**
- 9 textos abaixo de 12px corrigidos em `@media (max-width: 580px)` (eyebrow, metric-label, info-eyebrow, panel-num, etc.)
- CTAs primario e secundario: `min-height: 44px`, padding aumentado
- `.lp-panel-arrow` 34px elevado para 44px
- `.lp-quick-item` padding elevado para `11px 8px`

**avaliacao-painel.css v9:**
- `.ap-ver-niveis-btn` padding `2px 6px` elevado para `10px 8px; min-height: 40px`
- `.ap-niveis-atual-tag` `0.5rem (8px)` elevado para `0.6875rem (11px)`
- `.ap-tabs button` em 900px: `padding: 12px; min-height: 44px`

**painel-multinivel.css v12:**
- `.pm-grid-row-label` em mobile: reset de `border-right`, `margin-right`, `text-align` (sem sentido em layout de coluna)
- `.pm-grid-cells` em mobile: `overflow-x: auto` para scroll horizontal em vez de clipe silencioso
- `.pm-tabs button` em 900px: `padding: 12px; min-height: 44px`

**mapa-georreferenciado.css v5:**
- `.mg-select-wrap select` e `.mg-mun-input`: padding 7px elevado para 11px, `min-height: 44px`
- `.mg-toggle-row`: padding `6px 2px 2px` elevado para `10px 2px`, `min-height: 44px`
- `.mg-btn`: padding `8px 12px` elevado para `12px 14px`, `min-height: 44px`
- `.mg-sidebar-close`: padding 4px elevado para 10px, `min-width/min-height: 44px`
- `.mg-popup` em 480px: `min-width: 0; max-width: calc(100vw - 32px)` para evitar overflow em telas 320px

**financiamento-climatico.css v5:**
- `.fc-table-wrap`: `overflow: hidden` trocado por `overflow-x: auto` para habilitar scroll na faixa 769-1100px
- `.fc-page-btn` mobile: `28px` elevado para `40px`
- `.fc-table tbody td::before`: `0.6rem (9.6px)` elevado para `0.6875rem (11px)`

**nota-pais.css v7:**
- `.np-select-wrap select`: `height: 32px` elevado para `44px`
- `.np-search-btn`: `32x32px` elevado para `44x44px`
- `.np-btn`: `height: 36px` elevado para `44px`
- `.np-sidebar-close`: padding 4px elevado para 10px, `min-width/min-height: 44px`
- `.np-kpi-label` em 900px: `0.5625rem` elevado para `0.6875rem`; em 480px: `0.53125rem` elevado para `0.625rem`

---

## 2026-09-03 — `next` (49ª entrada)

### Style — Redesenho do diagrama de federalismo (CSS v19)

**Diagrama União/Estados/Municipios completamente redesenhado:**
- Nodes substituidos por cards glassmorphism (`rgba(255,255,255,.96)` + `backdrop-filter: blur`)
- Cada node tem icone SVG semantico (landmark / mapa / building2), label e pill de contagem (1 / 26+DF / 5.570+)
- SVG expandido de 340x260 para 400x310; halos suaves via `<ellipse>` nos vertices
- Linhas: `stroke-opacity: 0.42`, `stroke-width: 2`, bidirecionais com marcadores de seta via `<marker>`
- Pontos animados fluindo ao longo de cada aresta com `<animateMotion>` + `<mpath>` e filtro de glow
- Hover nos nodes: `translateY(-3px)` + box-shadow mais profundo
- Container aumentado de 340x260 para 400x310

---

## 2026-09-03 — `next` (48ª entrada)

### Style — Linha da timeline vai de ponta a ponta (CSS v18)

- `.meto-timeline-line` ocultado (era absoluto dentro do track, limitado a largura dos 4 eventos)
- `.meto-timeline-scroll-outer::before` desenha a linha com `left:0; right:0` no container de largura total
- Linha agora cobre de ponta a ponta da secao independente do numero de eventos

---

## 2026-09-03 — `next` (47ª entrada)

### Style — Timeline da Metodologia centralizada na pagina (CSS v17)

- `.meto-timeline-scroll-outer`: adicionado `display: flex; justify-content: center`
- Quando os eventos cabem na largura da tela, a timeline fica centralizada horizontalmente
- Quando ultrapassa a largura, o scroll horizontal continua funcionando normalmente

---

## 2026-09-03 — `next` (46ª entrada)

### Feat — Drag com mouse no carrossel da Metodologia

- Adicionados eventos `mousedown`/`mousemove`/`mouseup` no `meto-carousel-wrap`
- Arrasto horizontal com mouse de mais de 50px avanca ou retrocede o slide
- `cursor: grabbing` durante o arrasto (restaura `grab` ao soltar)
- `mouseleave` cancela o arrasto se o cursor sair da area
- `dragstart` bloqueado nas imagens para evitar arrasto nativo do browser
- Comportamento consistente com touch swipe (threshold 40px) e scroll de roda ja existentes

---

## 2026-09-03 — `next` (45ª entrada)

### Style — Nivel 5 verde mais escuro (#1a4a35)

Cor do Nivel 5 aprofundada de `#27ae60` para `#1a4a35` (verde floresta escuro) em todos os componentes:
- `painel-multinivel.js` v6: NIVEL_COLORS fill `#27ae60` → `#1a4a35`; borda `#1e8449` → `#0f2d20`
- `avaliacao-painel.js` v5: NIVEL_COLORS_MODAL ultimo item `#27ae60` → `#1a4a35`
- `avaliacao-painel.css` v8: glow do badge max `rgba(39,174,96,...)` → `rgba(26,74,53,...)`
- `metodologia.css` v16: pip-5 e scale-pip-5 `#27ae60` → `#1a4a35`; gradiente da Escala atualizado
- `metodologia.html`: badge inline da nota `#27ae60` → `#1a4a35`
- `avaliacao_painel.py`: CORES_NIVEL Nivel 5 `#27ae60` → `#1a4a35`

---

## 2026-09-03 — `next` (44ª entrada)

### Style — Icones dos cards de definicao na Metodologia

**Metodologia (CSS v15):**
- Container dos icones ampliado de 44px para 52px; SVG de 22px para 26px
- Cada icone recebe variante de cor sutil: `--eixo` (navy), `--criterio` (navy-roxo), `--parametro` (navy-profundo), `--componente` (navy-azul)
- Hover anima background e border do icone junto com o card
- Icones redesenhados com SVGs semanticos:
  - Eixo: camadas sobrepostas (layers) — 4 eixos tematicos empilhados
  - Criterio: sliders horizontais com handles — dimensoes ajustaveis de analise
  - Parametro: barras ascendentes de 5 colunas — os 5 niveis de maturidade
  - Componente: grade 2x2 de blocos — unidades individuais avaliadas
- SVGs usam fill + opacity para profundidade duotone sem sair da paleta navy

---

## 2026-09-03 — `next` (43ª entrada)

### Style — Refinamento visual como webdesigner senior (3 paginas)

**Metodologia (CSS v14):**
- Escala de Avaliacao: barra de gradiente via `::after` em `.meto-scale-row` com degrade vermelho→laranja→amarelo→verde
- Pips ampliados para `height: 40px`, `border-radius: 10px`, `font-size: 0.875rem`
- Legenda da Escala: `font-size: 0.5625rem`, uppercase, `letter-spacing: .06em`
- Itens de nota (`meto-scale-note-item`): `align-items: flex-start`, `font-size: 0.6875rem`, separador dashed entre itens
- Badge da nota: `20px x 20px`, `margin-top: 1px`
- Stat val: `1.625rem` (era menor); stat desc: `0.6875rem`, `color: #4a5a7a`, `font-weight: 500`

**Painel Multinivel (CSS v11):**
- `.pm-grid-row`: `align-items: center; gap: 0` — label e celulas verticalmente centrados
- `.pm-grid-row-label`: `text-align: right; padding-right: 14px; border-right: 2px solid rgba(38,69,132,.10); margin-right: 14px` — separador visual entre rotulo e waffle

**Avaliacao Painel (CSS v7):**
- Modal "Ver Niveis": espacamento reduzido (`gap: 8px`), linha "atual" com acento lateral esquerdo (`inset 3px 0 0 rgba(38,69,132,.40)`)
- `.ap-niveis-criterio-label`: `font-size: 1rem; margin-bottom: 16px`
- `.ap-niveis-desc`: `color: #4a5a7a`; linha atual em `font-weight: 600`
- `.ap-niveis-atual-tag`: `font-size: 0.5rem; font-weight: 800`
- Badge max corrigido para glow verde (`rgba(39,174,96,...)`)

---

## 2026-09-03 — `next` (42ª entrada)

### Fix/Style — Alinhamento waffle, verde Nivel 5, Escala de Avaliacao

**Painel Multinivel (CSS v10, JS v5):**
- `.pm-grid-row-label` fixado em `width: 200px` (era min/max variavel) — celulas do waffle agora comecam na mesma posicao horizontal em todas as linhas
- Nivel 5: `#7aaed4` substituido por `#27ae60` (verde escuro); borda `#5a8eb4` → `#1e8449`

**Avaliacao Painel (JS v4, CSS v6):**
- NIVEL_COLORS_MODAL: `#7aaed4` → `#27ae60` para Nivel 5
- `.ap-nivel-badge--max` glow: `rgba(122,174,212,...)` → `rgba(39,174,96,...)`
- `avaliacao_painel.py` CORES_NIVEL: `#A5C8ED` → `#27ae60`

**Metodologia (CSS v13):**
- `.meto-pip.pip-5`: `#7aaed4` → `#27ae60`
- Adicionadas regras `.meto-scale-pip.pip-1` a `.pip-5` (eram invisíveis — CSS só definia `.meto-pip.pip-N`)
- Inline badge Escala de Avaliacao: `#7aaed4` → `#27ae60`

---

## 2026-09-03 — `next` (41ª entrada)

### Fix — Quadradinhos waffle na segunda linha (nowrap correto)

- `.pm-grid-cells` alterado de `flex-wrap: wrap` para `flex-wrap: nowrap`
- `overflow: hidden` ja presente — agora corta celulas que nao cabem horizontalmente
- Versao CSS: v9

---

## 2026-09-03 — `next` (40ª entrada)

### Fix — Modal "Ver niveis" sem dados + quadradinhos pulando de linha

**Avaliacao Painel (`avaliacao-painel.js v3`):**
- Corrigido lookup case-insensitive no NIVEIS_CRITERIOS: banco armazena criterios em minusculas (ex: "Espaco de dialogo federativo") mas as chaves do objeto usam title case. Agora compara tudo em lowercase via `find()`.

**Painel Multinivel (`painel-multinivel.css v8`):**
- `.pm-grid-cells` recebeu `overflow: hidden` para cortar celulas que ultrapassam a largura do container, eliminando o "quadradinho" que pulava para a segunda linha.

---

## 2026-09-03 — `next` (39ª entrada)

### i18n — Traducoes EN da Metodologia reestruturada + modal Niveis

- Adicionadas 63 entradas ausentes ao `locale/en/LC_MESSAGES/django.po` (total: 308 strings)
- Cobertura completa das secoes novas da Metodologia: "Por que avaliar", piramide federativa, carrossel, timeline, definicoes (Eixo/Criterio/Parametro/Componente), criterios por eixo, "O que avaliamos?"
- Criterios de avaliacao traduzidos: Operacionalidade, Espaco de Dialogo Federativo, Diversidade e Representatividade, Comunicacao e Transparencia, Sustentabilidade Financeira, Cooperacao Federativa, Capilaridade e Alcance Territorial, Fortalecimento da Capacidade Local, Monitoramento e Avaliacao, Desenho Participativo, Capacidade de Execucao Descentralizada, Monitoramento e Prestacao de Contas
- String "Niveis de Avaliacao" (modal Avaliacao Painel) adicionada
- `.mo` compilado com polib (308 entradas traduzidas)

---

## 2026-09-03 — `next` (38ª entrada)

### Feat/Style — Melhorias na Metodologia + Avaliação Painel

**Metodologia (`metodologia.html` + `metodologia.css v12`):**
- "Federalismo Climático" corrigido para maiúsculas em todos os títulos e no conceito box
- Seção "Por que avaliar" volta para background `#f5f8ff`; "Como avaliamos" e "O que avaliamos" agora brancos (`#ffffff`)
- Somente o carrossel de fotos mantém background navy `#101d4f`

**Avaliação Painel Multinível (`avaliacao-painel.html` + `.js v2` + `.css v5`):**
- Coluna Parâmetro exibe agora o descritivo completo abaixo do label curto
- Nível 5 com badge aprimorado: estrela ★, tamanho maior e borda de destaque (máximo da escala)
- Botão "Ver níveis" em cada linha abre modal com todos os 5 níveis do critério, indicando o nível atual da instância
- Modal de níveis com dados completos de todos os eixos embutidos no JS (fonte: Anexo metodológico)
- Strings EN adicionadas ao i18n.js: "Ver níveis", "Nível máximo de avaliação", "atual", "Dados não disponíveis..."

---

## 2026-09-03 — `next` (37ª entrada)

### Fix — TemplateSyntaxError na Metodologia (COP29 timeline)

- Corrigidas aspas duplas internas na string `{% trans %}` da linha 196 do template `metodologia.html`
- Substituidas por entidades HTML `&ldquo;` e `&rdquo;` para evitar quebra do parser de templates Django

---

## 2026-09-03 — `next` (36ª entrada)

### Feat/Style — Grande reestruturacao da Metodologia + Paineis

**Navegacao:**
- Aba "Inicio" ocultada temporariamente (mantida no HTML, `display:none`)
- "Painel Multinivel" renomeado para "Paineis" na nav
- "Avaliacao Painel Multinivel" renomeado para "Componentes" na nav

**Metodologia — reestruturacao completa (`metodologia.html` + `metodologia.css v11`):**
- Secao 1: "Por que avaliar o federalismo climatico?" com piramide SVG animada (Uniao/Estados/Municipios) e conceito de federalismo climatico
- Secao 2: Carrossel de 3 fotos (natureza/sociedade/clima) com efeito slide ao rolar + texto lateral em fundo navy
- Secao 3: Timeline horizontal scrollavel com 4 eventos historicos (2023-2024) e sub-itens das Camaras Tecnicas
- Secao 4: "Como avaliamos?" com 4 cards de definicao (Eixo, Criterio, Parametro, Componente)
- Secao 5: "Conheca os criterios" com 4 cards por eixo (Governanca, Politicas, Programas, Financiamento) e pills de nivel 1-5
- Secao 6: "O que avaliamos?" com texto de escopo + stats animados + mini-timeline 2025/2026
- Imagens do carrossel commitadas: `natureza-metodologia.jpg`, `sociedade-metodologia.jpg`, `clima-metodologia.jpg`

**Painel Multinivel (`painel-multinivel.html` + `.js v4` + `.css v7`):**
- Card "Explorar todos os eixos" removido
- "Niveis de Maturidade" renomeado para "Niveis de Avaliacao"
- KPI "Instancias Avaliadas" atualiza dinamicamente ao trocar eixo (31/17/18/17)
- Grafico substituido: Chart.js horizontal bar substituido por grid heatmap customizado (celulas coloridas por nivel, uma linha por criterio)
- Dependencia do Chart.js removida do template

---

## 2026-09-02 — `next` (35ª entrada)

### Style — Redesign do header global

- Nav integrada na barra azul sticky na mesma linha dos logos (grid 3 colunas)
- Texto "RADAR BRASIL / Impulsionando a Acao Climatica Federativa" removido do header
- Logo Radar Brasil: 124px desktop / 68px mobile; logo FNP: 62px / 34px, eixos alinhados
- Pill PT|EN redesenhado com borda e fundo translucido, flutuante abaixo do logo FNP
- Nav links: fonte 1.051rem, cor branca no fundo navy, active com sublinhado branco
- Landing page: nav agora visivel (removido `display: none !important`)
- Logos SVG do Radar Brasil atualizados (nova identidade visual)
- Cards PNG do Inicio removidos (`card_ecossistema_colaboracao.png`, `card_mapa_interfederativo.png`, `card_metodologia.png`, `card_paineis_avaliacao.png`)
- `base.html` cache-buster `base.css?v=4`; `landing.html` `landing.css?v=10`

---

## 2026-09-02 — `main` (34ª entrada)

### Docs — Atualiza CLAUDE.md com estado atual completo

- Secao "Estado Atual" reescrita com versoes de CSS (inicio v11, landing v9, metodologia v10), estado do mapa HUD (scale 0.70), i18n completo, arquivos locais nao commitados
- Nota de compilacao do `.mo` corrigida: `compile_po.py` nao existe; instrucao correta usa `polib`
- Data de atualizacao: 2026-09-02

---

## 2026-09-01 — `main` (33ª entrada)

### Fix — Traducao EN do titulo da pagina Inicio

- Adicionadas strings ausentes no `django.po`: `"Explore os eixos"` -> `"Explore the axes"` e `"do Radar Brasil"` -> `"of Radar Brasil"`
- `django.mo` recompilado

---

## 2026-09-01 — `main` (32ª entrada)

### Style — Tipografia do hero Metodologia padronizada com Inicio

- Seletor do titulo corrigido: `.meto-hero h1` -> `.meto-hero-left h1` (classe inexistente no template)
- Titulo: `font-size 2.125rem->2.5rem`, `line-height 1.22->1.18`, `margin-bottom->0`, `font-family` com fallback Roboto
- Descricao: adiciona `font-family: 'DM Sans', 'Roboto'`, `font-size 0.875rem->0.9375rem`, `line-height 1.78->1.75`, `max-width 520->480px`
- Media query mobile: seletor e padding-bottom corrigidos

---

## 2026-09-01 — `main` (31ª entrada)

### Style — Badge "Metodologia" padronizado com "Federalismo Climatico"

- `.meto-hero-badge`: `gap 6->8px`, `background rgba(16,29,79,.13)->rgba(38,69,132,.10)`, `border 1px->1.5px rgba(38,69,132,.20)`, `border-radius 20px->999px`, `padding 5px 14px->6px 16px`
- `.meto-hero-badge-text`: `font-size 0.59375rem->0.625rem`, `letter-spacing .16em->.14em`, `color #101d4f->#264584`

---

## 2026-09-01 — `main` (30ª entrada)

### Style — Padroniza altura da faixa hero entre Inicio e Metodologia

- `.meto-hero-zone`: remove `padding-bottom: 36px` (agora `padding: 32px 0 0`), igualando ao `.ini-hero` da pagina Inicio
- `metodologia.css` atualizado para `?v=10`

---

## 2026-09-01 — `main` (29ª entrada)

### Style — Reduz escala do hero com mapa HUD nas paginas Inicio, Landing e Metodologia

- Inicio v11: hero `min-height` 480px → 320px, padding 52px → 32px; coluna direita 480px → 320px; `.ini-content` padding reduzido
- Metodologia v9: hero `min-height` 420px → 320px, padding 52px/56px → 32px/36px; coluna direita 420px → 320px
- Landing v9: hero `min-height` 520px → 360px, padding-top 64px → 40px

**Arquivos modificados:** `static/css/inicio.css`, `static/css/metodologia.css`, `static/css/landing.css`, `templates/municipios/inicio.html`, `templates/municipios/metodologia.html`, `templates/municipios/landing.html`

---

## 2026-09-01 — `main` (28ª entrada)

### Style — Redesign global de background, rodape e paginas principais (sessoes 2026-08-31 e 2026-09-01)

**Background universal (fundo-bg.png):**
- `html { background: url('../img/fundo-bg.png') center top / cover no-repeat fixed }` — background aplicado no elemento `html`, cobre 100% do viewport independente da altura do conteudo
- `body.rb-body { background: transparent }` — body transparente herda o fundo do html
- Paginas brancas (Landing, Inicio, Metodologia): `body { background: #ffffff }` cobre o html nas secoes de conteudo; `fundo-bg.png` aparece apenas no hero de cada uma
- Paginas internas (Painel Multinivel, Avaliacao Painel, Nota Pais, Financiamento, Mapa): fundo `fundo-bg.png` ao longo de toda a pagina, substituindo o antigo azul solido `var(--color-bg-page)`
- CSS com cache-buster incrementado em todas as paginas afetadas

**Rodape: wave reestruturado:**
- `.rb-footer-wave` movido para FORA do `<footer>`, posicionado antes dele no DOM
- SVG invertido: preenchimento `#101d4f` (navy) na area inferior com borda curva superior; area superior transparente mostra o fundo da pagina naturalmente
- Elimina a faixa colorida entre conteudo e rodape em todas as paginas
- Sem necessidade de overrides por pagina: comportamento universal correto para fundo-bg e fundo branco

**Pagina Inicio v3 (CSS v10):**
- Titulo do hero reestruturado: 2 linhas limpas ("Explore os eixos / do Radar Brasil") + paragrafo de categorias abaixo ("Governanca · Politicas e Planos · Programas · Financiamento")
- Font-size do heading aumentado para 2.5rem, line-height 1.18
- Classe `.ini-hero-cats` adicionada para estilizar a linha de categorias
- Info card "Dados que Geram Impacto" removido do hero

**Pagina Landing v8:**
- Subtitulo simplificado: "Impulsionando Acao Climatica e Federativa" (removido "com Dados Abertos")

**Pagina Metodologia v8:**
- Hero reestruturado para grid 2 colunas (46% / 54%): coluna esquerda com badge + heading + descricao; coluna direita com iframe HUD animado
- Badge com `width: fit-content` para nao esticar a largura total
- `body.metodologia-page { background: #ffffff }` com hero usando `fundo-bg.png`

**Arquivos modificados:** `base_templates/base.html`, `static/css/base.css`, `static/css/inicio.css`, `static/css/landing.css`, `static/css/metodologia.css`, `static/css/painel-multinivel.css`, `static/css/avaliacao-painel.css`, `static/css/nota-pais.css`, `static/css/financiamento-climatico.css`, `static/css/mapa-georreferenciado.css`, `templates/municipios/inicio.html`, `templates/municipios/landing.html`, `templates/municipios/metodologia.html`, `static/img/fundo-bg.png` (novo), `static/img/mapa-brasil-hud.html` (novo)

---

## 2026-08-31 — `next` (27ª entrada)

### Feat — Página Início v3: hero full-width com HUD, cards horizontais e banner inferior

**Hero:**
- Seção full-width com fundo `#daedf8` (mesma cor do `mapa-brasil-hud.html`)
- Grid 46% / 54%: coluna esquerda com badge piscante "Federalismo Climático" + heading + descrição
- Coluna direita: iframe `mapa-brasil-hud.html` com `mask-image` suavizando bordas + info card glassmorphism "Dados que geram impacto" posicionado no canto inferior direito
- `body.inicio-page .rb-main { max-width: none; padding: 0; margin: 0 }` — hero sai do container global

**Cards horizontais:**
- Layout flex-row: ícone (72×72px, fundo `rgba(38,69,132,.08)`) + corpo (eyebrow + título + desc + "Saiba mais →") + seta circular navy
- Fundo da seção: `fundo-bg.png` (cover) — imagem com ondas
- Grid 2×2 com `max-width: 1080px`
- Hover: `translateY(-4px)` + seta vira navy sólida

**Banner inferior:**
- Faixa navy `#264584` com dois textos em uppercase: "Informação que transforma territórios" (esq) e "Radar Brasil • Mais dados, maiores possibilidades" (dir)

**Arquivos modificados:** `templates/municipios/inicio.html`, `static/css/inicio.css` (v3)

---

## 2026-08-27 — `next` (26ª entrada)

### Feat — Landing Page v6: novo hero com HUD animado, ícones Lucide e layout vertical de cards

**Hero:**
- Fundo full-width `#cde3f4` com fade-out suavizado no topo e na base (`::before` / `::after`)
- Grid 44% / 56%: coluna esquerda com eyebrow + heading Sora 68px + subtítulo com destaque azul + descrição + dois CTAs (navy sólido e outline) + linha de métricas (+5 / +1.000 / 100%)
- Coluna direita: iframe `mapa-brasil-hud.html` com `allowtransparency="true"` e `mask-image` suavizando bordas do mapa
- Info card glassmorphism posicionado `absolute` dentro de `.lp-hero-right` (top 20px, right 20px)

**Cards de painéis:**
- Layout vertical: ícone Lucide (40×40 px, fundo azul `rgba(37,99,235,.10)`) + número/título no topo → descrição → footer com botão navy sólido pill + seta circular navy
- Labels atualizados: 01 Panorama, 02 Análises, 03 Território, 04 Colaboração
- Seção panels com cabeçalho próprio: eyebrow "Nossos Painéis" + heading + "Ver todos os painéis →"

**Sidebar:**
- Card "Sobre o Radar Brasil" + card "Navegue Rápido" + card feature (imagem `radar_brasil_brasilia_alta_qualidade.png` + overlay "Dados abertos, sociedades mais resilientes.")

**Infraestrutura:**
- `mapa-brasil-hud.html`: background de `html,body` alterado de gradient cinza para `transparent`
- `.rb-main` na landing: `max-width: none; padding: 0; margin: 0` — hero sai do container; seção de conteúdo usa `.lp-content` próprio com `max-width: 1140px`
- CSS versão `?v=6`, template reescrito de v5 para v6

**Arquivos modificados:** `templates/municipios/landing.html`, `static/css/landing.css`, `static/img/mapa-brasil-hud.html`

---

## 2026-08-25 — `main` (25ª entrada)

### Fix — Painel Multinível: remove JS que ocultava o rodapé e restaura gráfico para 380px

- `painel-multinivel.html`: remove bloco `<script>` que chamava `querySelector(".rb-footer-landing")` e aplicava `display: none` — a classe `.rb-footer-landing` é o `<footer>` global do site, então o JS escondia o rodapé em TODA a página
- `painel-multinivel.css`: reverte `pm-chart-wrapper` e canvas de `clamp(260px, calc(100vh - 820px), 380px)` para `height: 380px` — restaura tamanho original do painel
- Cache-busters: CSS `?v=3` → `?v=4`, JS `?v=2` → `?v=3`
- O rodapé fica abaixo do fold (normal) e é acessível com scroll

**Arquivos modificados:** `templates/municipios/painel-multinivel.html`, `static/css/painel-multinivel.css`

---

## 2026-08-25 — `main` (23ª entrada)

### Fix — Painel Multinível: esconde pm-chart-wrapper no estado de erro

- `painel-multinivel.js`: `_mostrarErroGrafico()` agora esconde `#pm-chart-wrapper` (`display: none`); `_ocultarErroGrafico()` restaura o wrapper ao voltar ao estado normal
- `painel-multinivel.html`: cache-buster `painel-multinivel.js?v=2` para forçar fetch do JS atualizado
- Causa-raiz: no estado de erro, `pm-chart-error` (200px) e `pm-chart-wrapper` (380px) ficavam visíveis ao mesmo tempo, somando 580px só na área do gráfico. A página ficava com ~1400px de altura e o rodapé ficava ~800px abaixo do fold, mesmo após o botão scroll-to-top aparecer (scrollY ≥ 400px). Com o wrapper oculto no erro, a página reduz para ~1030px e o rodapé fica visível ao rolar.

**Arquivos modificados:** `static/js/painel-multinivel.js`, `templates/municipios/painel-multinivel.html`

---

## 2026-08-25 — `main` (22ª entrada)

### Style — Footer wave menor: dark navy visível ao rolar

- `base.css`: wave do footer `height: 90px` → `50px` (desktop) e `50px` → `35px` (mobile)
- `base.html`: cache-buster `base.css?v=2` → `?v=3`
- Causa-raiz: a onda tem `fill: #d9e8f5` (mesma cor do fundo da página), criando 90px de zona invisível entre o conteúdo e o dark navy do rodapé. No Painel Multinível, quando o scroll-to-top aparecia (scrollY ≥ 400px), o dark navy começava em y≈1017 enquanto o viewport terminava em y≈1000 — 17px fora da visão. Reduzindo a onda para 50px, o dark navy passa a aparecer em y≈967, ficando visível (~33px) exatamente quando o botão scroll-to-top é exibido.

**Arquivos modificados:** `static/css/base.css`, `base_templates/base.html`

---

## 2026-08-25 — `main` (21ª entrada)

### Chore — Cache-busters nas CSS para garantir reload após mudanças

- `base.html`: adiciona `?v=2` nos links de `tokens.css`, `components.css` e `base.css`
- Todos os templates de página: adiciona `?v=2` (ou incrementa para `?v=4` em nota-pais) nos links das CSS específicas — garante que o browser re-baixe as versões atualizadas

**Arquivos modificados:** `base_templates/base.html`, todos os templates em `templates/municipios/`

---

## 2026-08-25 — `main` (20ª entrada)

### Fix — Footer visível em todas as páginas: corrige min-height do rb-main

- `base.css`: `min-height: 70vh` → `min-height: 0` em `.rb-main` — o `flex-grow: 1` já garante que o main preenche o espaço disponível; o `min-height: 70vh` forçava o main a ultrapassar 100vh e empurrava o footer para fora da viewport
- `metodologia.css`: mesmo fix — `min-height: 70vh` → `min-height: 0` em `body.metodologia-page .rb-main`
- `mapa-georreferenciado.css`: `min-height: calc(100vh - 120px)` → `min-height: 0` — chain de `flex-grow: 1` e `flex: 1` já garante que o mapa preenche o espaço corretamente

**Arquivos modificados:** `static/css/base.css`, `static/css/metodologia.css`, `static/css/mapa-georreferenciado.css`

---

## 2026-08-25 — `main` (19ª entrada)

### Fix — Footer em todas as páginas + cor da onda corrigida

- Remove `display: none` do footer em `inicio.css` (era multi-linha, não detectado na varredura anterior)
- `meto-content-wrap`: remove `background: rgba(255,255,255,.38)` e `backdrop-filter` — seção fica transparente (body `#d9e8f5` aparece diretamente, mesma cor da onda do footer)
- `base.css`: adiciona `.rb-footer-wave svg path { fill: var(--color-bg-page) }` — CSS prevalece sobre atributo SVG, garantindo consistência em todas as páginas

**Arquivos modificados:** `static/css/inicio.css`, `static/css/metodologia.css`, `static/css/base.css`

---

## 2026-08-25 — `main` (18ª entrada)

### Style — Rodapé visível em todas as páginas + logo C40 atualizado

- Remove `display: none` do `.rb-footer-landing` em todas as páginas que o ocultavam: Metodologia, Avaliação Painel, Financiamento Climático, Nota País, Mapa Georreferenciado
- Atualiza `static/img/logo-c40.png` (56KB → 23KB)

**Arquivos modificados:** `static/css/metodologia.css`, `static/css/avaliacao-painel.css`, `static/css/financiamento-climatico.css`, `static/css/nota-pais.css`, `static/css/mapa-georreferenciado.css`, `static/img/logo-c40.png`

---

## 2026-08-25 — `main` (17ª entrada)

### Style — Metodologia: badge alinhado à esquerda e texto da descrição corrigido

- Badge "METODOLOGIA" deixa de ser centralizado; alinha à esquerda junto com o título
- Texto da descrição do hero: "planos, políticas e programas" → "políticas e planos, programas e linhas de financiamento" (ordem e itens corretos)
- `django.po` EN atualizado com nova string do hero

**Arquivos modificados:** `templates/municipios/metodologia.html`, `static/css/metodologia.css`, `locale/en/LC_MESSAGES/django.po`

---

## 2026-08-25 — `main` (16ª entrada)

### Feat/Style — Ajustes em Metodologia, Financiamento e critérios do Painel Multinível

**Metodologia (`templates/municipios/metodologia.html`, `static/css/metodologia.css`):**
- Remove card "O que foi mapeado" do hero; hero passa a ser coluna única centralizada
- Reordena pills da sidebar: instâncias → políticas e planos → programas → linhas de financiamento
- Move card "Escala de Avaliação" para o final da sidebar (abaixo das pills)
- Corrige cor do pip-4: `#264584` → `#72be79` (verde do Nível 4, igual ao Painel Multinível)
- Labels das pills: "programas mapeados" → "programas"; "linhas de financiamento climático" → "linhas de financiamento"; "planos e políticas públicas" → "políticas e planos"
- Bullet list do Mapeamento reordenada: instâncias → políticas e planos → programas → linhas

**Financiamento Climático (`templates/municipios/financiamento-climatico.html`):**
- Label do filtro: "Ente Federado" → "Nível de Governo" (PT e EN)

**Painel Multinível (`apps/indicadores/services/painel_multinivel.py`):**
- Critérios reordenados por eixo (Governança, Políticas e Planos, Programas)
- Display renames: "Financiamento" → "Sustentabilidade Financeira"; "Representação de Gênero, Raça e Etnia" → "Diversidade e Representatividade"; "Monitoramento e Participação Local" → "Monitoramento e Avaliação"

**Avaliação Painel (`apps/indicadores/services/avaliacao_painel.py`):**
- Mesmos display renames aplicados à coluna CRITÉRIO da tabela

**i18n (`locale/en/LC_MESSAGES/django.po`):**
- `"Ente Federado"` / `"Federal Entity"` → `"Nível de Governo"` / `"Government Level"`

**Dockerfile:**
- Adiciona `gettext` ao apt-get e `RUN python manage.py compilemessages` para compilar `.mo` durante o build

**Arquivos modificados:** `templates/municipios/metodologia.html`, `static/css/metodologia.css`, `templates/municipios/financiamento-climatico.html`, `apps/indicadores/services/painel_multinivel.py`, `apps/indicadores/services/avaliacao_painel.py`, `locale/en/LC_MESSAGES/django.po`, `Dockerfile`

---

## 2026-08-24 — `main` (15ª entrada)

### Style — Botão "Ver Agenda" desabilitado na landing page

Botão "VER AGENDA" convertido para estado "em breve" — mesmo visual do botão
do Ecossistema: fundo cinza `rgba(16,29,79,.18)`, texto apagado, badge "Em breve",
`cursor: default`, sem hover ativo.

**Arquivos modificados:** `templates/municipios/landing.html`, `static/css/landing.css`

---

## 2026-08-24 — `main` (14ª entrada)

### Style — Remove efeito "bolha de vidro" dos ícones da página Início

Remove o `radial-gradient` no `::before` e o `inset box-shadow` do `.ini-icon-wrap` que
criavam aspecto de SaaS genérico. Substituído por fundo flat com leve tinte navy:
`background: rgba(38,69,132,.08)` + `border: 1.5px solid rgba(38,69,132,.14)`.

**Arquivo modificado:** `static/css/inicio.css`

---

## 2026-08-24 — `main` (13ª entrada)

### Revert — Restaura página Início para estado do commit bbe5fbe

Revert de todos os redesigns subsequentes (paleta papel quente, layout assimétrico, paleta
FNP adaptada). Arquivos restaurados byte-a-byte para o estado de `bbe5fbe`:
- Grid 2×2, cards glassmorphism, cabeçalho navy, ícones SVG
- Layout e CSS idênticos ao estado validado em 2026-08-18

**Arquivos modificados:** `templates/municipios/inicio.html`, `static/css/inicio.css`

---

## 2026-08-24 — `main` (12ª entrada)

### Feat — Redesign editorial da página Início

Redesign completo da home page baseado em análise UX/UI profissional. Motivação: layout
2×2 simétrico com ícones genéricos de dashboard + copy institucional vazia comunicavam
como "site de SaaS", não como plataforma de dados públicos sérios.

**Paleta nova (scoped em `body.inicio-page`):**
- `#F3EFE2` — fundo papel quente (substitui azul-gelo genérico)
- `#16241F` — tinta/texto principal (verde-pinho quase preto)
- `#2F6E5C` — jade (CTA primário, links, accents)
- `#C97A2B` — barro/ocre (números, bordas de hover)
- `#D8D2BE` — linha (bordas e divisores)
Outras páginas não afetadas — paleta isolada via `body.inicio-page`.

**Tipografia:**
- **Fraunces** (serifada) — H1, H2, ficha hero (caractere editorial, não SaaS)
- **Public Sans** — corpo, botões, UI
- **IBM Plex Mono** — indicadores numéricos, eyebrow, claim institucional (dado = monospace)

**Estrutura nova:**
- Hero com H1 em forma de pergunta: "Cada prefeitura brasileira tem um plano?"
- Régua de indicadores com contador animado: 5.570 municípios · 27 estados · 4 eixos · 46+
- Eixos como "Fichas de Dossiê" numeradas (01–04) em layout assimétrico:
  Ficha 01 Governança (destaque, card grande) + Fichas 02–04 (lista compacta à direita)
- Seção institucional: FNP + claim + link metodologia
- Hover: borda esquerda 4px `#D8D2BE` → `#C97A2B` (sem sombra flutuante, sem scale)
- Animação única: contador de 0 até o valor ao entrar na viewport (não repete)

**Arquivos modificados:** `templates/municipios/inicio.html`, `static/css/inicio.css`

---

## 2026-08-18 — `main` (11ª entrada)

### Style — Melhora formatação da tabela no mobile (layout empilhado)

Tabela de financiamentos no mobile passa de layout `flex` lado-a-lado (label esquerda,
valor direita) para layout empilhado (label acima, valor abaixo). Valores longos
(ex.: "Estimativa de custos constante do plano de trabalho") agora têm largura total
disponível sem truncamento ou quebras forçadas. Melhorias adicionais:

- Cabeçalho do cartão com `background: var(--color-primary)` e texto branco (mais destaque)
- Campos Federal/Estadual/Municipal com fundo `#f4f9fc` e separador `border-top` para agrupar visualmente a seção de Repasses
- `border-radius` do cartão aumentado para 12px
- `box-shadow` ligeiramente mais pronunciada

**Arquivos modificados:** `static/css/financiamento-climatico.css`

---

## 2026-08-18 — `main` (10ª entrada)

### Fix — Remove pré-seleção de 5 setores por default nos filtros

Remove `defaultCount: 5` do filtro Setor em `_initMultiSelects()`. Com a pré-seleção
ativa, o backend recebia apenas os 5 setores escolhidos e filtrava TODOS os gráficos,
alterando os dados exibidos. Agora todos os filtros iniciam com "Todos os X" selecionados
(selected = Set vazio = sem filtro ativo), e os gráficos mostram todos os dados disponíveis.

**Arquivos modificados:** `static/js/financiamento-climatico.js`

---

## 2026-08-18 — `main` (9ª entrada)

### Fix — Gráficos "Sem dados" e label invertido nos filtros

**Bug 1 — "Sem dados" (causa raiz):**
`defaultCount:5` (setor) + `defaultCount:7` (origem) geravam query com lógica AND:
`setor IN [5 primeiros] AND origem IN [7 primeiras]`. A interseção entre os 5 primeiros setores
alfabéticos e as 7 primeiras origens alfabéticas era vazia → nenhum registro retornado →
"Sem dados" em todos os gráficos. Correção: removido `defaultCount` do filtro Origem.
O gráfico "Origem dos Recursos" agora limita visualmente a top 7 via JS (`.slice(0, 7)`),
sem restringir a query do backend.

**Bug 2 — Label "19 selecionados" quando 5 estão ativos:**
`_updateLabel()` usava `shown = options.length - n` (conta de excluídos) em vez de `n`
(conta de incluídos). Com `defaultCount=5` e 24 opções: 24-5=19 → "19 selecionados" (errado).
Corrigido: badge e label agora mostram `n` (itens incluídos). Quando `n === options.length`
(todos explicitamente selecionados via "Nenhum"), exibe o placeholder — igual ao estado "todos".

**Bug 3 — Contador interno `_updateCount()` também invertido:**
Usava `tot - sel` (excluídos) em vez de `sel` (incluídos). "5 de 24" agora significa
"5 selecionados de 24 disponíveis" (correto).

**Arquivos modificados:** `static/js/financiamento-climatico.js`

---

## 2026-08-18 — `main` (8ª entrada)

### Fix — Dropdown mobile segue a página ao rolar (scroll handler)

**Sintoma:** ao rolar a página com um dropdown de filtro aberto, o dropdown (position:fixed)
permanecia visível enquanto o trigger e os demais filtros saíam da tela — UX confusa e layout
visual quebrado.

**Causa:** o fix anterior adicionou `!this._fixedMode` no handler de `window.scroll` para evitar
que o scroll da lista de opções fechasse o dropdown. O efeito colateral foi que o scroll da
PÁGINA também parou de fechá-lo.

**Correção:** distinguir scroll das opções vs. scroll da página via listener em `_optionsEl`:
- `_optionsEl.addEventListener("scroll")` → sinaliza `_optionsScrolling = true` por 200ms
- `window.scroll` → fecha apenas se `!this._optionsScrolling` (scroll veio da página)

Scroll normal dentro do div de opções não propaga até `window` (scroll não borbulha). O guard
`_optionsScrolling` cobre casos de overscroll em versões antigas do iOS onde o toque pode
propagar além do container mesmo com `overscroll-behavior: contain`.

**Arquivos modificados:** `static/js/financiamento-climatico.js`

---

## 2026-08-18 — `main` (7ª entrada)

### Feat — Seleção padrão nos filtros dos gráficos + tabela sem filtro

**Seleção padrão por gráfico:**
- `Valor do Financiamento por Setor` (filtro Setor): top 5 primeiras opções selecionadas por padrão
- `Origem dos Recursos` (filtro Origem): top 7 primeiras opções selecionadas por padrão
- `Repasse por Nível de Governo` (filtro Ente): todas selecionadas (padrão, apenas 3 itens)
- Programa e Modalidade: todos selecionados (sem filtro inicial)

Implementação: `MultiSelect` aceita novo parâmetro `defaultCount` no construtor.
Em `setOptions()`, se `defaultCount` está definido e `opts.length > defaultCount`, pré-popula
`selected` com os primeiros `defaultCount` itens. Caso contrário (`opts.length <= defaultCount`),
mantém `selected = new Set()` (= todos sem filtro). `reset()` (botão Limpar) restaura sempre
para todos selecionados — sem filtro aplicado.

**Tabela sempre exibe todos os dados:**
`carregarTabela()` agora faz `fetch("/indicadores/api/financiamento/tabela/")` sem query string —
ignora completamente o estado dos multiselects. Usuário pode explorar os dados completos na tabela
enquanto os gráficos mostram o recorte selecionado.

**Arquivos modificados:** `static/js/financiamento-climatico.js`

---

## 2026-08-18 — `main` (6ª entrada)

### Fix — Causa raiz dos filtros mobile: backdrop interceptando toques no iOS Safari

**Causa raiz identificada:** o backdrop (`position:fixed;inset:0;z-index:9998`) que existia para
fechar o dropdown ao tocar fora era a origem do problema. No iOS Safari há um bug documentado em
que elementos transparentes `position:fixed` com `onclick` intercepam eventos de toque mesmo
quando têm z-index inferior ao elemento sobre eles. O dropdown tinha z-index 9999, mas o iOS
entregava os toques ao backdrop em vez de às opções.

**Correções aplicadas:**

1. **JS — Remoção do backdrop** (`_showBackdrop`/`_hideBackdrop`):
   O backdrop `position:fixed;inset:0` foi completamente removido. Fechar ao tocar fora é
   agora responsabilidade do `document.click` listener com guard `Date.now() - _openedAt < 350`
   para evitar ghost-click logo após abertura.

2. **JS — Handler `touchend` nas opções** (primário para mobile):
   `_renderOptions()` agora adiciona `ontouchstart`/`ontouchmove`/`ontouchend` no container
   `.fc-ms-options`. O `touchend` detecta se houve scroll (deslocamento > 8px) e, se foi toque,
   chama `_toggle_option()` + `e.preventDefault()` para suprimir o click sintetizado.
   O `onclick` permanece como fallback para desktop, com guard de 600ms para não duplicar.

3. **JS — Guard `_openedAt < 350` no document.click** (ghost-click):
   Proteção contra o click sintetizado do toque que abriu o dropdown fechar o dropdown
   imediatamente.

4. **CSS — `touch-action: manipulation`** em `.fc-ms-option`:
   Elimina delay de 300ms do iOS para double-tap zoom em elementos não-interativos.
   `-webkit-tap-highlight-color: transparent` remove o flash azul de seleção no iOS.

**Arquivos modificados:** `static/js/financiamento-climatico.js`, `static/css/financiamento-climatico.css`

---

## 2026-08-18 — `main` (5ª entrada)

### Fix — Três bugs nos filtros mobile do Financiamento Climático (diagnóstico definitivo)

**Bug 1 — Nenhuma mudança visual ao clicar (duplo-toggle)**
iOS Safari sintetiza dois eventos `click` por toque em `<label><input type="checkbox">`: um
no `<label>` e um forwarded ao `<input>`. Ambos sobem por bubbling até o handler de delegation
em `_optionsEl.onclick` → `_toggle_option` chamado duas vezes → item marcado e imediatamente
desmarcado → zero mudança visual.

Correções (dupla camada):
- CSS: `pointer-events: none` no `input[type="checkbox"]` dentro de `.fc-ms-option`.
  Todos os eventos de toque vão diretamente ao `<label>` pai — o browser não gera o segundo
  click forwarded. Elimina a causa raiz.
- JS: Guard `if (e.target.tagName === "INPUT") return` no `_optionsEl.onclick`.
  Segurança extra caso o browser ainda gere o forwarded click em alguma versão.

**Bug 2 — Scroll travado dentro do dropdown**
`.fc-ms-options` tem `flex: 1` mas sem `min-height: 0`. Flex items têm `min-height: auto`
por padrão — o elemento EXPANDE para mostrar todo o conteúdo em vez de restringir a altura
e ativar `overflow-y: auto`. Sem `min-height: 0`, o scroll nunca é necessário para o browser.

Correções CSS em `.fc-ms-options`:
- `min-height: 0` — permite que o flex item encolha e ative o scroll
- `-webkit-overflow-scrolling: touch` — scroll com inércia no iOS dentro de position:fixed
- `overscroll-behavior: contain` — impede overscroll de propagar para o window

**Bug 3 — Scroll dentro das opções fecha o dropdown**
Ao rolar até o fim da lista e continuar, o overscroll propagava para `window`. O handler
`window.addEventListener("scroll")` disparava após 350ms e chamava `_close()`.

Correção JS: adiciona `!this._fixedMode` na condição — no mobile o dropdown é `position:fixed`
e não "voa" com o scroll da página; o handler só fecha em desktop (modo `position:absolute`).

**Arquivos:** `static/js/financiamento-climatico.js`, `static/css/financiamento-climatico.css`

---

## 2026-08-18 — `main` (4ª entrada)

### Fix — Reescrita do MultiSelect: filtros mobile funcionam corretamente

Reescrita completa da classe `MultiSelect` em `financiamento-climatico.js`.

**Causa raiz identificada:** `_toggle_option` chamava `_renderOptions()`, que substitui o `innerHTML`
do container de opções. O `<label>` clicado ficava **desconectado** do DOM. O listener
`document.addEventListener("click", ...)` então avaliava `!this.el.contains(e.target)` como `true`
para um nó desconectado, chamando `_close()` — dropdown abria e fechava instantaneamente.

**Correções aplicadas:**

1. **Event delegation** — substituídos os N listeners individuais em cada `<label>` por um único
   `this._optionsEl.onclick` com `e.target.closest(".fc-ms-option")`. Após `_renderOptions()`,
   o novo listener é registrado automaticamente sem acumular handlers.

2. **Update in-place em `_toggle_option`** — não chama mais `_renderOptions()`. Atualiza só
   `classList.toggle("is-checked")` e `cb.checked` nos elementos existentes. Nenhum nó é
   destruído, nenhum `e.target` fica desconectado, o event bubbling é interrompido por
   `e.stopPropagation()` antes de chegar ao `document`.

3. **`e.stopPropagation()` em todos os elementos internos** — trigger, botões "Todos"/"Nenhum",
   campo de busca e opções; o document click nunca chega a avaliar a condição de fechamento.

4. **Guard `isConnected`** — `document.addEventListener` retorna cedo se `e.target` não estiver
   conectado ao documento (segurança extra para buscas que substituem o HTML).

5. **Focus apenas no desktop** — `_searchEl.focus()` removido do fluxo mobile; no iOS abre
   o teclado virtual, que redimensiona o viewport e dispara eventos de scroll/resize que
   fechavam o dropdown.

6. **`_updateCount()` extraído** como método próprio, chamado tanto por `_renderOptions` quanto
   por `_toggle_option` sem necessidade de re-renderizar a lista.

**Arquivo:** `static/js/financiamento-climatico.js`

---

## 2026-08-18 — `main` (3ª entrada)

### Fix — Filtros mobile Financiamento Climático: dropdown abria e fechava imediatamente

Dois bugs causavam o comportamento de "abre e recolhe" ao tocar nos filtros em dispositivos móveis:

1. **Scroll espúrio (iOS Safari):** o iOS dispara um evento `scroll` ao inserir elementos com
   `position: fixed` na tela; o listener de scroll existente fechava o dropdown imediatamente.
   Corrigido com guard de 350 ms: o scroll só fecha o dropdown se passado esse intervalo desde a abertura.
2. **Ghost click no backdrop:** após o toque no trigger, o browser pode disparar um "ghost click"
   que cai no backdrop transparente (z-index 9998), chamando `_close()` logo após `_open()`.
   Corrigido ativando o `onclick` do backdrop apenas no próximo frame (`requestAnimationFrame`).

**Arquivo:** `static/js/financiamento-climatico.js`

---

## 2026-08-18 — `main` (2ª entrada)

### Style — Reverte cor primária: #161C4E → #264584

Revert da alteração anterior. Cor `#161C4E` rejeitada; retorno ao azul de referência da marca `#264584`.

- `tokens.css`: `--color-primary` `#161C4E` → `#264584`
- `rgba(22,28,78,...)` → `rgba(38,69,132,...)` em sombras e overlays
- 13 arquivos atualizados (9 CSS + 4 JS)

---

## 2026-08-18 — `main`

### Style — Ajuste de cor primária: #264584 → #161C4E

Substituição global da cor de marca em todos os arquivos CSS e JS.

- `tokens.css`: `--color-primary` `#264584` → `#161C4E`
- `rgba(38,69,132,...)` → `rgba(22,28,78,...)` em sombras e overlays
- 13 arquivos atualizados (9 CSS + 4 JS)

---

## 2026-08-17 — `main` (2ª entrada)

### Style — Nova identidade visual: paleta navy/azul (#264584)

Substituição completa da paleta de cores da plataforma, eliminando todos os tons de verde/teal
e aplicando a nova identidade visual Radar Brasil desenvolvida pelo time de comunicação.

**Tokens (`static/css/tokens.css`):**
- `--color-primary`: `#2c6174` → `#264584` (azul de referência da marca)
- `--color-bg-page`: `#bdd6e0` (azul-teal) → `#d9e8f5` (azul claro limpo)
- Gradientes removidos — todos substituídos por `#264584` sólido
- Sombras atualizadas para base `rgba(38,69,132,...)`

**Logos e avatares (novos arquivos em `static/img/`):**
- `logo-radar-fundo-escuro.svg`, `logo-radar-fundo-claro.svg`
- `logo-radar-negativo-monocromatico.svg`, `logo-radar-positivo-monocromatico.svg`
- `avatar-principal.svg`, `avatar-positivo.svg`, `avatar-negativo.svg`
- Removido `logo-radar.svg` (substituído pelos acima)

**CSS (11 arquivos modificados):**
- Todas as ocorrências de `#356073`, `#264a57`, `#2c7873` e demais tons teal → `#101d4f`/`#264584`
- Todos os verdes puros (`#22c55e`, `#4CAF50`) → `#264584` (exceto bolinhas piscantes)
- `rgba(53,96,115,...)` → `rgba(38,69,132,...)` em sombras e overlays
- `rgba(194,237,231,...)` → `rgba(255,255,255,...)` em textos sobre fundo escuro
- Gradientes `linear-gradient(135deg, #070e2a...)` → `#264584` sólido
- `base.html` — onda SVG do footer: `#bdd6e0` → `#d9e8f5`

**JS (4 arquivos modificados):**
- Paleta Plotly em `financiamento-climatico.js` → azuis navy/brand
- `COR_FINANCIAMENTO` no mapa → `#264584`
- Borda do polígono do Brasil → `#264584`
- Continent colors Nota País: teal/verde → brand blues
- CSS inline de impressão em `avaliacao-painel.js` → navy

**Exceção deliberada:**
- Bolinhas piscantes de "METODOLOGIA" e "FEDERALISMO CLIMÁTICO" mantidas em `#22c55e`
  (verde claro, decisão estética aprovada pelo time)

---

## 2026-08-17 — `main`

### Deploy — Radar Brasil no ar em radarbrasil.fnp.org.br

Deploy completo no droplet `fnp-web` da DigitalOcean. App responde `HTTP 200` com HTTPS.

**Infraestrutura:**
- Docker + Nginx + certbot (SSL Let's Encrypt até 2026-11-15)
- PostgreSQL `radar_brasil` no cluster `fnp-database` (DigitalOcean Managed)
- Banco populado via `sync_sheets_db`: 98 fichas, 412 parâmetros, 46 financiamentos, 2322 mapas (PT + EN)

**Fixes durante o deploy:**
- Python 3.11 → 3.12 no Dockerfile (Django 6 exige ≥3.12)
- `git update-index --chmod=+x entrypoint.sh` (bit de execução perdido no Windows)
- Grant `ALL ON SCHEMA public TO radarbrasil` (PostgreSQL 15+ não concede CREATE por padrão)

---

## 2026-08-17 — `next`

### Fix — entrypoint.sh: permissão de execução via git update-index

Arquivo perdia o bit de execução ao ser commitado no Windows, causando `permission denied` no container Linux.

- `entrypoint.sh` — `git update-index --chmod=+x` para preservar o bit de execução no repositório

---

### Fix — Dockerfile: Python 3.11 → 3.12 (Django 6 exige 3.12+)

Django 6.0.4 requer Python ≥3.12; o build falhava no `pip install` com Python 3.11-slim.

- `Dockerfile` — base image atualizada para `python:3.12-slim`

---

### Chore — Infraestrutura de deploy Docker + Nginx (padrão DigitalOcean)

Cria todos os arquivos necessários para deploy no droplet `fnp-web` da DigitalOcean, espelhando o padrão do `legislativo.fnp.org.br`. O app sai do Render e passa a rodar como container Docker sob Nginx, com domínio `radarbrasil.fnp.org.br`.

**Novos arquivos:**
- `Dockerfile` — Python 3.12-slim, usuário `appuser` (UID 1000), não-root
- `entrypoint.sh` — roda `migrate` + `collectstatic` e sobe Gunicorn na porta 8005
- `docker-compose.yml` — serviço `radarbrasil`, porta 127.0.0.1:8005, volumes `staticfiles/` e `media/`, healthcheck
- `.dockerignore` — exclui `.git`, `.env`, `.secrets/`, `staticfiles/`, `media/`, `*.pyc`
- `.gitattributes` — força LF em `*.sh` (evita quebra do container em edição no Windows)
- `deploy/nginx-radarbrasil.conf` — bloco Nginx para `radarbrasil.fnp.org.br`, proxy para 127.0.0.1:8005, static/media direto do host, `client_max_body_size 6M`
- `.env.example` — template das variáveis de ambiente de produção

**Porta 8005** escolhida para não conflitar com o Legislativo (8004) no mesmo droplet.

---

## 2026-08-14 — `feature/migracao-postgresql`

### Feat — Migração de dados para PostgreSQL DigitalOcean

Substitui o Google Sheets como fonte de dados dos indicadores por um banco PostgreSQL gerenciado (DigitalOcean `fnp-database`, database `radar_brasil`, usuário `radarbrasil`). A leitura de planilhas via gspread permanece apenas no comando de importação; os services passam a consultar o banco diretamente via ORM Django.

**Novos modelos (`apps/indicadores/models.py`):**
- `RegistroFicha` — fichas técnicas PT e EN (substitui sheets Fichas)
- `RegistroParametro` — avaliações multinível PT e EN (substitui sheets Parâmetros)
- `RegistroFinanciamento` — linhas de financiamento climático PT e EN
- `RegistroMapa` — registros de investimento por município para o mapa Leaflet

**Migration:** `apps/indicadores/migrations/0001_initial.py`

**Novo módulo `apps/indicadores/services/sheets_reader.py`:**
Centraliza toda a leitura de Google Sheets com normalização de colunas EN→PT e
eixo→forma canônica (lowercase sem acento). Uso exclusivo do comando de importação.

**Novo comando `python manage.py sync_sheets_db`:**
Importa dados de todas as planilhas (ou um subset via `--sheet`/`--lang`) para o
banco PostgreSQL. Idempotente: apaga registros do idioma antes de reinserir.

**Services reescritos — gspread/pandas removidos, agora usam ORM:**
- `avaliacao_painel.py`: `get_filtros`, `get_tabela`, `get_ficha` via `RegistroFicha`/`RegistroParametro`
- `painel_multinivel.py`: `dados_para_grafico`, `get_total_municipios` via `RegistroParametro`
- `financiamento_climatico.py`: filtros, tabela e gráficos via `RegistroFinanciamento`
- `mapa_georreferenciado.py`: dados e filtros do mapa via `RegistroMapa` + coords JSON local

**Todos os 13 testes continuam passando** (12 API + 1 falha pré-existente de compatibilidade Python 3.14 + Django template, não relacionada à migração).

---

## 2026-07-27 — `next` / `main`

### Docs — Documento de arquitetura do projeto

- **`docs/arquitetura.md`:** Criado documento vivo de arquitetura com diagrama do fluxo de dados (Sheets → Django Services → Views → JS → Navegador), tabelas de módulos/componentes/custos, pipeline de deploy e CI, sistema i18n, histórico de decisões adotadas e descartadas, estado atual e pendências em aberto.

**Arquivo:** `docs/arquitetura.md`

---

## 2026-07-24 — `next` / `main`

### Fix — Ordem das barras do Painel Multinível EN igual à do PT

- **`painel_multinivel.py`:** Adicionado dict `_EN_CRITERIO` mapeando nomes de critérios em inglês (coluna `Avaliação` da sheet EN) para seus equivalentes em português usados em `ORDEM_CRITERIOS`. No `_sort_key`, quando `lang == "en"`, o nome do critério é traduzido via `_EN_CRITERIO` antes da busca na lista de ordem. Critérios sem mapeamento (`Financing`, `Representation of Gender, Race and Ethnicity`) continuam sem match, ficando ao final — exatamente como ocorre em PT com `Financiamento` e `Representação de Gênero, Raça e Etnia` (que também não batem nos nomes renomeados de `ORDEM_CRITERIOS`). Resultado: ordem das barras EN idêntica à PT nos 4 eixos.

**Arquivo:** `apps/indicadores/services/painel_multinivel.py`

---

### Fix — Labels "Estadual"/"Municipal" em português no gráfico EN de Repasse por Ente

- **`financiamento_climatico.py` `get_graficos`:** Labels do gráfico de pizza "Repasse por Ente Federado" agora são traduzidos quando `lang == "en"`: `["Federal", "State", "Municipal"]` em vez de `["Federal", "Estadual", "Municipal"]`. O parâmetro `lang` já era passado pela view; faltava apenas aplicá-lo na montagem dos labels.

**Arquivo:** `apps/indicadores/services/financiamento_climatico.py`

---

## 2026-07-23 — `next` / `main`

### Fix — Composição da ficha técnica EN: itens concatenados sem separador

- **`avaliacao_painel.py` `get_ficha`:** Adicionada heurística para valores sem quebra de linha: se o valor tem mais de 50 caracteres e não contém `\n`, aplica regex `(?<=[a-z])(?=[A-Z])` para inserir `\n` nas transições minúscula→maiúscula. Detecta e corrige itens de lista que a sheet EN armazena concatenados sem nenhum separador (ex: `"Union: 06 representativesStates: 06..."` → três linhas separadas). Valores curtos ou já com `\n` não são afetados.
- Adicionado `import re` no topo do arquivo.

**Arquivo:** `apps/indicadores/services/avaliacao_painel.py`

---

### Fix — Quebras de linha no campo Composição da ficha técnica EN

- **`avaliacao_painel.py` `get_ficha`:** Normaliza separadores de linha no valor de cada campo (`\r\n` e `\r` → `\n`). Corrige: sheet EN usa `\r` ou `\r\n`, que o browser ignorava mesmo com `white-space: pre-wrap`, exibindo itens da Composição colados sem espaço.
- **`avaliacao-painel.js`:** Converte `\n` em `<br>` explicitamente ao montar o `valorHtml`, em vez de depender apenas do CSS. Garante renderização correta em PT e EN independente do separador original da sheet.

**Arquivos:** `apps/indicadores/services/avaliacao_painel.py`, `static/js/avaliacao-painel.js`

---

### Style — formatação black (CI desbloqueado)

- **`avaliacao_painel.py`, `painel_multinivel.py`, `setup/settings.py`:** Aplicada formatação automática `black` para alinhar ao padrão do CI. Arquivos reprovavam no step `black apps setup --check`.

**Arquivos:** `apps/indicadores/services/avaliacao_painel.py`, `apps/indicadores/services/painel_multinivel.py`, `setup/settings.py`

---

### Fix — flake8 E241, E402, F401 (CI desbloqueado)

- **`mapa_georreferenciado.py` `_EN_COLS`:** Removidos espaços de alinhamento após `:` (E241). Mesmo padrão já corrigido em `avaliacao_painel.py`, `financiamento_climatico.py` e `painel_multinivel.py` em commit anterior.
- **`setup/settings.py` linha 102:** Adicionado `# noqa: E402` no import `gettext_lazy as _` (import após `USE_TZ = True`, linha não-import).
- **`setup/urls.py` linha 4:** Removido `from django.conf.urls.i18n import i18n_patterns` (F401 — importado mas nunca usado; `i18n_urls` na linha seguinte é o que o código efetivamente usa).

**Arquivos:** `apps/indicadores/services/mapa_georreferenciado.py`, `setup/settings.py`, `setup/urls.py`

---

## 2026-07-23 — `pendente`

### Fix — Labels de nivel exibem "Level N" em vez de "Nivel N" no modo EN

- **`painel_multinivel.py` `dados_para_grafico`:** Label do dataset usa `nivel.replace("Nivel ", "Level ")` quando `lang="en"`. Corrige: legenda e barras do grafico Painel Multinivel mostrando "Nivel 1"..."Nivel 5" em EN.
- **`avaliacao_painel.py` `get_tabela`:** Campo `nivel` retorna "Level N" quando `lang="en"`. Corrige: badge de nivel na tabela de Avaliacao Painel mostrando "Nivel N" em EN.

**Arquivos:** `apps/indicadores/services/painel_multinivel.py`, `apps/indicadores/services/avaliacao_painel.py`

---

### Fix — Colunas Sector, Modality, State do financiamento EN

- **`financiamento_climatico.py` `_EN_COLS`:** Sheet EN usa `Sector`, `Modality`, `State` (inglês) para essas colunas. Adicionado mapeamento correto para `Setor`, `Modalidade`, `Estadual`. Corrige: coluna Sector e Modality exibindo "—" na tabela EN.

**Arquivo:** `apps/indicadores/services/financiamento_climatico.py`

---

### Fix — Labels e filtragem de campos na ficha técnica EN

- **`avaliacao_painel.py` `get_ficha`:** Labels das seções (DESCRIÇÃO, ÓRGÃO RESPONSÁVEL, ARCABOUÇO NORMATIVO, etc.) agora são exibidas em inglês quando `lang="en"`. Adicionado `_CAMPOS_LABELS` com pares `(label_pt, label_en)` e `_CAMPOS_ORDER` para ordem dos campos.
- **`avaliacao_painel.py` `get_ficha`:** Adicionado `_INVALID_EN` com `"Does not apply"` e variações; substitui `_INVALID` no modo EN, ocultando campos marcados como "Does not apply" na sheet EN (equivalente ao "Ñ aplica" em PT). Corrige campos extras exibidos em EN que ficam ocultos em PT.

**Arquivo:** `apps/indicadores/services/avaliacao_painel.py`

---

### Fix — Normalização de valores EN→PT em colunas discriminadoras

- **Causa raiz:** As sheets EN têm não só os cabeçalhos em inglês, mas também os *valores* das colunas discriminadoras (`Axis`, `Level`) em inglês — ex: `"Governance"`, `"Level 1"`. O código interno compara com `"Governanca"`, `"Nível 1"` → resultado sempre 0 / vazio.
- **`painel_multinivel.py`:** Adicionado `_EN_EIXO` (dict valor EN→PT para Eixo) e regex `Level N → Nível N` aplicados após o rename de colunas. Corrige: ASSESSED INSTANCES = 0 e gráfico em branco.
- **`avaliacao_painel.py`:** Mesmo mecanismo (`_EN_EIXO` + regex Nível). Corrige: dropdown de instâncias vazio na aba Assessment.
- **`avaliacao_painel.py` `_EN_COLS`:** Nomes reais das colunas da sheet fichas EN confirmados via diagnóstico e corrigidos: `Responsible_agency` (era `Responsible_body`), `Agency_link` (era `Body_link`), `Regulatory_framework` (era `Normative_framework`), `Decision_authority` (era `Decision_character`), `Counterpart_funding` (era `Counterpart`). Corrige: campos de ficha técnica em branco no modo EN.
- **`financiamento_climatico.py` `_EN_COLS`:** Nomes reais confirmados via diagnóstico: `Programs_and_funding_lines`, `Resource_origin`, `Funding_amount`, `Minimum_counterpart`, `Transfer_funding_type`. Corrige: coluna Programas mostrando "—" e donut Origem sem dados.

**Arquivos:** `apps/indicadores/services/avaliacao_painel.py`, `apps/indicadores/services/painel_multinivel.py`, `apps/indicadores/services/financiamento_climatico.py`

---

### Feat — Banco de dados EN: Google Sheets em inglês por idioma

- **`avaliacao_painel.py`:** `SHEET_FICHAS` e `SHEET_PARAMS` agora são dicts `{"pt": ..., "en": ...}`; cache separado por idioma (`_cache_fichas["pt"/"en"]`); funções `get_filtros`, `get_tabela`, `get_ficha` recebem `lang="pt"`
- **`painel_multinivel.py`:** `SHEET_PARAMETROS` dict por idioma; cache `_cache["pt"/"en"]`; `get_total_municipios` e `dados_para_grafico` recebem `lang="pt"`
- **`financiamento_climatico.py`:** `SHEET_FIN` dict por idioma; cache `_cache["pt"/"en"]`; `get_filtros`, `get_tabela`, `get_graficos` recebem `lang="pt"`
- **`mapa_georreferenciado.py`:** `SHEET_MAPA` dict por idioma (EN sem GID usa primeira aba); cache `_cache_sheet["pt"/"en"]`; `get_dados_mapa` e `get_filtros_mapa` recebem `lang="pt"`
- **`views.py`:** Adicionada função `_lang(request)` que extrai idioma de `request.LANGUAGE_CODE`; todas as views de API passam `lang=_lang(request)` aos services

**Sheets EN:**

- Fichas: `1EkaWJ2n391vXukwsNTGj-RMd65S55hADtR24lxRXx9g` (GID `1400373985`)
- Parâmetros: `1t-ivtzjEbn4qneUZr9vaRwCgq7iGKTmIHUnM0aBp4f8` (GID `1708988989`)
- Financiamento Climático: `1bQoDf4AEElaNy6_vUQSh-tOoZDKZA-R7mEn2eUmZEmk` (GID `449650871`)
- Mapa: `1uj_8PdAvTScqxSGi0ujBCRhiuJgXXFeaZFO8B4qJtqk` (primeira aba)

**Arquivos:** `apps/indicadores/services/avaliacao_painel.py`, `apps/indicadores/services/painel_multinivel.py`, `apps/indicadores/services/financiamento_climatico.py`, `apps/indicadores/services/mapa_georreferenciado.py`, `apps/indicadores/views.py`

---

### Refactor — Limpeza de arquivos sem serventia

- Removido `apps/municipios/inicio.html` (template órfão fora da hierarquia `<app>/templates/`)
- Removido `setup/asgi.py` (deploy usa WSGI/gunicorn; `ASGI_APPLICATION` não configurado)
- Removidas 15 imagens sem referência em `static/img/`: 4 × `card_*_novo.svg`, 4 × `*-land.png`, 5 × `mapeamento*.svg`, `criterios-de-avaliacao.svg`, `mensuracao-dos-resultados.svg`
- Removido `rest_framework` de `INSTALLED_APPS` e bloco `REST_FRAMEWORK` do `settings.py` (zero views DRF no projeto)
- Removidos `djangorestframework==3.17.1`, `openpyxl==3.1.5` e `et_xmlfile==2.0.0` do `requirements.txt`
- Substituídas 4 chamadas `print()` por `logger.info/debug` em `apps/indicadores/services/painel_multinivel.py`

**Arquivos:** `apps/municipios/inicio.html` (removido), `setup/asgi.py` (removido), `static/img/` (15 removidos), `setup/settings.py`, `requirements.txt`, `apps/indicadores/services/painel_multinivel.py`

---

## 2026-07-23 — (branch feat/i18n-english)

### Fix — Cor dos hiperlinks da ficha técnica

- **`avaliacao-painel.css`:** Links no título do modal herdam `rgba(194,237,231,.82)` (cor original do h3 no header escuro); links nos campos herdam `#4a6a78` (cor original do campo-valor); sublinhado sutil com `text-decoration-color` semi-transparente; hover com teal `#2c7873`

---

### Feature — Atualização do banco de dados + hiperlinks nas fichas técnicas

- **Services (4 arquivos):** IDs das planilhas Google Sheets atualizados para os novos bancos de dados
  - `avaliacao_painel.py`: `SHEET_FICHAS_ID` → `16s59h5uE0R6GZT...`, `SHEET_PARAMS_ID` → `1jKGDhsjDYHRKEJ...`
  - `painel_multinivel.py`: `SHEET_PARAMETROS_ID` → `1jKGDhsjDYHRKEJ...`
  - `mapa_georreferenciado.py`: `SHEET_ID` → `1qMPAIB5e6IoG_cd...`, `SHEET_GID` → `1619423236`
  - `financiamento_climatico.py`: `SHEET_ID` → `1sxKa2yu8GL8U6m4...`, `SHEET_GID` → `793540087`
- **`avaliacao_painel.py` — `get_ficha()`:** Refatorado para suportar hiperlinks; retorna `link_eixo` (link do nome da estrutura) e campo `url` em `Órgão Responsável` (`Link_orgao`) e `Arcabouço Normativo` (`Link_arcabouco`)
- **`painel_multinivel.py` — `ORDEM_CRITERIOS`:** Labels atualizados: `"Financiamento"` → `"Sustentabilidade Financeira"`, `"Representação de Gênero, Raça e Etnia"` → `"Diversidade e Representatividade"` (todos os eixos aplicáveis)
- **`avaliacao-painel.js` — `abrirFicha()`:** Título do modal vira hiperlink quando `link_eixo` presente; campos com URL renderizados como `<a>`; labels passam por `RBi18n.t()`
- **`i18n.js`:** 2 novas entradas EN: `"Sustentabilidade Financeira"→"Financial Sustainability"`, `"Diversidade e Representatividade"→"Diversity and Representativeness"`

**Arquivos:** `apps/indicadores/services/avaliacao_painel.py`, `apps/indicadores/services/painel_multinivel.py`, `apps/indicadores/services/mapa_georreferenciado.py`, `apps/indicadores/services/financiamento_climatico.py`, `static/js/avaliacao-painel.js`, `static/js/i18n.js`

---

## 2026-07-22 — (branch feat/i18n-english)

### Fix — Varredura completa: todas as strings PT remanescentes corrigidas no modo EN

- **`base_templates/base.html`:** `{% trans %}` adicionado nas meta tags padrão (`description`, `og:title`, `og:description`, `twitter:title`, `twitter:description`), endereço do footer e nome da organização no copyright; `og:locale` agora dinâmico (`en_US` / `pt_BR`)
- **`locale/en/LC_MESSAGES/django.po`:** 9 novas entradas: `"Filtros"→"Filters"`, meta descriptions, og/twitter titles, endereço (versão EN), `"Frente Nacional de Prefeitas e Prefeitos"→"National Front of Mayors"`
- **`locale/en/LC_MESSAGES/django.mo`:** Recompilado — 243 strings
- **`avaliacao-painel.js`:** Fallback `"Ficha Técnica"` agora usa `RBi18n.t()`; atributo `lang` do HTML do PDF gerado agora dinâmico (`en-US` / `pt-BR`)
- **`financiamento-climatico.js`:** `"de"` no contador MultiSelect agora usa `RBi18n.t("de")`; `"registros"` no tooltip Plotly usa `RBi18n.t()`; atributos `data-label` da tabela mobile agora traduzidos via `RBi18n.t()`; fallback `"Todos"` no construtor usa `RBi18n.t()`
- **`static/js/i18n.js`:** 7 novas entradas no `DICT.en`: `"Modalidade"→"Modality"`, `"Origem"→"Source"`, `"Valor"→"Value"`, `"Estadual"→"State"`, `"registros"→"records"`, `"Ficha Técnica"→"Technical Sheet"`

**Arquivos:** `base_templates/base.html`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`, `static/js/avaliacao-painel.js`, `static/js/financiamento-climatico.js`, `static/js/i18n.js`

---

### Fix — Avaliação Painel Multinível: strings dinâmicas não traduzidas no modo EN

- **`avaliacao-painel.js`:** Adicionado `EIXO_LABELS_EN` com chaves ASCII e valores em inglês; `ativarAba()` agora usa este dict diretamente quando `lang === "en"`, contornando possível mismatch de encoding Unicode NFC/NFD
- **`avaliacao-painel.js`:** `carregarFiltros()` agora envolve os labels vindos da API com `RBi18n.t()` (eram setados direto sem tradução): `estruturaLabel` e `setorLabel`
- **`static/js/i18n.js`:** Adicionadas 5 entradas ao `DICT.en` para cobrir os valores reais da API: `"Instância"→"Instance"`, `"Setor"→"Sector"`, `"Política / Plano"→"Policy / Plan"`, `"Programa"→"Program"`, `"Linha de Financiamento"→"Financing Line"`

**Arquivos:** `static/js/avaliacao-painel.js`, `static/js/i18n.js`

---

### Feature — Tradução completa da plataforma para inglês (i18n full-coverage)

- **Templates HTML (9 páginas):** `{% load i18n %}` + `{% trans %}` aplicados em todas as strings visíveis de todas as páginas: `landing.html`, `inicio.html`, `metodologia.html`, `linha-do-tempo.html`, `mapa-georreferenciado.html`, `nota-pais.html`, `painel-multinivel.html`, `avaliacao-painel.html`, `financiamento-climatico.html`
- **JavaScript (5 arquivos):** `RBi18n.t()` aplicado em todas as strings dinâmicas: popups do mapa, legendas, stats panel, cabeçalhos CSV, MultiSelect, paginação, mensagens de erro e estado vazio — em `mapa-georreferenciado.js`, `financiamento-climatico.js`, `avaliacao-painel.js`, `painel-multinivel.js`, `nota-pais.js`
- **`static/js/i18n.js`:** Dicionário expandido de ~30 para ~80 entradas cobrindo labels de popup, valores de dados (porte, perfil investimento), nomes de oceanos, botões de ação, mensagens de sistema e cabeçalhos de CSV
- **`nota-pais.js`:** `getName()` agora retorna o nome em inglês do GeoJSON Natural Earth (`props.NAME`) quando `lang === "en"`, sem necessidade de traduzir os ~80 nomes de países
- **`locale/en/LC_MESSAGES/django.po`:** Expandido de 103 para 236 strings
- **`locale/en/LC_MESSAGES/django.mo`:** Recompilado com `compile_po.py`
- Infraestrutura i18n base (settings, URLs, header PT|EN, `base.html`): implementada em entrada anterior

**Arquivos:** todos os 9 templates em `templates/municipios/`, `static/js/i18n.js`, `static/js/mapa-georreferenciado.js`, `static/js/financiamento-climatico.js`, `static/js/avaliacao-painel.js`, `static/js/painel-multinivel.js`, `static/js/nota-pais.js`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`

---

## 2026-07-22 — (branch feat/i18n-english) — infraestrutura

### Feature — Tradução para inglês com seletor de idioma no header

- Suporte a i18n via Django `LocaleMiddleware` + `set_language` view
- Seletor `PT | EN` adicionado ao header (canto superior direito, abaixo do logo FNP)
- `base.html`: `{% load i18n %}`, `{% trans %}` aplicado nos links de nav e subtítulo do header
- `locale/en/LC_MESSAGES/django.po` e `django.mo` compilado com 103 strings traduzidas
- `static/js/i18n.js`: objeto global `RBi18n` com dicionário PT→EN para strings dinâmicas dos dados
- `setup/settings.py`: `LocaleMiddleware`, `LANGUAGES`, `LOCALE_PATHS`
- `setup/urls.py`: rota `i18n/` para o endpoint `set_language`

**Arquivos:** `base_templates/base.html`, `static/css/base.css`, `static/js/i18n.js`, `setup/settings.py`, `setup/urls.py`, `locale/en/LC_MESSAGES/django.po`, `locale/en/LC_MESSAGES/django.mo`

---

## 2026-07-13 — `pendente`

### Fix — Filtros do mapa resetam ao navegar para outra aba

- Removida persistência de filtros via localStorage (`mg-filtros`) no Mapa Georreferenciado
- Removidas funções `_salvarFiltros`, `_restaurarFiltros` e constante `_MG_LS_KEY`
- Filtros agora sempre iniciam limpos ao carregar a página, consistente com o comportamento das demais páginas

**Arquivos:** `static/js/mapa-georreferenciado.js`

---

## 2026-07-13 — `011fa3c`

### Fix — Popup do mapa: largura ajustada para "Perfil Investimento" sem quebra de linha

- `.mg-popup` redimensionado de `250/290px` para `290/320px` — dimensão calculada para acomodar ícone (18px) + label "Perfil Investimento" (125px) + valor "Investimento Agrupado" (136px) + padding (28px) + respiro (6px)
- `bindPopup` com `minWidth: 320` e `maxWidth: 400` alinhados ao novo tamanho do card

**Arquivos:** `static/css/mapa-georreferenciado.css`, `static/js/mapa-georreferenciado.js`

---

## 2026-07-03 — `bd6c8a5`

### Fix — Texto de instrução na Avaliação Painel Multinível

- Atualizado texto de instrução do empty state para refletir o novo fluxo de filtros com combobox

**Arquivos:** `templates/municipios/avaliacao-painel.html`

---

## 2026-07-02 — `abd7175`

### Fix — Centralização do copyright no rodapé (ajuste flex)

- Corrigida centralização do `.rb-footer-copy` com `justify-content` no container flex

**Arquivos:** `static/css/base.css`

---

## 2026-07-02 — `09f10d6`

### Fix — Copyright do rodapé em linha própria abaixo das colunas

- `.rb-footer-col-center` substituído por `.rb-footer-bottom` — faixa de largura total abaixo das 3 colunas
- Texto de copyright: `font-size` 1rem → 0.9rem, `padding` ajustado para `8px 40px 18px`
- HTML do `base.html` atualizado com novo elemento `.rb-footer-bottom`

**Arquivos:** `base_templates/base.html`, `static/css/base.css`

---

## 2026-07-02 — `623a1da`

### Style — Formatação Black nos services

- Black aplicado em `avaliacao_painel.py` e `painel_multinivel.py` (sem mudança de comportamento)

**Arquivos:** `apps/indicadores/services/avaliacao_painel.py`, `apps/indicadores/services/painel_multinivel.py`

---

## 2026-07-02 — `4366baf`

### Feat — Filtros da Avaliação Painel com combobox customizado acessível

- Substituídos `<select>`/`<datalist>` por componente `Combobox` JS com dropdown acessível (`role="listbox"`, `role="option"`, `aria-expanded`, `aria-activedescendant`)
- Botão `×` (limpar) e chevron toggle em cada campo de filtro
- Busca por digitação com destaque (`<mark>`) do trecho digitado nas opções
- Navegação por teclado: ArrowUp/Down, Enter, Escape, Tab
- **Ordem dos campos invertida:** Instância de Governança aparece primeiro, Setor em segundo
- Preenchimento bidirecional: selecionar Instância → preenche Setor automaticamente; selecionar Setor → filtra Instâncias disponíveis
- Campo "Setor" adicionado como primeiro campo na Ficha Técnica do modal
- Label `LABEL_ESTRUTURA['Governanca']` atualizado para `'Instância de Governança'`

**Arquivos:** `apps/indicadores/services/avaliacao_painel.py`, `static/css/avaliacao-painel.css`, `static/js/avaliacao-painel.js`, `templates/municipios/avaliacao-painel.html`

---

## 2026-06-10 — `ce03282`

### Docs — Datas preenchidas no histórico de design.md

- Tabela do histórico de alterações em `docs/design.md` com as datas corretas de todos os commits

**Arquivos:** `docs/design.md`

---

## 2026-06-10 — `2db2dfd`

### Docs — Documentação completa de design da plataforma

- Criado `docs/design.md` com histórico e decisões de design desde o primeiro commit
- Cobre: identidade visual, tipografia, design system, componentes globais, todas as páginas, responsividade, acessibilidade e melhorias de UX/UI

**Arquivos:** `docs/design.md`

---

## 2026-06-10 — `f8cb3e3`

### Fix — Scroll-to-top oculto em páginas de mapa

- Botão `.rb-scroll-top` ocultado com `display: none !important` nas páginas `body.mapa-page` e `body.np-body` para evitar conflito com a legenda do mapa no canto inferior direito

**Arquivos:** `static/css/components.css`

---

## 2026-06-10 — `5380679`

### Style — Logos parceiros no rodapé reduzidos para 44px

- `.rb-footer-logo { height: 72px → 44px; max-width: 150px → 110px }` para melhor harmonia com o restante do rodapé

**Arquivos:** `static/css/base.css`

---

## 2026-06-10 — `f4682bb`

### Feat — 23 melhorias de UX/UI em toda a plataforma

**Alta prioridade:**

- Tratamento de erros de API com feedback visual em Avaliação Painel e Painel Multinível
- Navegação por teclado ArrowLeft/Right/Home/End nos tab bars
- FAB some ao abrir sidebar no mobile (classe `body.mg-sidebar-open`)
- Remove delay de 350ms no fechamento da sidebar do mapa

**Média prioridade:**

- Empty state com ícone SVG clipboard e texto estruturado na Avaliação Painel
- Badge contador de filtros ativos no botão "Limpar filtros" do mapa
- Normalização de `stroke-width="2"` em todos os loaders SVG
- Botão scroll-to-top global (aparece após 400px de scroll)
- Fade suave (opacity 0.25 → 1) nos gráficos de Financiamento ao trocar filtros
- Opacidade dos ícones de tab inativo: 0.72 → 0.88

**Baixa prioridade:**

- Componentes `.rb-page-intro` e `.rb-empty-state` padronizados em `components.css`
- Persistência de filtros do mapa via localStorage (`mg-filtros`)
- Tooltips nativos (`title=""`) nos valores KPI do Painel Multinível

**Arquivos:** `static/js/avaliacao-painel.js`, `static/js/painel-multinivel.js`, `static/js/mapa-georreferenciado.js`, `static/js/financiamento-climatico.js`, `templates/municipios/avaliacao-painel.html`, `templates/municipios/mapa-georreferenciado.html`, `templates/municipios/painel-multinivel.html`, `base_templates/base.html`, `static/css/avaliacao-painel.css`, `static/css/painel-multinivel.css`, `static/css/mapa-georreferenciado.css`, `static/css/components.css`

---

## 2026-06-10 — `9ac604a`

### Feat — Design system completo: tokens.css + components.css

- Criado `static/css/tokens.css` com todos os design tokens (cores, gradientes, sombras, raios, transições) como CSS custom properties
- Criado `static/css/components.css` com classes reutilizáveis entre páginas usando multi-seletores (elimina CSS duplicado sem alterar HTML)
- `base.html` carrega `tokens.css` → `components.css` → `base.css` → CSS de página
- Removidas definições duplicadas de `.pm-panel-card`, `.ap-card`, `.pm-card-header`, `.ap-card-header`, `.pm-criteria-badge`, `.ap-ficha-btn` dos arquivos de página

**Arquivos:** `static/css/tokens.css` (novo), `static/css/components.css` (novo), `base_templates/base.html`, `static/css/painel-multinivel.css`, `static/css/avaliacao-painel.css`

---

## 2026-06-09 — `d82d7b6`

### Chore — Polimento profissional em toda a plataforma

- Meta tags Open Graph e Twitter Card em todas as páginas
- Favicon SVG + `<link rel="apple-touch-icon">` em `base.html`
- Ano do copyright dinâmico: `{% now "Y" %}` no rodapé
- Typo corrigido: "Inicio" → "Início" nos templates e nav
- `scroll-behavior: smooth` no seletor `html`
- `@media print` styles nos painéis (Painel Multinível e Avaliação)
- `robots.txt` servido via Django TemplateView
- Card "Ecossistema" (em breve): link morto substituído por `<span aria-disabled="true">` + badge "Em breve"
- `loading="lazy"` em imagens não críticas da landing

**Arquivos:** `base_templates/base.html`, `static/css/base.css`, `static/css/painel-multinivel.css`, `static/css/avaliacao-painel.css`, `templates/municipios/landing.html`, `setup/urls.py`

---

## 2026-06-08 — `55ef5ec`

### Feat — Acessibilidade WCAG 2.1 AA em toda a plataforma

- Skip link `<a href="#rb-main-content">` visível no foco em `base.html`
- `role="tablist"`, `role="tab"`, `role="tabpanel"` nos tab bars de Painel Multinível e Avaliação
- `aria-selected`, `aria-controls`, `aria-labelledby` atualizados dinamicamente ao trocar abas
- `aria-live="polite"` na área da tabela de avaliação
- Trap de foco no modal Ficha Técnica (Tab/Shift+Tab + Escape fecha o modal)
- `aria-hidden="true"` em todos os SVGs decorativos
- `alt=""` em ícones de tab (decorativos)
- `role="status"` em loaders e placeholders
- Contraste de todos os textos principais verificado (≥ 4.5:1)

**Arquivos:** `base_templates/base.html`, `templates/municipios/painel-multinivel.html`, `templates/municipios/avaliacao-painel.html`, `templates/municipios/mapa-georreferenciado.html`, `templates/municipios/nota-pais.html`, `static/js/avaliacao-painel.js`, `static/js/painel-multinivel.js`

---

## 2026-05-28 — `f4649e0`

### Style — Remove texturas e aplica cor sólida no header e rodapé

- Header e rodapé: `background: #1B3333` sólido (removida imagem `bg-header.png` e overlay)
- Fundo global: `background: #bdd6e0` sólido (removida imagem `bg-body.png`)
- Onda do footer: `fill: #bdd6e0` alinhado ao novo fundo

**Arquivos:** `static/css/base.css`, `base_templates/base.html`

---

## 2026-05-25 — `dc69471` / `f54ef12`

### Feat — Header reorganizado em 3 colunas, logo Radar Brasil adicionado

- Layout do header reestruturado: `[logo-radar] [título + subtítulo] [logo-FNP]` em 3 colunas
- Nav (`rb-main-nav`) movida para fora do wrapper do header
- Logo Radar Brasil (SVG) adicionado no canto esquerdo com link para a landing page
- Logo FNP harmonizada no canto direito com link externo para fnp.org.br

**Arquivos:** `base_templates/base.html`, `static/css/base.css`

---

## 2026-05-25 — `181ea3a` / `f104f2a` / `42e60f9` / `e1777cf`

### Fix — Mobile: rodapé, header e tabela de Financiamento

- Rodapé mobile: redesign completo em coluna única com logos e tipografia ajustadas
- Header mobile: logo Radar Brasil visível com layout harmônico 3 colunas
- Tabela de Financiamento Climático: layout de card no mobile (cada linha vira card com `data-label`)
- Financiamento Climático mobile: melhoria estética geral (dropdowns, gráficos)

**Arquivos:** `static/css/base.css`, `static/css/financiamento-climatico.css`, `templates/municipios/financiamento-climatico.html`

---

## 2026-05-22 — `46cc5a5`

### Chore — Design tokens iniciais + ferramentas de qualidade e CI

- Aliases semânticos adicionados ao `:root` em `base.css`: `--color-primary`, `--color-primary-dark`, `--color-text-*`, `--color-bg-*`, `--color-border-*`, `--font-*`, `--radius-*`, `--shadow-*`, `--transition-*`
- `.flake8` e `pyproject.toml` (Black + isort) configurados
- GitHub Actions CI configurado

**Arquivos:** `static/css/base.css`, `.flake8`, `pyproject.toml`, `.github/workflows/ci.yml`

---

## 2026-05-19 — `ab11c10`

### Feat — Landing page vira página inicial da aplicação (`/`)

- Rota `/` aponta para a landing page (antes apontava para `/inicio/`)
- Início (`/inicio/`) mantido como página de acesso rápido

**Arquivos:** `setup/urls.py`, `apps/indicadores/urls.py`

---

## 2026-05-18 — `6f1eb79` / `29af3dc` / `92234a3` / `f4a9faa` / `e9f6e87` / `cc127c2`

### Style — Landing page: bolinha verde pulsante e novas miniaturas dos cards

- Badge pill verde pulsante (CSS animation) nas seções Início e Metodologia
- Miniaturas dos cards da landing atualizadas com novas ilustrações SVG
- Fundo das miniaturas padronizado em branco com `object-fit: contain`
- Travessão decorativo removido do card hero

**Arquivos:** `static/css/landing.css`, `templates/municipios/landing.html`, `static/img/`

---

## [Não publicado] — 2026-05-21

### Padronização — Design tokens, qualidade de código e CI

**CSS Design Tokens** (`static/css/base.css`)

- Adicionados aliases semânticos ao `:root` existente: `--color-primary`, `--color-primary-dark`, `--color-primary-deep`, `--color-text-*`, `--color-bg-*`, `--color-border-*`, `--font-sans/display/ui`, `--radius-*`, `--shadow-*`, `--transition-*`, `--ease-*`
- As variáveis `--hdr-*` e `--bdy-*` existentes foram mantidas para compatibilidade retroativa

**Configuração de qualidade** (`.flake8`, `pyproject.toml`)

- `.flake8`: max-line-length 100, exclude migrations/.venv, per-file-ignores para arquivos gerados pelo Django
- `pyproject.toml`: configuração do Black (line-length 100, target Python 3.12) e isort
- Formatação Black aplicada em 17 arquivos Python (sem mudança de comportamento)
- Corrigida variável não usada `ente_col` em `financiamento_climatico.py`
- Corrigida linha longa em `painel_multinivel.py`
- Flake8 passa sem erros; Black passa sem reformatações

**Documentação de ambiente** (`.env.example`)

- Template com todas as variáveis necessárias e comentários em português

**Política de segurança** (`SECURITY.md`)

- Documento de divulgação responsável e tabela de configurações ativas em produção

**Guia de contribuição** (`CONTRIBUTING.md`)

- Fluxo Git completo (feature → next → main), padrão de commit, estrutura de arquivos, padrões de CSS/JS/Python

**GitHub Actions CI** (`.github/workflows/ci.yml`)

- Pipeline CI que roda em push para `next`/`main` e PRs para `next`
- Etapas: `flake8` → `black --check` → `pytest` (com SQLite em memória, sem PostgreSQL)

**Arquivos:** `static/css/base.css`, `.flake8`, `pyproject.toml`, `.env.example`, `SECURITY.md`, `CONTRIBUTING.md`, `.github/workflows/ci.yml`, `apps/indicadores/services/financiamento_climatico.py`, `apps/indicadores/services/painel_multinivel.py`

---

### Dev — Ferramentas de qualidade e suite de testes

- Criado `requirements-dev.txt` com `black`, `flake8`, `pytest-django`, `pytest-cov` — **não enviado ao Render**, apenas para uso local
- Criado `pytest.ini` apontando para `setup.settings`
- 13 testes em `apps/indicadores/tests.py` cobrindo todos os endpoints da API e páginas principais: status HTTP, formato JSON, validação de parâmetros, respostas padrão sem filtros, e blindagem contra injeção em parâmetros de query string
- Todos os 13 testes passam localmente em 13s

**Arquivos:** `requirements-dev.txt`, `pytest.ini`, `apps/indicadores/tests.py`

---

### Fix — Posicionamento dos labels de países no mapa Nota País

- Adicionado `LABEL_OVERRIDES` (~110 entradas) com coordenadas corretas para países problemáticos: territórios ultramarinos (França, Reino Unido, Dinamarca/Groenlândia, Noruega/Svalbard), arquipélagos (Filipinas, Indonésia, Japão), países compridos (Chile, Rússia), ilhas pequenas (Caribe, Oceania, África)
- Adicionada função `ringArea` (fórmula de Shoelace) para calcular área real de anéis poligonais
- Corrigida função `getCentroid`: MultiPolygon agora seleciona o polígono com **maior área** (`ringArea`) em vez de maior número de pontos — evita que países com muitas ilhas pequenas tenham o centróide na ilha errada
- `buildMap` agora usa `LABEL_OVERRIDES[iso] || getCentroid(feature)` tanto para países signatários (pin + label) quanto não-signatários (label)

**Arquivo:** `static/js/nota-pais.js`

---

## [Não publicado] — 2026-05-20

### Mobile UX — Filtros como bottom sheet com FAB flutuante (Mapas)

Padrão inspirado no projeto IFEM aplicado a **Mapa Georreferenciado** e **Nota País**:

- Mapa ocupa 100% da área disponível em mobile (sidebar removida do fluxo)
- Botão FAB circular flutuante (ícone de filtro) no canto inferior esquerdo do mapa
- Toque no FAB → painel desliza de baixo para cima (bottom sheet, `max-height: 78vh`)
- Drag handle visual (pill cinza) no topo do painel indica que é arrastável
- Backdrop semitransparente cobre o mapa; toque fora ou no botão X fecha o painel
- `document.body.style.overflow = 'hidden'` enquanto painel está aberto (previne scroll do body)
- Em ≤480px: intro text oculta para maximizar área do mapa; mapa ocupa 65-70vh

**Arquivos:** `static/css/mapa-georreferenciado.css`, `static/css/nota-pais.css`, `templates/municipios/mapa-georreferenciado.html`, `templates/municipios/nota-pais.html`

---

### Mobile UX — Abas com largura igual (flex:1) preenchendo a barra inteira

- Adicionado `flex: 1` em cada `li` das abas a ≤480px — abas ocupam largura igual e preenchem 100% da barra, eliminando o scroll horizontal (padrão nativo iOS/Android)
- Label abreviado ajustado de 9px para 9.5px para melhor legibilidade
- `overflow-x: visible` no card-header a ≤480px para cancelar o scroll ativado em 900px
- `width: 100%` no button para que o clique funcione em toda a área da aba

**Arquivos:** `static/css/painel-multinivel.css`, `static/css/avaliacao-painel.css`

---

### Mobile UX — Abas com ícone + label abreviado (padrão iOS/Android)

- Substituído layout de ícone-somente a ≤480px por coluna ícone+label nas páginas **Painel Multinível** e **Avaliação Painel Multinível**
- Adicionado atributo `data-short` nos `<span>` das abas com versões abreviadas: "Govern.", "Políticas", "Programas", "Financ."
- CSS usa `font-size: 0` no span + `::after { content: attr(data-short); font-size: 9px }` para exibir o label abreviado sem duplicar markup
- Botão reestruturado com `flex-direction: column; gap: 3px` — segue padrão de tab bar nativo mobile
- Cor do label herda da cor do botão (inativo: teal translúcido; ativo: navy escuro)

**Arquivos:** `static/css/painel-multinivel.css`, `static/css/avaliacao-painel.css`, `templates/municipios/painel-multinivel.html`, `templates/municipios/avaliacao-painel.html`

---

## [Não publicado] — 2026-05-19

### Security Hardening — Auditoria OWASP aplicada

- **SECRET_KEY**: sem valor padrão em produção — levanta `ImproperlyConfigured` se ausente
- **DEBUG**: forçado `False` quando `ENV=production`, independente da variável `DEBUG`
- **ALLOWED_HOSTS**: removido wildcard `*`; fallback para `localhost` apenas em dev; em produção exige configuração explícita
- **Headers HTTP**: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `XSS-Protection`, `Referrer-Policy: strict-origin-when-cross-origin`
- **HTTPS em produção**: HSTS 1 ano + `includeSubDomains` + `preload`, `SECURE_SSL_REDIRECT`, `SECURE_PROXY_SSL_HEADER` para proxy do Render
- **Cookies seguros**: `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`, `SESSION_COOKIE_HTTPONLY`, `CSRF_COOKIE_HTTPONLY` em produção
- **Logging estruturado**: exceções internas logadas com `logger.exception()`; respostas de erro retornam mensagem genérica (sem expor stack trace ao cliente)
- **Validação de input**: parâmetro `?eixo=` validado contra whitelist `_EIXOS_VALIDOS` antes de consultar serviços
- **REST Framework**: `DEFAULT_PERMISSION_CLASSES` definido explicitamente como `AllowAny`

**Arquivos:** `setup/settings.py`, `apps/indicadores/views.py`

---

## [Não publicado] — 2026-05-18

### Nota País — Print exibe apenas países signatários

- `imprimirMapa()` agora oculta temporariamente todos os labels de países não-signatários (`np-country-label--minor`) antes de capturar o canvas via html2canvas
- Após a captura (sucesso ou erro), os labels são restaurados automaticamente no `finally`
- Adicionado campo `signatory: true/false` em cada item do array `labelMarkers` durante `buildMap()` para diferenciar signatários de não-signatários sem varredura de DOM

**Arquivos:** `static/js/nota-pais.js`

---

## [Não publicado] — 2026-05-15

### Mapa Georreferenciado — Filtro cascata Região → Estado

- Adicionado mapeamento fixo `REGIAO_UFS` no JS: Norte, Nordeste, Centro-Oeste, Sudeste, Sul com suas respectivas siglas de UF
- Adicionada variável `allUfOptions` para guardar todas as opções de estado após o primeiro carregamento
- Nova função `atualizarEstadosPorRegiao(regiao)`: reconstrói o select de Estado exibindo apenas os estados da região selecionada; ao limpar a região restaura todos os estados
- Listener do select `#mg-f-regiao` atualizado para chamar `atualizarEstadosPorRegiao` antes de filtrar
- `limparFiltros()` atualizado para restaurar todos os estados via `atualizarEstadosPorRegiao("")`

**Arquivos:** `static/js/mapa-georreferenciado.js`

---

## 2026-05-15 — `0816524`

### Redesign Metodologia + legibilidade Nota País + link Mapa na Landing

- Metodologia: hero reformulado com badge pill, `h1` em `#1a2e3a` com `<em>` em `#356073`, layout grid 2 colunas `1fr 400px`
- Metodologia: cards de passo com glassmorphism (`rgba(255,255,255,.72)`, backdrop-filter), cabeçalho com gradiente escuro
- Metodologia: animações de entrada (hero translateX, seções translateY staggered, count-up nos KPIs)
- Nota País: labels de países não-signatários: opacidade elevada de `.48` → `.80`, tamanho `6px` → `7px`, peso `500` → `600`
- Nota País: labels principais: opacidade `.72` → `.90`, text-shadow reforçado (tripla camada)
- Landing: botão "Explorar mapa" do Card 03 agora aponta para `{% url 'indicadores:mapa_georreferenciado' %}`

**Arquivos:** `static/css/metodologia.css`, `templates/municipios/metodologia.html`, `static/css/nota-pais.css`, `templates/municipios/landing.html`

---

## 2026-05-14 — `e0565ff`

### Redesign visual global — background azul claro, header/rodapé verde escuro, menu branco

- `body.rb-body` agora usa `background: #bdd6e0` em vez de `bg-body.png` em todos os arquivos
- Painel Multinível (`inicio.css`, `painel-multinivel.css`), Avaliação Painel (`avaliacao-painel.css`) e Linha do Tempo (`linha-do-tempo.css`) atualizados com o novo background
- Menu de navegação: `background: #ffffff` (era glassmorphism com backdrop-filter)
- Header e footer: `background-color: #061e1b` com overlay escuro sobre `bg-header.png`
- Logo: `filter: brightness(0) invert(1); opacity: 0.85` para adaptar ao header escuro
- Onda do footer: `fill: #bdd6e0` para combinar com o fundo da página
- Landing page: `body.lp-body { background: #bdd6e0 }` e onda do footer atualizada

**Arquivos:** `static/css/base.css`, `base_templates/base.html`, `static/css/landing.css`, `static/css/inicio.css`, `static/css/painel-multinivel.css`, `static/css/avaliacao-painel.css`, `static/css/linha-do-tempo.css`

---

## 2026-05-14 — `b55d2a2`

### Redesign visual global — glassmorphism e ajustes de UX

- Ícones das imagens `-land.png` adicionados nos cards da landing (computadores, painel, mapa, ecossistema, agenda)
- Cards da landing: container de imagem com `120×90px`, `border-radius: 12px`, fundo glass (`rgba(255,255,255,.80)`), `object-fit: contain`
- Fundo global alterado para `#bdd6e0` (azul claro) em substituição ao `bg-body.png`

**Arquivos:** `templates/municipios/landing.html`, `static/css/landing.css`

---

## 2026-05-13 — `df07405`

### Filtros do popup no Mapa + ícone câmera nos botões + labels no Painel Multinível

- Popup do mapa: filtros de eixo, modalidade e estágio adicionados diretamente no popup de cada município
- Botões de ação: ícone de câmera (`📷`) adicionado no botão Print Mapa
- Painel Multinível: labels e ajustes visuais nos gráficos

**Arquivos:** `static/js/mapa-georreferenciado.js`, `templates/municipios/mapa-georreferenciado.html`

---

## 2026-05-13 — `c37f7f3`

### Filtro de região no Mapa + refatoração gráficos de Financiamento + melhorias visuais

- Mapa Georreferenciado: filtro de Região adicionado ao sidebar (select `#mg-f-regiao`)
- Mapa: filtragem por região via campo `regiao` no GeoJSON
- Financiamento Climático: refatoração dos três gráficos (setor, origem, ente) com melhoria de legibilidade
- Melhorias visuais gerais de alinhamento e espaçamento

**Arquivos:** `static/js/mapa-georreferenciado.js`, `templates/municipios/mapa-georreferenciado.html`, `static/js/financiamento-climatico.js`

---

## 2026-05-12 — `288fa4f`

### Legenda interativa no gráfico Origem dos Recursos

- Gráfico de Origem dos Recursos: legenda clicável que mostra/oculta barras individualmente
- Scroll automático quando há muitos itens (`max-height: 280px` no container)

**Arquivos:** `static/js/financiamento-climatico.js`

---

## 2026-05-12 — `d4dd9bd`

### Página Nota País + ajustes Financiamento Climático + padronização do header

- Implementação completa da página Nota País com mapa-múndi Leaflet
- Países CHAMP Signatários coloridos por continente com pinos vermelhos e labels
- Filtro de região funcional (Américas, Europa, África, Ásia, Oceania)
- KPI strip com 4 métricas estáticas
- Tooltip especial amarelo para o Brasil (Nível 3,0)
- Labels dos oceanos em itálico azul semi-transparente
- Labels de países não-signatários em texto menor

**Arquivos:** `templates/municipios/nota-pais.html`, `static/css/nota-pais.css`, `static/js/nota-pais.js`, `apps/indicadores/views.py`, `apps/indicadores/urls.py`

---

## 2026-05-12 — `788d560`

### Página Financiamento Climático com gráficos, filtros e tabela paginada

- Implementação completa: MultiSelect dropdowns, três gráficos Plotly (setor, origem, ente federado)
- Tabela paginada (10 por página) com exportação CSV + BOM UTF-8
- Serviço Python de leitura do Google Sheets com cache de 30 min

**Arquivos:** `templates/municipios/financiamento-climatico.html`, `static/css/financiamento-climatico.css`, `static/js/financiamento-climatico.js`, `apps/indicadores/services/financiamento_climatico.py`

---

## 2026-05-11 — `bf8f74d`

### Botão limpar município + legenda adaptável + tiles OSM pt-br

- Campo de busca de município: botão `×` de limpar exibido condicionalmente
- Legenda do mapa adaptada ao estado do toggle "sem financiamento"
- Tiles do mapa: provider OpenStreetMap em português do Brasil

**Arquivos:** `static/js/mapa-georreferenciado.js`, `templates/municipios/mapa-georreferenciado.html`

---

## 2026-05-11 — `4f661d9`

### Mapa em português + toggle sem financiamento + ajustes visuais

- Toggle "Exibir sem financiamento" implementado (exibe municípios sem financiamento em laranja-vermelho)
- Mapa com tiles em português do Brasil

**Arquivos:** `static/js/mapa-georreferenciado.js`

---

## 2026-05-11 — `cfae653`

### Redesign do popup do Mapa Georreferenciado

- Popup reformulado com informações completas do município: nome, UF, região, porte, eixos e valores
- Layout visual aprimorado com tipografia clara e separação de seções

**Arquivos:** `static/js/mapa-georreferenciado.js`, `static/css/mapa-georreferenciado.css`

---

## 2026-05-08 — `557d16d`

### Redesign cards da página Início + estilos da Metodologia

- Cards da página Início redesenhados com visual glassmorphism alinhado à Metodologia

**Arquivos:** `static/css/inicio.css`, `templates/municipios/inicio.html`

---

## 2026-05-08 — `b564640`

### Filtros Financiamento e Porte Populacional + painel de totais no Mapa

- Select de Financiamento (eixo) e Porte Populacional adicionados ao sidebar do mapa
- Painel de totais exibido sobre o mapa: valor total estimado e contagem de municípios filtrados

**Arquivos:** `static/js/mapa-georreferenciado.js`, `templates/municipios/mapa-georreferenciado.html`, `static/css/mapa-georreferenciado.css`

---

## 2026-05-07 — `03c178f`

### Implementação da página Mapa Georreferenciado

- Página completa com Leaflet.js, marcadores circulares por município, sidebar de filtros
- Filtros: eixo, modalidade, estágio, executor, UF, município (texto livre)
- Overlay GeoJSON simplificado do Brasil
- Popup com detalhes do município ao clicar no marcador
- Botões: Limpar filtros, Baixar CSV, Print Mapa (html2canvas)

**Arquivos:** `templates/municipios/mapa-georreferenciado.html`, `static/css/mapa-georreferenciado.css`, `static/js/mapa-georreferenciado.js`, `apps/indicadores/views.py`, `apps/indicadores/urls.py`, `apps/indicadores/services/mapa_georreferenciado.py`

---

## 2026-05-07 — `51b9b82`

### Página Linha do Tempo + botões PDF e Linha do Tempo na Ficha Técnica

- Implementação da página Linha do Tempo com eventos cronológicos
- Ficha Técnica do modal de avaliação: botões PDF e navegação para Linha do Tempo adicionados

**Arquivos:** `templates/municipios/linha-do-tempo.html`, `static/css/linha-do-tempo.css`, `static/js/avaliacao-painel.js`

---

## 2026-05-06 — `bec297a`

### Contraste dos rótulos na Ficha Técnica do modal de avaliação

- Rótulos da ficha técnica: contraste elevado para maior legibilidade

**Arquivos:** `static/css/avaliacao-painel.css`

---

## 2026-05-06 — `4d9a97e`

### Botão Critérios e Parâmetros redireciona para aba correta

- Clique no botão "Critérios e Parâmetros" abre o Painel Multinível na aba correta via query param `?eixo=`

**Arquivos:** `static/js/avaliacao-painel.js`

---

## 2026-05-05 — `b283ffa`

### Implementação da página Avaliação Painel Multinível

- Página completa com 4 abas de eixo (Governança, Políticas e Planos, Programas, Linhas de Financiamento)
- Filtros em cascata: Setor → Estrutura
- Tabela de avaliação com colunas de critério, pontuação e nível
- Modal de Ficha Técnica com detalhes completos de cada estrutura avaliada
- Botões de PDF, Linha do Tempo e navegação para Painel Multinível

**Arquivos:** `templates/municipios/avaliacao-painel.html`, `static/css/avaliacao-painel.css`, `static/js/avaliacao-painel.js`, `apps/indicadores/views.py`, `apps/indicadores/urls.py`

---

## 2026-05-05 — `52bb8b1` / `0b1f5e9`

### Alinhamento visual de Painel Multinível e Início à Metodologia

- Painel Multinível e página Início alinhados ao padrão visual da Metodologia (glassmorphism, cores)

**Arquivos:** `static/css/painel-multinivel.css`, `static/css/inicio.css`

---

## 2026-05-05 — `ac394c4`

### Fix: seleção de aba no Painel Multinível por query param

- Corrigida a lógica de ativação de aba quando a URL contém `?eixo=`

**Arquivos:** `static/js/painel-multinivel.js`

---

## 2026-05-04 — `091f596`

### Redesign da página Metodologia com glassmorphism e hero zone

- Metodologia: hero zone com imagem de fundo, badge, título em destaque
- Cards de passo com estilo glassmorphism
- Estágio visual alinhado ao resto do projeto

**Arquivos:** `static/css/metodologia.css`, `templates/municipios/metodologia.html`

---

## 2026-04-30 — `9874dbb`

### Fix: espaçamento acima do header

- Corrigido espaço excessivo entre o topo da janela e o header em todas as páginas

**Arquivos:** `static/css/base.css`

---

## 2026-04-24 — `41c5600`

### Implementação do Painel Multinível com dados do Google Sheets e Chart.js

- Painel Multinível: 4 abas de eixo, gráfico de barras horizontais empilhadas (Chart.js)
- Plugin `barLabels` customizado para exibir valores dentro das barras
- Integração com API Django que lê dados do Google Sheets
- Filtros de UF e Município

**Arquivos:** `templates/municipios/painel-multinivel.html`, `static/css/painel-multinivel.css`, `static/js/painel-multinivel.js`, `apps/indicadores/services/painel_multinivel.py`

---

## 2026-04-24 — `9a7fa06`

### Padronização do header e barra de menu em todas as páginas

- Header e barra de navegação padronizados: altura, cores, logo e links consistentes em todas as páginas

**Arquivos:** `static/css/base.css`, `base_templates/base.html`

---

## 2026-04-22 — `5eecb76`

### Estrutura base: Painel Multinível, Metodologia, Landing e Google Sheets

- Estrutura inicial das páginas Painel Multinível, Metodologia e Landing
- Configuração da integração com Google Sheets (Service Account, `gspread`)

**Arquivos:** `apps/indicadores/services/`, `base_templates/base.html`, `templates/municipios/`

---

## 2026-04-22 — `c70ad94`

### Implementação da página de Metodologia com cards e ícones SVG

- Metodologia: cards explicativos com ícones SVG, layout responsivo

**Arquivos:** `templates/municipios/metodologia.html`, `static/css/metodologia.css`

---

## 2026-04-15 — `0184cea`

### Implementação do layout da página Início

- Página Início implementada com os cards de navegação para cada seção do Radar Brasil

**Arquivos:** `templates/municipios/inicio.html`, `static/css/inicio.css`

---

## 2026-04-14 — `9f16467`

### Primeiro commit do projeto Radar Brasil

- Estrutura inicial do projeto Django
- Configuração do ambiente, apps, URLs e templates base

**Arquivos:** todos os arquivos de estrutura do projeto
