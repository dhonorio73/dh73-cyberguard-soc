# Laboratório 2 — Análise de registros de login

Roteiro de execução para Douglas Honório. Ferramentas: **VS Code, Python e terminal PowerShell**. Não precisa instalar pacotes, usar Colab, abrir VirtualBox nem contratar Azure.

## Objetivo da aula

Aprender a localizar um padrão, verificar sua evidência e registrar uma triagem. Um alerta é um pedido de investigação, não uma prova de invasão.

## 1. Abrir a pasta certa (5 minutos)

No VS Code, escolha **Arquivo → Abrir Pasta** e selecione a pasta `lab-02-analise-logs` deste material. Se houver outro projeto aberto, pode usar **Arquivo → Nova Janela** primeiro.

Confira os arquivos: `analisar_logins.py`, `dados/logins.csv` e `MEU_RELATORIO.md`. Escolha **Terminal → Novo Terminal**. O terminal precisa estar na pasta deste laboratório.

## 2. Entender o arquivo antes de executar (10 minutos)

Abra `dados/logins.csv`. Cada linha é um evento fictício:

- `timestamp`: data e horário com fuso. `+00:00` significa UTC.
- `usuario`: conta que tentou entrar.
- `ip`: endereço de origem, reservado para documentação neste exemplo.
- `resultado`: falha ou sucesso de login.

Conte as falhas de Ana. Compare com Bruno. Pergunte-se: uma falha isolada é prova de ataque?

## 3. Conhecer a regra (5 minutos)

A regra procura **pelo menos cinco falhas seguidas de um sucesso**, do **mesmo usuário e IP**, nos **dez minutos anteriores ao sucesso**. Ela só emite o alerta quando vê o sucesso. Um sucesso reinicia a sequência daquela combinação.

Neste exercício, “seguidas” significa falhas acumuladas desde o último sucesso da mesma combinação, mesmo que existam eventos de outras contas entre elas. A janela é móvel; não são blocos fixos do relógio.

## 4. Executar (5 minutos)

No terminal do VS Code:

```powershell
py --version
py analisar_logins.py
```

Se `py` não for reconhecido, tente `python --version` e `python analisar_logins.py`. Se nenhum funcionar, pare e informe a mensagem. Não instale programas adicionais para tentar resolver sozinho.

O script só lê o CSV desta pasta e grava um resultado local. Não realiza login, consulta contas nem bloqueia IPs.

## 5. Conferir o resultado (10 minutos)

Abra `resultados/resultado_automatico.md` depois de executar. Resultado esperado com o arquivo original:

- **8 registros analisados.**
- **1 alerta para triagem**, para Ana e origem `192.0.2.10`.
- **5 falhas**, de 10:00 a 10:06 UTC, e sucesso às 10:07 UTC.
- Bruno tem uma falha e um sucesso; não atinge o limiar deste exercício.

O resultado automático não é seu relatório de investigação. Verifique as linhas originais para confirmar a contagem.

## 6. Explicar com suas palavras (10 minutos)

Preencha `MEU_RELATORIO.md`. Considere senha esquecida, aplicativo com credenciais antigas e acesso indevido como hipóteses. Para diferenciar, poderíamos precisar de contexto do usuário, dispositivo, MFA e atividade após o login. Não invente essas evidências: elas não existem neste CSV.

## 7. Fazer uma pequena experiência (5 minutos)

Salve uma cópia do CSV original. Remova uma das cinco linhas de falha de Ana, salve e execute novamente. Espere **7 registros e zero alertas**. Explique o motivo. Restaure o original e execute outra vez para voltar a 8 registros e um alerta.

## O que este laboratório não detecta

Não detecta sequências sem sucesso, falhas distribuídas entre vários IPs, password spraying entre várias contas ou comprometimento sem esse padrão. O limiar é didático, não uma regra pronta para produção. Ausência de alerta não significa ausência de ameaça.

## Critério de conclusão

Você executou os comandos, confirmou o resultado no CSV, explicou o teste de alteração e preencheu o relatório. Só depois vamos selecionar evidências para GitHub e LinkedIn. A versão KQL e a prática no Sentinel são etapas futuras; não foram executadas aqui.

## Resultados documentados e relação com gestão de segurança

O exercício guiado está registrado em [MEU_RELATORIO.md](MEU_RELATORIO.md). O aluno comparou 6 registros e zero alertas após retirar duas falhas com o cenário restaurado de 8 registros e um alerta.

As [evidências visuais](evidencias/LEIA-ME.md) são capturas de relatórios HTML de uma reprodução automatizada dos cenários, com saída real do script. Não são capturas das janelas originais do aluno. Para reproduzir sem alterar o CSV original: `py gerar_evidencias.py`.

![Cenário original: oito eventos e um alerta](evidencias/01-cenario-original.png)
![Comparação: seis eventos e zero alertas](evidencias/02-cenario-comparacao.png)
![Dados fictícios e contexto para triagem](evidencias/03-dados-e-triagem.png)

A prática exercita conceitos de monitoramento e gestão de eventos que podem apoiar um **SGSI — Sistema de Gestão da Segurança da Informação**. A relação com as ISO/IEC 27001 e 27002 é introdutória: análise de registros, avaliação de eventos e documentação. O escopo deste laboratório é a triagem local simulada, sem avaliação de conformidade.

Referências: [ISO/IEC 27001 — requisitos para SGSI](https://www.iso.org/standard/27001) e [ISO/IEC 27002 — orientações sobre controles](https://www.iso.org/standard/75652.html).
