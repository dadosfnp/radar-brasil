from django.conf import settings


def google_analytics(request):
    """Expoe o ID do Google Analytics para o base.html (vazio = tag nao e renderizada)."""
    return {"GA_MEASUREMENT_ID": settings.GA_MEASUREMENT_ID}
