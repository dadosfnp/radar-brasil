"""
Resumo do que as pessoas perguntam ao assistente (banco permanente PerguntaAssistente).

Uso:
    python manage.py relatorio_perguntas              # ultimos 30 dias
    python manage.py relatorio_perguntas --dias 0     # desde o inicio
    python manage.py relatorio_perguntas --top 50     # mais perguntas no ranking

No droplet:
    docker compose exec radarbrasil python manage.py relatorio_perguntas
"""

from collections import Counter, defaultdict
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.assistente.models import PerguntaAssistente
from apps.assistente.views import _normalizar_pergunta


def _pct(n, total):
    return f"{100 * n / total:.0f}%" if total else "-"


class Command(BaseCommand):
    help = "Ranking de temas e perguntas mais feitas ao assistente."

    def add_arguments(self, parser):
        parser.add_argument("--dias", type=int, default=30, help="Janela (0 = tudo)")
        parser.add_argument("--top", type=int, default=20, help="Tamanho do ranking")

    def handle(self, *args, **opts):
        qs = PerguntaAssistente.objects.all()
        if opts["dias"]:
            qs = qs.filter(dia__gte=timezone.localdate() - timedelta(days=opts["dias"] - 1))
        perguntas = list(qs.values("pergunta", "tema", "lang", "respondida", "util"))
        total = len(perguntas)
        out = self.stdout.write
        janela = f"ultimos {opts['dias']} dias" if opts["dias"] else "desde o inicio"
        out(f"Perguntas ao assistente ({janela}): {total}")
        if not total:
            return
        sem = sum(not p["respondida"] for p in perguntas)
        out(f"Sem resposta (IA indisponivel): {sem} ({_pct(sem, total)})")
        idiomas = Counter(p["lang"] for p in perguntas)
        out("Idiomas: " + ", ".join(f"{k} {v}" for k, v in idiomas.most_common()))

        out("\nPor tema (eixo/fonte mais citado na resposta):")
        votos = defaultdict(Counter)
        for p in perguntas:
            votos[p["tema"]][p["util"]] += 1
        for tema, n in Counter(p["tema"] for p in perguntas).most_common():
            v = votos[tema]
            out(f"  {n:5d}  {_pct(n, total):>4}  {tema}  (util {v[True]}, nao util {v[False]})")

        # Agrupa grafias da mesma pergunta; mostra a forma mais usada
        grupos = defaultdict(Counter)
        for p in perguntas:
            grupos[_normalizar_pergunta(p["pergunta"])][p["pergunta"].strip()] += 1
        ranking = sorted(grupos.values(), key=lambda c: -sum(c.values()))[: opts["top"]]
        out(f"\nPerguntas mais feitas (top {opts['top']}):")
        for formas in ranking:
            out(f"  {sum(formas.values()):5d}  {formas.most_common(1)[0][0]}")
