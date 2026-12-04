/* Mapa Georreferenciado – Radar Brasil */
/* global L */

const COR_FINANCIAMENTO     = "#264584"; // Azul – tem financiamento
const COR_SEM_FINANCIAMENTO = "#F4511E"; // Laranja-vermelho – sem financiamento

// Limites aproximados do Brasil
const BR_BOUNDS = L.latLngBounds(
    L.latLng(-35.0, -74.0),
    L.latLng(5.5,  -28.5)
);

// Mapeamento fixo região → siglas de UF
const REGIAO_UFS = {
    "Norte":        ["AC", "AM", "AP", "PA", "RO", "RR", "TO"],
    "Nordeste":     ["AL", "BA", "CE", "MA", "PB", "PE", "PI", "RN", "SE"],
    "Centro-Oeste": ["DF", "GO", "MS", "MT"],
    "Sudeste":      ["ES", "MG", "RJ", "SP"],
    "Sul":          ["PR", "RS", "SC"],
};

let map, allFeatures = [], markerLayer, canvasRenderer;
let activeFilters = {};
let allUfOptions = [];

// ── Card overlay (mobile <=900px) ──────────────────────────────
function _isMobile() { return window.innerWidth <= 900; }

// Dispara evento que fecha a sidebar no mobile (handler no template)
function _closeSidebarMobile() {
    if (_isMobile()) document.dispatchEvent(new CustomEvent('mg:filter-selected'));
}

// ── Autocomplete de município ───────────────────────────────────
let _munSugEl = null;
let _munSugActive = -1;

function _normStr(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function _getSuggestions(query) {
    if (!query || query.length < 2 || !allFeatures.length) return [];
    const q = _normStr(query);

    // Lê filtros ativos — replica o critério de filtrar() para que as sugestões
    // sejam consistentes com o que aparece no mapa (ex: UF=AM → só cidades do AM)
    const uf         = document.getElementById("mg-f-uf")?.value         || "";
    const regiao     = document.getElementById("mg-f-regiao")?.value     || "";
    const porte      = document.getElementById("mg-f-porte")?.value      || "";
    const eixo       = document.getElementById("mg-f-eixo")?.value       || "";
    const modalidade = document.getElementById("mg-f-modalidade")?.value || "";
    const estagio    = document.getElementById("mg-f-estagio")?.value    || "";
    const executor   = document.getElementById("mg-f-executor")?.value   || "";
    const exibirSemFin = document.getElementById("mg-f-sem-financiamento")?.checked || false;
    const filtroFin  = eixo || modalidade || estagio || executor;

    const seen = new Set();
    const starts = [], contains = [];

    for (const feat of allFeatures) {
        const p = feat.properties;
        const name = p.municipio || '';
        if (!name || seen.has(name)) continue;

        // Mesma lógica de filtrar(): sem financiamento → oculto por padrão
        if (!p.tem_financiamento) {
            if (!exibirSemFin || filtroFin) continue;
        }
        if (uf         && p.uf     !== uf)     continue;
        if (regiao     && p.regiao !== regiao) continue;
        if (porte      && p.porte  !== porte)  continue;
        if (eixo       && !(p.eixos       || []).includes(eixo))       continue;
        if (modalidade && !(p.modalidades || []).includes(modalidade)) continue;
        if (estagio    && !(p.estagios    || []).includes(estagio))    continue;
        if (executor   && !(p.executores  || []).includes(executor))   continue;

        const n = _normStr(name);
        if (n.startsWith(q))    { seen.add(name); starts.push({ municipio: name, uf: p.uf || '' }); }
        else if (n.includes(q)) { seen.add(name); contains.push({ municipio: name, uf: p.uf || '' }); }
        if (starts.length + contains.length >= 12) break;
    }
    return [...starts, ...contains].slice(0, 8);
}

function _renderSuggestions(query) {
    const input = document.getElementById('mg-f-municipio');
    if (!input) return;
    if (!_munSugEl) {
        _munSugEl = document.createElement('div');
        _munSugEl.className = 'mg-mun-suggestions';
        input.parentNode.appendChild(_munSugEl);
    }
    const items = _getSuggestions(query);
    if (!items.length || !query) { _hideSuggestions(); return; }
    _munSugActive = -1;
    _munSugEl.innerHTML = items.map(s =>
        `<div class="mg-mun-suggestion-item" data-mun="${_esc(s.municipio)}">
            ${_esc(s.municipio)}<span class="mg-mun-suggestion-uf">— ${_esc(s.uf)}</span>
        </div>`
    ).join('');
    _munSugEl.style.display = 'block';
    _munSugEl.querySelectorAll('.mg-mun-suggestion-item').forEach(el => {
        el.addEventListener('mousedown', function (e) {
            e.preventDefault();
            _selectSuggestion(this.dataset.mun);
        });
    });
}

function _hideSuggestions() {
    if (_munSugEl) _munSugEl.style.display = 'none';
    _munSugActive = -1;
}

function _selectSuggestion(municipio) {
    const input = document.getElementById('mg-f-municipio');
    const clear = document.getElementById('mg-f-municipio-clear');
    if (!input) return;
    input.value = municipio;
    if (clear) clear.hidden = false;
    _hideSuggestions();
    filtrar();
    _closeSidebarMobile();
}

function _moveSugActive(dir) {
    if (!_munSugEl || _munSugEl.style.display === 'none') return;
    const items = _munSugEl.querySelectorAll('.mg-mun-suggestion-item');
    if (!items.length) return;
    items[_munSugActive]?.classList.remove('mg-sug-active');
    _munSugActive = Math.max(-1, Math.min(items.length - 1, _munSugActive + dir));
    if (_munSugActive >= 0) items[_munSugActive]?.classList.add('mg-sug-active');
}

function _openSheet(html) {
    const sheet    = document.getElementById('mg-sheet');
    const body     = document.getElementById('mg-sheet-body');
    const backdrop = document.getElementById('mg-sheet-backdrop');
    if (!sheet) return;
    body.innerHTML = html;
    sheet.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    backdrop.classList.add('is-open');
}

function _closeSheet() {
    const sheet    = document.getElementById('mg-sheet');
    const backdrop = document.getElementById('mg-sheet-backdrop');
    if (!sheet) return;
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    backdrop.classList.remove('is-open');
}

document.addEventListener('DOMContentLoaded', function () {
    const closeBtn = document.getElementById('mg-sheet-close');
    const backdrop = document.getElementById('mg-sheet-backdrop');
    if (closeBtn) closeBtn.addEventListener('click', _closeSheet);
    if (backdrop) backdrop.addEventListener('click', _closeSheet);
});

// ── Fronteiras mundiais (Natural Earth) — mesma fonte do Nível País,
// pra mostrar os países vizinhos e não só o Brasil isolado num vazio branco.
const GEOJSON_URL =
    "https://cdn.jsdelivr.net/gh/martynafford/natural-earth-geojson@master/110m/cultural/ne_110m_admin_0_countries.json";

function _getIso(props) {
    const iso = props.ISO_A3 || props.ADM0_A3 || props.iso_a3 || "";
    return (iso === "-99" || iso === "") ? "" : iso;
}

// ── Inicializa o mapa ──────────────────────────────────────────
function initMap() {
    map = L.map("mg-map", {
        center: [-14.2, -51.9],
        zoom: 4,
        minZoom: 4,
        maxZoom: 14,
        zoomControl: true,
    });

    // Sem tile raster de terceiro (OSM/CARTO): nenhum dos dois da branco/cinza exatos, e o
    // CARTO ja quebrou uma vez exigindo API key. Mesma abordagem do Nivel Pais — GeoJSON
    // mundial vetorial com cor exata: fundo do container branco (ver #mg-map em
    // mapa-georreferenciado.css) = "mar", paises vizinhos preenchidos solido cinza
    // (da o contexto/delimitacao), Brasil como veu translucido navy — mais escuro que
    // o cinza dos vizinhos (fillOpacity 0.45, nao os 0.22 originais de quando havia
    // tiles OSM por baixo: sobre fundo branco solido 0.22 ficava claro demais e quase
    // imperceptivel, pedido do usuario foi deixar o veu bem visivel) — pra nao competir
    // visualmente com as bolinhas navy solidas dos marcadores.
    //
    // Pane exclusivo para os paises (abaixo dos marcadores z=400). Canvas renderer evita o
    // deslocamento no html2canvas: SVG paths sofrem do bug de translate3d herdado do
    // .leaflet-map-pane; canvas e capturado corretamente.
    map.createPane('brasilPane').style.zIndex = 210;
    const brasilRenderer = L.canvas({ pane: 'brasilPane', padding: 0.5 });
    fetch(GEOJSON_URL)
        .then(r => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
        })
        .then(data => {
            L.geoJSON(data, {
                pane:        'brasilPane',
                renderer:    brasilRenderer,
                interactive: false,
                style: feature => {
                    const isBrazil = _getIso(feature.properties) === "BRA";
                    return isBrazil
                        ? { fillColor: '#264584', fillOpacity: 0.45, color: '#264584', weight: 1.5, opacity: 0.75 }
                        : { fillColor: '#B0BCC8', fillOpacity: 1,    color: '#ffffff', weight: 1.2, opacity: 1 };
                },
            }).addTo(map);
        })
        .catch(err => console.error("[Mapa Georreferenciado] Erro ao carregar GeoJSON:", err));

    canvasRenderer = L.canvas({ padding: 0.5 });
    markerLayer = L.featureGroup().addTo(map);

    // Clique no mapa fora de marker fecha o sheet
    map.on('click', _closeSheet);

    // ── Centraliza o popup ao clicar num município ────────────────
    map.on('popupopen', function (e) {
        requestAnimationFrame(function () {
            const latlng   = e.popup.getLatLng();
            const el       = e.popup.getElement();
            const mapSize  = map.getSize();
            const markerPx = map.latLngToContainerPoint(latlng);

            // Altura real do popup (+24px para a ponta e margem de segurança)
            const popupH  = el ? el.offsetHeight + 24 : 200;

            // Alvo vertical: marker fica na posição que coloca o popup centrado
            // (capped em 75% da altura para não empurrar o marker fora da tela)
            const targetY = Math.min(mapSize.y * 0.75, mapSize.y / 2 + popupH / 2);

            // Alvo horizontal: centro da área do mapa
            const targetX = mapSize.x / 2;

            map.panBy(
                [markerPx.x - targetX, markerPx.y - targetY],
                { animate: true, duration: 0.45 }
            );
        });
    });
}

// ── Carrega filtros e popula selects ──────────────────────────
async function carregarFiltros() {
    try {
        const resp = await fetch("/indicadores/api/mapa/filtros/");
        const data = await resp.json();

        const t = RBi18n.t;
        populateSelect("mg-f-eixo",       data.eixos,       t("Todos"));
        populateSelect("mg-f-modalidade", data.modalidades,  t("Todas as Modalidades"));
        populateSelect("mg-f-estagio",    data.estagios,     t("Todos os Estágios"));
        populateSelect("mg-f-executor",   data.executores,   t("Todos os Executores"));
        populateSelect("mg-f-regiao",     data.regioes,      t("Todas as Regiões"));
        populateSelect("mg-f-uf",         data.ufs,          t("Todos os Estados"));

        const ufSel = document.getElementById("mg-f-uf");
        allUfOptions = Array.from(ufSel.options).slice(1).map(o => ({ value: o.value, text: o.textContent }));

        buildLegend();
    } catch (e) {
        console.error("Erro filtros:", e);
    }
}

function populateSelect(id, items, placeholder) {
    const sel = document.getElementById(id);
    if (!sel) return;
    sel.innerHTML = `<option value="">${placeholder}</option>`;
    (items || []).forEach(v => {
        const opt = document.createElement("option");
        opt.value = v; opt.textContent = v;
        sel.appendChild(opt);
    });
}

// ── Carrega dados do mapa ──────────────────────────────────────
async function carregarDados() {
    mostrarLoader(true);
    try {
        const resp = await fetch("/indicadores/api/mapa/dados/");
        const geo  = await resp.json();
        allFeatures = (geo.features || []);
        filtrar();
    } catch (e) {
        console.error("Erro dados mapa:", e);
    } finally {
        mostrarLoader(false);
    }
}

// Raio por porte populacional (replica R: rescale(populacao, to = c(5, 25)))
function _radiusByPorte(porte) {
    if (porte === "Capital")        return 20;
    if (porte === "Acima de 80mil") return 11;
    return 5;  // Abaixo de 80mil ou desconhecido
}

// ── Renderiza marcadores no mapa ───────────────────────────────
function renderMarkers(features, fitBounds) {
    markerLayer.clearLayers();

    // Sem financiamento renderiza primeiro (embaixo); com financiamento por último (em cima)
    const sorted = [...features].sort((a, b) =>
        (a.properties.tem_financiamento ? 1 : 0) - (b.properties.tem_financiamento ? 1 : 0)
    );

    sorted.forEach(feat => {
        const p   = feat.properties;
        const cor = p.tem_financiamento ? COR_FINANCIAMENTO : COR_SEM_FINANCIAMENTO;
        const [lng, lat] = feat.geometry.coordinates;

        const marker = L.circleMarker([lat, lng], {
            renderer:    canvasRenderer,
            radius:      _radiusByPorte(p.porte),
            fillColor:   cor,
            color:       "#ffffff",
            weight:      1,
            fillOpacity: 0.90,
            opacity:     1,
        });

        if (_isMobile()) {
            marker.on('click', function (e) {
                L.DomEvent.stopPropagation(e);
                _openSheet(buildPopup(p));
            });
        } else {
            marker.bindPopup(buildPopup(p), {
                maxWidth: 400,
                minWidth: 320,
                autoPanPaddingTopLeft:     L.point(20, 80),
                autoPanPaddingBottomRight: L.point(20, 20),
            });
        }
        markerLayer.addLayer(marker);
    });

    atualizarStats(features);

    if (fitBounds && features.length > 0 && markerLayer.getLayers().length > 0) {
        try {
            map.fitBounds(markerLayer.getBounds().pad(0.3), { maxZoom: 10 });
        } catch (_) {}
    }
}

function _svgIcon(path) {
    return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
}
const _IC = {
    porte:  _svgIcon('<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>'),
    perfil: _svgIcon('<circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/>'),
    emp:    _svgIcon('<rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>'),
    valor:  _svgIcon('<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>'),
    exec:   _svgIcon('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>'),
    regiao: _svgIcon('<circle cx="12" cy="12" r="10"/><polyline points="2 12 12 12 17 17"/>'),
};

// Texto vindo das planilhas (via API): sempre escapado antes de entrar em innerHTML/popup
function _esc(s) {
    return String(s ?? "")
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function _fmtValor(est) {
    if (!est || est <= 0) return "—";
    return `R$ ${Number(est).toLocaleString("pt-BR")}`;
}

function buildPopup(p) {
    const fmt = v => (v && v !== "nan") ? _esc(v) : "—";

    const t = RBi18n.t;
    if (!p.tem_financiamento) {
        return `
        <div class="mg-popup">
          <div class="mg-popup-header">
            <h4>${fmt(p.municipio)}<span class="mg-popup-uf"> — ${fmt(p.uf)}</span></h4>
            <span class="mg-popup-status-tag mg-popup-status-no">${t("Sem Financiamento")}</span>
          </div>
          <div class="mg-popup-body">
            <div class="mg-popup-row">
              <span class="mg-popup-icon">${_IC.porte}</span>
              <span class="mg-popup-lbl">${t("Porte Populacional")}</span>
              <span class="mg-popup-val">${t(fmt(p.porte))}</span>
            </div>
            ${p.populacao ? `
            <div class="mg-popup-row">
              <span class="mg-popup-icon">${_IC.perfil}</span>
              <span class="mg-popup-lbl">${t("População")}</span>
              <span class="mg-popup-val">${Number(p.populacao).toLocaleString("pt-BR")}</span>
            </div>` : ""}
            <div class="mg-popup-row">
              <span class="mg-popup-icon">${_IC.regiao}</span>
              <span class="mg-popup-lbl">${t("Região")}</span>
              <span class="mg-popup-val">${t(fmt(p.regiao))}</span>
            </div>
          </div>
        </div>`;
    }

    const programas = (p.programas || []).filter(prog => {
        if (activeFilters.estagio    && prog.estagio    !== activeFilters.estagio)    return false;
        if (activeFilters.executor   && prog.executor   !== activeFilters.executor)   return false;
        if (activeFilters.modalidade && prog.modalidade !== activeFilters.modalidade) return false;
        if (activeFilters.eixo       && prog.eixo       !== activeFilters.eixo)       return false;
        return true;
    });
    const nProg = programas.length || p.n_programas || 1;

    const progsHtml = programas.map((prog, i) => {
        const pct = Math.min(Number(prog.percentual) || 0, 100);
        const nome = (prog.empreendimento && prog.empreendimento !== "nan")
            ? _esc(prog.empreendimento) : "—";
        const estagio = (prog.estagio && prog.estagio !== "nan") ? _esc(prog.estagio) : "";
        return `
        <div class="mg-popup-prog-item${i > 0 ? " mg-popup-prog-item--sep" : ""}">
          <div class="mg-popup-prog-name">${nome}</div>
          <div class="mg-popup-prog-meta">
            ${estagio ? `<span class="mg-popup-status-tag mg-popup-status-yes">${estagio}</span>` : ""}
            <span class="mg-popup-prog-valor">${_fmtValor(prog.estimativa)}</span>
          </div>
          <div class="mg-popup-exec-wrap">
            <span class="mg-popup-prog-track">
              <span class="mg-popup-prog-fill" style="width:${pct}%"></span>
            </span>
            <span class="mg-popup-pct">${pct}%</span>
          </div>
        </div>`;
    }).join("");

    const countLabel = nProg === 1
        ? `1 ${t("programa de investimento")}`
        : `${nProg} ${t("programas de investimento")}`;

    const estimativaTotal = p.estimativa_total > 0 ? _fmtValor(p.estimativa_total) : "—";

    return `
    <div class="mg-popup">
      <div class="mg-popup-header">
        <h4>${fmt(p.municipio)}<span class="mg-popup-uf"> — ${fmt(p.uf)}</span></h4>
        <span class="mg-popup-count-badge">${countLabel}</span>
      </div>
      <div class="mg-popup-body">
        <div class="mg-popup-row">
          <span class="mg-popup-icon">${_IC.porte}</span>
          <span class="mg-popup-lbl">${t("Porte Populacional")}</span>
          <span class="mg-popup-val">${t(fmt(p.porte))}</span>
        </div>
        ${p.populacao ? `
        <div class="mg-popup-row">
          <span class="mg-popup-icon">${_IC.perfil}</span>
          <span class="mg-popup-lbl">${t("População")}</span>
          <span class="mg-popup-val">${Number(p.populacao).toLocaleString("pt-BR")}</span>
        </div>` : ""}
        ${p.perfil ? `
        <div class="mg-popup-row">
          <span class="mg-popup-icon">${_IC.emp}</span>
          <span class="mg-popup-lbl">${t("Perfil Investimento")}</span>
          <span class="mg-popup-val">${t(fmt(p.perfil))}</span>
        </div>` : ""}
        <div class="mg-popup-row">
          <span class="mg-popup-icon">${_IC.valor}</span>
          <span class="mg-popup-lbl">${t("Estimativa Total")}</span>
          <span class="mg-popup-val">${estimativaTotal}</span>
        </div>
        <div class="mg-popup-progs${programas.length > 3 ? " mg-popup-progs--scroll" : ""}">
          ${progsHtml}
        </div>
      </div>
    </div>`;
}

// ── Filtros client-side ────────────────────────────────────────
function filtrar() {
    const eixo         = document.getElementById("mg-f-eixo")?.value       || "";
    const modalidade   = document.getElementById("mg-f-modalidade")?.value  || "";
    const estagio      = document.getElementById("mg-f-estagio")?.value     || "";
    const executor     = document.getElementById("mg-f-executor")?.value    || "";
    const regiao       = document.getElementById("mg-f-regiao")?.value      || "";
    const uf           = document.getElementById("mg-f-uf")?.value          || "";
    const porte        = document.getElementById("mg-f-porte")?.value       || "";
    const mun          = (document.getElementById("mg-f-municipio")?.value || "").toLowerCase().trim();
    const exibirSemFin = document.getElementById("mg-f-sem-financiamento")?.checked || false;

    activeFilters = { eixo, modalidade, estagio, executor };

    const filtroFinanciamento = eixo || modalidade || estagio || executor;

    const filtered = allFeatures.filter(f => {
        const p = f.properties;

        if (!p.tem_financiamento) {
            if (!exibirSemFin)        return false; // oculto por padrão
            if (filtroFinanciamento)  return false;
            if (regiao && p.regiao !== regiao) return false;
            if (uf     && p.uf     !== uf)     return false;
            if (porte  && p.porte  !== porte)  return false;
            if (mun    && !(p.municipio || "").toLowerCase().includes(mun)) return false;
            return true;
        }

        if (eixo       && !(p.eixos       || []).includes(eixo))       return false;
        if (modalidade && !(p.modalidades || []).includes(modalidade)) return false;
        if (estagio    && !(p.estagios    || []).includes(estagio))    return false;
        if (executor   && !(p.executores  || []).includes(executor))   return false;
        if (regiao     && p.regiao !== regiao)                         return false;
        if (uf         && p.uf     !== uf)                             return false;
        if (porte      && p.porte  !== porte)                          return false;
        if (mun        && !(p.municipio || "").toLowerCase().includes(mun)) return false;
        return true;
    });

    const algumFiltroAtivo = eixo || modalidade || estagio || executor ||
                             regiao || uf || porte || mun;
    renderMarkers(filtered, !!algumFiltroAtivo);

    const legendSemFin = document.getElementById("mg-legend-sem-fin");
    if (legendSemFin) legendSemFin.style.display = exibirSemFin ? "" : "none";

    _atualizarBadgeFiltros();
}

function atualizarEstadosPorRegiao(regiao) {
    const sel = document.getElementById("mg-f-uf");
    if (!sel) return;
    const ufsFiltrados = regiao ? (REGIAO_UFS[regiao] || []) : null;
    const currentVal = sel.value;
    sel.innerHTML = `<option value="">${RBi18n.t("Todos os Estados")}</option>`;
    const opcoes = ufsFiltrados
        ? allUfOptions.filter(o => ufsFiltrados.includes(o.value))
        : allUfOptions;
    opcoes.forEach(o => {
        const opt = document.createElement("option");
        opt.value = o.value;
        opt.textContent = o.text;
        sel.appendChild(opt);
    });
    sel.value = (ufsFiltrados && !ufsFiltrados.includes(currentVal)) ? "" : currentVal;
}

function limparFiltros() {
    ["mg-f-eixo","mg-f-modalidade","mg-f-estagio","mg-f-executor",
     "mg-f-regiao","mg-f-uf","mg-f-porte"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = "";
    });
    atualizarEstadosPorRegiao("");
    const mun = document.getElementById("mg-f-municipio");
    if (mun) mun.value = "";
    const munClearBtn = document.getElementById("mg-f-municipio-clear");
    if (munClearBtn) munClearBtn.hidden = true;
    const toggle = document.getElementById("mg-f-sem-financiamento");
    if (toggle) toggle.checked = false;
    map.fitBounds(BR_BOUNDS);
    filtrar();
}

// ── Badge de filtros ativos ────────────────────────────────────
function _atualizarBadgeFiltros() {
    const ids = ["mg-f-eixo","mg-f-modalidade","mg-f-estagio","mg-f-executor",
                 "mg-f-regiao","mg-f-uf","mg-f-porte"];
    let count = ids.reduce((n, id) => {
        const el = document.getElementById(id);
        return n + (el && el.value ? 1 : 0);
    }, 0);
    const munEl = document.getElementById("mg-f-municipio");
    if (munEl && munEl.value.trim()) count++;
    const badge = document.getElementById("mg-filter-count");
    if (badge) { badge.textContent = count; badge.hidden = count === 0; }
}

// ── localStorage – filtros persistentes ───────────────────────

// ── Painel de totais ───────────────────────────────────────────
function atualizarStats(features) {
    // Replica lógica do app R:
    // Investimento Único  → mínimo por município
    // Investimento Agrupado → 1x por empreendimento (já pré-calculado no backend)
    const unicoMunis = new Map();  // code_muni → unico_min_est
    const agrupEmps  = new Map();  // empreendimento → estimativa

    features.forEach(f => {
        const p = f.properties;
        if (!p.tem_financiamento) return;

        const key = p.code_muni || p.municipio;
        if (p.unico_min_est > 0) {
            unicoMunis.set(key, p.unico_min_est);
        }

        (p.agrupado_empreendimentos || []).forEach(emp => {
            if (!agrupEmps.has(emp.nome)) {
                agrupEmps.set(emp.nome, emp.estimativa);
            }
        });
    });

    const total =
        Array.from(unicoMunis.values()).reduce((s, v) => s + v, 0) +
        Array.from(agrupEmps.values()).reduce((s, v) => s + v, 0);

    const munis = features.filter(f => f.properties.tem_financiamento).length;

    const elValor = document.getElementById("mg-stats-valor");
    const elMunis = document.getElementById("mg-stats-municipios");

    if (elValor) {
        elValor.textContent = total > 0
            ? `R$ ${Number(total).toLocaleString("pt-BR", { minimumFractionDigits: 0 })}`
            : "—";
    }
    if (elMunis) {
        const t = RBi18n.t;
        const munLabel = munis !== 1 ? t("municípios") : t("Município");
        elMunis.textContent = `${t("Para")} ${munis.toLocaleString("pt-BR")} ${munLabel}`;
    }
}

// ── Legenda ────────────────────────────────────────────────────
function buildLegend() {
    const body = document.getElementById("mg-legend-body");
    if (!body) return;
    const t = RBi18n.t;
    body.innerHTML = `
      <div class="mg-legend-item">
        <span class="mg-legend-dot" style="background:${COR_FINANCIAMENTO};"></span>
        <span>${t("Financiamento")}</span>
      </div>
      <div class="mg-legend-item" id="mg-legend-sem-fin" style="display:none">
        <span class="mg-legend-dot" style="background:${COR_SEM_FINANCIAMENTO};"></span>
        <span>${t("Sem Financiamento")}</span>
      </div>
      <div class="mg-legend-size">
        <div class="mg-legend-size-row">
          <div class="mg-legend-size-item">
            <span class="mg-legend-circle" style="width:10px;height:10px;"></span>
            <span class="mg-legend-size-label">${t("Abaixo 80k")}</span>
          </div>
          <div class="mg-legend-size-item">
            <span class="mg-legend-circle" style="width:22px;height:22px;"></span>
            <span class="mg-legend-size-label">${t("Acima 80k")}</span>
          </div>
          <div class="mg-legend-size-item">
            <span class="mg-legend-circle" style="width:40px;height:40px;"></span>
            <span class="mg-legend-size-label">${t("Capital")}</span>
          </div>
        </div>
      </div>`;
}

// ── Utilitários ────────────────────────────────────────────────
function mostrarLoader(vis) {
    const el = document.getElementById("mg-loader");
    if (el) el.classList.toggle("hidden", !vis);
}

async function imprimirMapa() {
    const btn = document.getElementById("mg-btn-print");
    const mapArea = document.querySelector(".mg-map-area");
    if (!mapArea) return;

    if (btn) { btn.disabled = true; btn.textContent = RBi18n.t("Gerando…"); }
    mostrarLoader(true);

    try {
        const canvas = await html2canvas(mapArea, {
            useCORS: true,
            allowTaint: true,
            scale: 2,
            backgroundColor: "#e8f2f6",
            ignoreElements: el => el.id === "mg-loader",
        });
        const link = document.createElement("a");
        link.download = "radar-brasil-mapa.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    } catch (err) {
        console.error("Erro ao gerar imagem:", err);
    } finally {
        mostrarLoader(false);
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg> ${RBi18n.t("Print Mapa")}`;
        }
    }
}

function baixarDados() {
    const eixo  = document.getElementById("mg-f-eixo")?.value  || "";
    const uf    = document.getElementById("mg-f-uf")?.value    || "";
    const porte = document.getElementById("mg-f-porte")?.value || "";
    const mun   = (document.getElementById("mg-f-municipio")?.value || "").toLowerCase().trim();

    const filtered = allFeatures.filter(f => {
        const p = f.properties;
        if (!p.tem_financiamento) return false;  // exporta só municípios com dados
        if (eixo  && !(p.eixos  || []).includes(eixo)) return false;
        if (uf    && p.uf    !== uf)    return false;
        if (porte && p.porte !== porte) return false;
        if (mun   && !(p.municipio || "").toLowerCase().includes(mun)) return false;
        return true;
    });

    const t = RBi18n.t;
    const header = [t("Município"),t("UF"),t("Região"),t("Empreendimento"),t("Modalidade"),t("Executor"),
                    t("Estágio"),t("Estimativa 2023-2030"),t("% Executado"),t("Porte Populacional"),t("Eixo")];
    const rows = filtered.map(f => {
        const p = f.properties;
        return [p.municipio, p.uf, p.regiao, p.empreendimento, p.modalidade,
                p.executor, p.estagio, p.estimativa, p.percentual, p.perfil, p.eixo]
            .map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",");
    });

    const csv  = [header.join(","), ...rows].join("\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = "radar-brasil-mapa.csv";
    a.click();
    URL.revokeObjectURL(url);
}

// ── Bootstrap ──────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
    initMap();
    await carregarFiltros();
    await carregarDados();

    ["mg-f-eixo","mg-f-modalidade","mg-f-estagio","mg-f-executor","mg-f-uf","mg-f-porte"].forEach(id => {
        document.getElementById(id)?.addEventListener("change", filtrar);
    });
    document.getElementById("mg-f-regiao")?.addEventListener("change", e => {
        atualizarEstadosPorRegiao(e.target.value);
        filtrar();
    });
    const munInput = document.getElementById("mg-f-municipio");
    const munClear = document.getElementById("mg-f-municipio-clear");
    munInput?.addEventListener("input", () => {
        if (munClear) munClear.hidden = !munInput.value;
        filtrar();
        _renderSuggestions(munInput.value.trim());
    });
    munInput?.addEventListener("focus", () => {
        if (munInput.value.trim().length >= 2) _renderSuggestions(munInput.value.trim());
    });
    munInput?.addEventListener("blur", () => {
        // Delay para permitir que o mousedown da sugestão dispare primeiro
        setTimeout(_hideSuggestions, 150);
    });
    munInput?.addEventListener("keydown", (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); _moveSugActive(1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); _moveSugActive(-1); }
        else if (e.key === 'Enter') {
            const active = _munSugEl?.querySelector('.mg-sug-active');
            if (active) { _selectSuggestion(active.dataset.mun); }
            else { _hideSuggestions(); _closeSidebarMobile(); }
        }
        else if (e.key === 'Escape') { _hideSuggestions(); }
    });
    munClear?.addEventListener("click", () => {
        if (munInput) munInput.value = "";
        munClear.hidden = true;
        munInput?.focus();
        _hideSuggestions();
        filtrar();
    });
    document.getElementById("mg-f-sem-financiamento")?.addEventListener("change", filtrar);
    document.getElementById("mg-btn-limpar")?.addEventListener("click", limparFiltros);
    document.getElementById("mg-btn-print")?.addEventListener("click", imprimirMapa);
    document.getElementById("mg-btn-baixar")?.addEventListener("click", baixarDados);
});
