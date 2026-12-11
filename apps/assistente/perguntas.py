"""Banco permanente de perguntas do assistente (PerguntaAssistente): tema e anonimizacao."""

import re
from collections import Counter

from django.utils import timezone

from apps.assistente.contexto import _EIXO_LABEL

# Rotulo de eixo em qualquer idioma -> rotulo em PT, para agregar PT e EN juntos
_TEMA = {rot: _EIXO_LABEL["pt"][chave] for d in _EIXO_LABEL.values() for chave, rot in d.items()}
_TEMA.update({"FAQ": "FAQ", "Página": "Páginas do site", "Page": "Páginas do site"})
_TEMA["Mapa"] = "Mapa (Novo PAC)"
SEM_FONTE = "Sem fonte citada"

# ponytail: regex simples; pega o comum (e-mail, CPF, celular/fixo com hifen), nao tudo
_PESSOAIS = [
    (re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+"), "[e-mail]"),
    (re.compile(r"\b\d{3}\.?\d{3}\.?\d{3}-\d{2}\b"), "[cpf]"),
    (re.compile(r"\(?\b\d{2}\)?\s?9?\d{4}-\d{4}\b"), "[telefone]"),
]


def mascarar(texto: str) -> str:
    for padrao, troca in _PESSOAIS:
        texto = padrao.sub(troca, texto)
    return texto


def tema(fontes: list) -> str:
    """Eixo/fonte mais citado na resposta (empate: o citado primeiro)."""
    rotulos = [_TEMA.get(f.get("eixo"), f.get("eixo")) for f in fontes if isinstance(f, dict)]
    rotulos = [r for r in rotulos if r]
    return Counter(rotulos).most_common(1)[0][0] if rotulos else SEM_FONTE


def registrar(interacao, acompanhamento: bool) -> None:
    from apps.assistente.models import PerguntaAssistente

    PerguntaAssistente.objects.create(
        dia=timezone.localdate(interacao.criado_em),
        lang=interacao.lang,
        pergunta=mascarar(interacao.pergunta),
        tema=tema(interacao.fontes),
        respondida=not interacao.erro,
        acompanhamento=acompanhamento,
        util=interacao.util,
        interacao=interacao,
    )
