import csv

from django.contrib import admin
from django.http import HttpResponse

from apps.assistente.models import InteracaoAssistente, PerguntaAssistente


@admin.register(InteracaoAssistente)
class InteracaoAssistenteAdmin(admin.ModelAdmin):
    """Revisao das conversas pela equipe: perguntas reais, respostas, fontes e feedback.
    So leitura (trilha de auditoria); apagar continua permitido."""

    list_display = ("criado_em", "lang", "resumo_pergunta", "util", "em_cache", "modelo", "erro")
    list_filter = ("util", "em_cache", "lang", "modelo", ("erro", admin.EmptyFieldListFilter))
    search_fields = ("pergunta", "resposta")
    date_hierarchy = "criado_em"
    ordering = ("-criado_em",)

    def resumo_pergunta(self, obj):
        return obj.pergunta[:90]

    resumo_pergunta.short_description = "Pergunta"

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(PerguntaAssistente)
class PerguntaAssistenteAdmin(admin.ModelAdmin):
    """O que as pessoas perguntam: filtro por tema/idioma/voto e exportacao para planilha.
    Resumo com ranking: manage.py relatorio_perguntas."""

    list_display = ("dia", "lang", "resumo_pergunta", "tema", "respondida", "util")
    list_filter = ("tema", "lang", "respondida", "util", "acompanhamento")
    search_fields = ("pergunta",)
    date_hierarchy = "dia"
    exclude = ("interacao",)
    actions = ["exportar_csv"]

    def resumo_pergunta(self, obj):
        return obj.pergunta[:90]

    resumo_pergunta.short_description = "Pergunta"

    @admin.action(description="Exportar selecionadas para planilha (CSV)")
    def exportar_csv(self, request, queryset):
        resp = HttpResponse(content_type="text/csv; charset=utf-8")
        resp["Content-Disposition"] = 'attachment; filename="perguntas-assistente.csv"'
        resp.write("\ufeff")  # BOM: Excel abre os acentos certos
        w = csv.writer(resp, delimiter=";")
        w.writerow(["dia", "idioma", "pergunta", "tema", "respondida", "acompanhamento", "util"])
        for p in queryset.order_by("dia", "pk"):
            w.writerow([p.dia, p.lang, p.pergunta, p.tema, p.respondida, p.acompanhamento, p.util])
        return resp

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
