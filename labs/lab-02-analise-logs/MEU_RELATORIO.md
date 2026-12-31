# Minha triagem — laboratório 2

Status: Concluído em estudo guiado para SOC N1.

1. **O que eu executei e quando:** Durante este estudo guiado, executei o script `analisar_logins.py` no terminal do VS Code para localizar um padrão, verificar sua evidência e registrar uma triagem em dados fictícios. As datas dos eventos são do cenário simulado.

2. **Qual padrão a regra encontrou:** Cinco falhas de login seguidas de um sucesso, para a mesma usuária e IP, em sete minutos.

3. **Usuário, origem e intervalo de tempo:** Usuária Ana, IP de documentação `192.0.2.10`. Primeira falha às 10:00 UTC e sucesso às 10:07 UTC de 30/12/2026, conforme os dados fictícios.

4. **Uma possível explicação legítima:** Ana pode ter digitado a senha incorretamente antes de acertar. Acesso indevido é outra hipótese, ainda não confirmada pelos dados disponíveis.

5. **Informações que faltam para concluir a investigação:** Confirmar com Ana se ela realizou as tentativas, verificar o dispositivo utilizado, se houve MFA e quais atividades ocorreram após o login.

6. **Próximo passo recomendado:** Confirmar com Ana se ela realizou as tentativas e verificar o dispositivo, o MFA e as atividades após o login. Se houver indícios de acesso indevido, encaminhar ao analista responsável.

7. **O que mudou quando retirei duas falhas do exemplo:** Removi duas tentativas de falha da Ana. Restaram três falhas, abaixo do limite de cinco. Ao executar novamente, o programa analisou seis registros e não gerou alertas. Após restaurar os dados originais, executei novamente e confirmei oito registros e um alerta. O teste demonstrou que a geração do alerta depende do limite definido na regra.

**Conclusão:** o padrão pede investigação, mas não confirma invasão. A classificação como falso positivo depende de contexto adicional.

Laboratório educacional de triagem SOC N1, realizado com dados fictícios para praticar análise de logs, interpretação de alertas e documentação de evidências.

Código e roteiro preparados com apoio de IA. Execução, alteração dos dados e interpretação realizadas pelo aluno com orientação. A atividade foi local em Python; não houve execução no Sentinel, Defender ou em um ambiente de produção.
