from django.contrib.sitemaps import Sitemap
from django.urls import reverse


class PaginasSitemap(Sitemap):
    """Paginas publicas do menu, para o Google encontrar e indexar (/sitemap.xml)."""

    protocol = "https"

    def items(self):
        return [
            "municipios:home",
            "municipios:sobre",
            "municipios:metodologia",
            "indicadores:nota_pais",
            "indicadores:painel_multinivel",
            "indicadores:avaliacao_painel",
            "indicadores:mapa_georreferenciado",
            "indicadores:financiamento_climatico",
        ]

    def location(self, item):
        return reverse(item)
