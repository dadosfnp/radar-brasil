from django.contrib import admin
from django.contrib.sitemaps.views import sitemap
from django.http import HttpResponse
from django.urls import path, include
from django.views.generic import TemplateView, RedirectView
import django.conf.urls.i18n as i18n_urls

from apps.municipios.sitemaps import PaginasSitemap

urlpatterns = [
    path("i18n/", include(i18n_urls)),
    path("admin/", admin.site.urls),
    path("robots.txt", TemplateView.as_view(template_name="robots.txt", content_type="text/plain")),
    path("sitemap.xml", sitemap, {"sitemaps": {"paginas": PaginasSitemap}}),
    # Verificacao do Google Search Console: nao remover, senao o site perde a verificacao
    path(
        "google493b9d733f25258b.html",
        lambda request: HttpResponse("google-site-verification: google493b9d733f25258b.html"),
    ),
    # Navegadores pedem /favicon.ico na raiz do site automaticamente, por convencao,
    # independente das tags <link rel="icon"> da pagina (achado em 2026-11-18: o
    # icone sumia em paginas especificas mesmo com as tags corretas no <head>).
    path(
        "favicon.ico",
        RedirectView.as_view(url="/static/img/favicon.ico", permanent=True),
    ),
    path("", include("apps.municipios.urls")),
    path("indicadores/", include("apps.indicadores.urls")),
    path("assistente/", include("apps.assistente.urls")),
]
