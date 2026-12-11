from django.db import models


class InteracaoAssistente(models.Model):
    """Uma pergunta ao assistente: trilha de auditoria, base dos limites diarios e
    material para avaliar respostas. Sem IP em claro (LGPD): so um hash com sal."""

    criado_em = models.DateTimeField(auto_now_add=True, db_index=True)
    lang = models.CharField(max_length=5)
    ip_hash = models.CharField(max_length=64, db_index=True)
    pergunta = models.TextField()
    resposta = models.TextField(blank=True)
    fontes = models.JSONField(default=list, blank=True)
    modelo = models.CharField(max_length=100, blank=True)
    tokens_entrada = models.PositiveIntegerField(null=True, blank=True)
    tokens_saida = models.PositiveIntegerField(null=True, blank=True)
    latencia_ms = models.PositiveIntegerField(null=True, blank=True)
    erro = models.CharField(max_length=200, blank=True)
    # Reaproveitamento: mesma pergunta (normalizada) + idioma + versao dos dados
    chave_cache = models.CharField(max_length=64, blank=True, db_index=True)
    em_cache = models.BooleanField(default=False)  # resposta reaproveitada, sem chamar a IA
    util = models.BooleanField(null=True, blank=True)  # feedback do visitante (sim/nao)

    class Meta:
        ordering = ["-criado_em"]

    def __str__(self):
        return f"{self.criado_em:%Y-%m-%d %H:%M} {self.pergunta[:60]}"


class PerguntaAssistente(models.Model):
    """Banco permanente das perguntas feitas ao assistente, para saber o que as pessoas
    procuram. Anonimo de proposito: sem IP/hash, sem resposta, so o dia, e com e-mail,
    CPF e telefone mascarados. Por isso fica fora do limpar_assistente (retencao de 90
    dias vale para InteracaoAssistente, que tem o hash do IP)."""

    dia = models.DateField(db_index=True)
    lang = models.CharField(max_length=5)
    pergunta = models.TextField()
    tema = models.CharField(max_length=60, db_index=True)  # eixo/fonte mais citado
    respondida = models.BooleanField(default=True)  # False: IA indisponivel/erro
    acompanhamento = models.BooleanField(default=False)  # continuacao de conversa
    util = models.BooleanField(null=True, blank=True)  # voto do visitante
    # So para copiar o voto; vira NULL quando a interacao e apagada pela retencao
    interacao = models.OneToOneField(
        InteracaoAssistente, null=True, blank=True, on_delete=models.SET_NULL
    )

    class Meta:
        ordering = ["-dia", "-pk"]
        verbose_name = "pergunta (banco permanente)"
        verbose_name_plural = "perguntas (banco permanente)"

    def __str__(self):
        return f"{self.dia:%Y-%m-%d} {self.pergunta[:60]}"
