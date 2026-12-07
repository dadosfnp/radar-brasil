import unicodedata
from urllib.parse import urlsplit

from apps.indicadores.models import RegistroFicha, RegistroParametro
from apps.indicadores.services.painel_multinivel import ORDEM_CRITERIOS, _EN_CRITERIO, _ES_CRITERIO

# ── Constantes ────────────────────────────────────────────────────
CORES_NIVEL = {
    "Nível 0": "#E0E0E0",
    "Nível 1": "#F4A6A6",
    "Nível 2": "#F9C89B",
    "Nível 3": "#FFEB99",
    "Nível 4": "#BCD6A2",
    "Nível 5": "#1a4a35",
}

# eixo_front → eixo normalizado (forma armazenada no banco)
EIXO_MAP = {
    "Governanca": "governanca",
    "Politicas e Planos": "politicas e planos",
    "Programas": "programas",
    "Linhas de Financiamento": "linhas de financiamento",
}

LABEL_ESTRUTURA = {
    "Governanca": "Instância de Governança",
    "Politicas e Planos": "Política / Plano",
    "Programas": "Programa",
    "Linhas de Financiamento": "Linha de Financiamento",
}

LABEL_SETOR = {
    "Governanca": "Setor",
    "Politicas e Planos": "Setor",
    "Programas": "Setor",
    "Linhas de Financiamento": "Setor",
}

_CAMPOS_LABELS = {
    "setor": ("Setor", "Sector", "Sector"),
    "descricao": ("Descrição", "Description", "Descripción"),
    "orgao_responsavel": ("Órgão Responsável", "Responsible Agency", "Órgano Responsable"),
    "arcabouco_normativo": (
        "Arcabouço Normativo",
        "Regulatory Framework",
        "Marco Normativo",
    ),
    "contrapartida": ("Contrapartida", "Counterpart", "Contrapartida"),
    "espaco_dialogo_federativo": (
        "Espaço de Diálogo Federativo",
        "Federative Dialogue Space",
        "Espacio de Diálogo Federativo",
    ),
    "financiamento": ("Financiamento", "Financing", "Financiamiento"),
    "periodicidade": ("Periodicidade", "Periodicity", "Periodicidad"),
    "composicao": ("Composição", "Composition", "Composición"),
    "carater_decisorio": (
        "Caráter Decisório",
        "Decision Authority",
        "Carácter Decisorio",
    ),
    "politica_plano_relacionado": (
        "Política ou Plano Relacionado",
        "Related Policy or Plan",
        "Política o Plan Relacionado",
    ),
    "modalidade": ("Modalidade", "Modality", "Modalidad"),
    "repasse": ("Repasse", "Transfer", "Transferencia"),
    "fontes": ("Fontes", "Sources", "Fuentes"),
}

_CAMPOS_ORDER = list(_CAMPOS_LABELS.keys())

_LABEL_IDX = {"pt": 0, "en": 1, "es": 2}

_INVALID_PT = {"nan", "Ñ aplica", "N/A", ""}
_INVALID_EN = {"nan", "Does not apply", "N/A", "Not applicable", "N/A - Does not apply", ""}
_INVALID_ES = {"nan", "No aplica", "N/A", "No aplicable", "N/A - No aplica", ""}

# Renomeia campo `avaliacao` (critério) para exibição na tabela
_CRITERIO_DISPLAY_PT = {
    "Financiamento": "Sustentabilidade Financeira",
    "Representação de Gênero, Raça e Etnia": "Diversidade e Representatividade",
    "Monitoramento e Participação Local": "Monitoramento e Avaliação",
}
_CRITERIO_DISPLAY_EN = {
    "Financing": "Financial Sustainability",
    "Representation of Gender, Race and Ethnicity": "Diversity and Representativeness",
    "Monitoring and Local Participation": "Monitoring and Evaluation",
}
_CRITERIO_DISPLAY_ES = {
    "Financiamiento": "Sostenibilidad Financiera",
    "Representación de Género, Raza y Etnia": "Diversidad y Representatividad",
    "Monitoreo y Participación Local": "Monitoreo y Evaluación",
}

# Mapeamento: atributo do modelo → coluna de link (quando existir)
_LINK_MAP = {
    "orgao_responsavel": "link_orgao",
    "arcabouco_normativo": "link_arcabouco",
}


def link_seguro(url: str) -> bool:
    """Link vindo da planilha so vira <a href> se for http(s) com dominio e sem caracteres
    que fecham o atributo HTML (aspas, <, >, espaco). Barra `javascript:` e similares."""
    if any(c in url for c in "\"'<> \t\r\n"):
        return False
    try:
        partes = urlsplit(url)
    except ValueError:
        return False
    return partes.scheme in ("http", "https") and bool(partes.netloc)


def _normalizar(texto: str) -> str:
    return (
        unicodedata.normalize("NFKD", str(texto))
        .encode("ascii", "ignore")
        .decode("ascii")
        .lower()
        .strip()
    )


# ── API pública ───────────────────────────────────────────────────


def get_filtros(eixo_front: str, lang: str = "pt") -> dict:
    eixo_norm = EIXO_MAP.get(eixo_front)
    label_estrutura = LABEL_ESTRUTURA.get(eixo_front, "Estrutura")
    label_setor = LABEL_SETOR.get(eixo_front, "Setor")

    empty = {
        "setores": [],
        "estruturas_por_setor": {},
        "estruturas": [],
        "label_estrutura": label_estrutura,
        "label_setor": label_setor,
    }

    if not eixo_norm:
        return empty

    registros = list(
        RegistroFicha.objects.filter(lang=lang, eixo=eixo_norm).values("estrutura", "setor")
    )
    if not registros:
        return empty

    todas_estruturas = sorted({r["estrutura"] for r in registros if r["estrutura"]})
    setores = sorted({r["setor"] for r in registros if r["setor"]})

    if setores:
        estruturas_por_setor = {}
        setor_por_estrutura = {}
        for r in registros:
            if r["setor"] and r["estrutura"]:
                estruturas_por_setor.setdefault(r["setor"], set()).add(r["estrutura"])
                setor_por_estrutura[r["estrutura"]] = r["setor"]
        estruturas_por_setor = {s: sorted(es) for s, es in estruturas_por_setor.items()}
    else:
        estruturas_por_setor = {}
        setor_por_estrutura = {}

    return {
        "setores": setores,
        "estruturas_por_setor": estruturas_por_setor,
        "estruturas": todas_estruturas,
        "setor_por_estrutura": setor_por_estrutura,
        "label_estrutura": label_estrutura,
        "label_setor": label_setor,
    }


def _do_componente(model, estrutura: str, lang: str, eixo: str | None):
    """Registros de um componente. O mesmo nome pode existir em mais de um eixo (ex.: "PAC -
    Água para Todos..." e Programa E Linha de Financiamento, com fichas e criterios proprios):
    com `eixo` (forma do front, ex. "Programas") so vem o daquele eixo."""
    qs = model.objects.filter(lang=lang, estrutura=estrutura.strip())
    return qs.filter(eixo=EIXO_MAP[eixo]) if eixo else qs


def get_tabela(estrutura: str, lang: str = "pt", eixo: str | None = None) -> list:
    qs = _do_componente(RegistroParametro, estrutura, lang, eixo)
    if not qs.exists():
        return []

    registros = list(qs)

    # Ordena por ORDEM_CRITERIOS (predefinida), nao por valor do nivel
    _EIXO_NORM_TO_FRONT = {v: k for k, v in EIXO_MAP.items()}
    eixo_front = _EIXO_NORM_TO_FRONT.get(registros[0].eixo, "") if registros else ""
    ordem = ORDEM_CRITERIOS.get(eixo_front, [])

    if ordem:
        ordem_norm = [_normalizar(o) for o in ordem]

        def _sort_key(reg):
            av_para_pt = {"en": _EN_CRITERIO, "es": _ES_CRITERIO}.get(lang, {})
            av = av_para_pt.get(reg.avaliacao, reg.avaliacao)
            av_norm = _normalizar(av)
            try:
                return ordem_norm.index(av_norm)
            except ValueError:
                return len(ordem_norm)

        registros = sorted(registros, key=_sort_key)
    else:
        nivel_ordem = {n: i for i, n in enumerate(reversed(list(CORES_NIVEL.keys())))}
        registros = sorted(registros, key=lambda r: nivel_ordem.get(r.nivel, 99))

    display_map = {"en": _CRITERIO_DISPLAY_EN, "es": _CRITERIO_DISPLAY_ES}.get(
        lang, _CRITERIO_DISPLAY_PT
    )
    # "Financiamento" → "Sustentabilidade Financeira" apenas no eixo Governança
    fin_key = {"en": "Financing", "es": "Financiamiento"}.get(lang, "Financiamento")
    if eixo_front != "Governanca":
        display_map = {k: v for k, v in display_map.items() if k != fin_key}
    result = []
    for reg in registros:
        nivel = reg.nivel
        cor = CORES_NIVEL.get(nivel, "#E0E0E0")
        if lang == "en":
            nivel_display = nivel.replace("Nível ", "Level ")
        elif lang == "es":
            nivel_display = nivel.replace("Nível ", "Nivel ")
        else:
            nivel_display = nivel
        result.append(
            {
                "avaliacao": display_map.get(reg.avaliacao, reg.avaliacao),
                "criterio": reg.criterio,
                "descritivo": reg.descritivo,
                "nivel": nivel_display,
                "cor": cor,
            }
        )
    return result


def get_ficha(estrutura: str, lang: str = "pt", eixo: str | None = None) -> dict:
    qs = _do_componente(RegistroFicha, estrutura, lang, eixo)
    if not qs.exists():
        return {}
    reg = qs.first()

    invalid = {"en": _INVALID_EN, "es": _INVALID_ES}.get(lang, _INVALID_PT)
    label_idx = _LABEL_IDX.get(lang, 0)

    def _safe_link(val: str):
        v = str(val).strip()
        return v if v not in invalid and link_seguro(v) else None

    resultado = {
        "estrutura": estrutura,
        "campos": [],
        "link_eixo": _safe_link(reg.link_eixo or ""),
    }

    for attr in _CAMPOS_ORDER:
        val = (getattr(reg, attr, "") or "").strip()
        if not val or val in invalid:
            continue
        label = _CAMPOS_LABELS[attr][label_idx]
        campo = {"label": label, "valor": val}
        if attr in _LINK_MAP:
            link_attr = _LINK_MAP[attr]
            campo["url"] = _safe_link(getattr(reg, link_attr, "") or "")
        resultado["campos"].append(campo)

    return resultado
