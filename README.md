# Dh73 CyberGuard SOC

Laboratório educacional de Security Operations Center, desenvolvido por **Douglas Honório**, com análise de eventos fictícios e treinamento interativo de segurança em nuvem.

[Experimentar o SOC](https://dh73-cyberguard-soc.streamlit.app/) · [Simulador Cloud Security](simuladores/cloud-security/README.md) · [GitHub Actions](https://github.com/dhonorio73/dh73-cyberguard-soc/actions)

## Visão geral

O projeto reúne duas experiências complementares de Blue Team:

| Módulo | Objetivo | Tecnologias |
| --- | --- | --- |
| SOC local | Registrar eventos, consultar alertas, filtrar dados e gerar relatórios | Python 3.12, Flask, SQLite, Streamlit |
| DarkPulse V9 — Cloud Security Simulator | Investigar incidentes fictícios, praticar decisões e correlacionar eventos | HTML, CSS, JavaScript, testes nativos do Node.js |

A demonstração pública do SOC usa dados fictícios isolados por sessão. O simulador cloud é independente e funciona no navegador: seus eventos não são enviados à API Python.

![Painel do Dh73 CyberGuard SOC](docs/preview.png)
## Funcionalidades

**SOC em Python**

- API REST com validação de IP, timestamp, tipo e severidade.
- Alertas para cinco falhas de login, cinco falhas SSH ou três alterações de arquivo do mesmo IP em dez minutos.
- Dashboard com indicadores, filtros e linha do tempo por hora em UTC.
- Importação de CSV fictício, relatório HTML e impressão em PDF pelo navegador.
- Persistência local em SQLite, geração de cenários e execução opcional com Docker.

**Treinamento cloud**

- Cinco ativos e cinco incidentes fictícios com investigação guiada.
- Cartões com ícones e classificação de risco baseada nos incidentes fictícios abertos.
- Feedback sobre decisões e pontuação de conclusão dos exercícios.
- Correlação de autenticação, exposição administrativa e acesso anônimo a armazenamento.
- Referências MITRE ATT&CK como hipóteses, filtros por severidade e busca por IP, identidade ou evento.
- Injeção de eventos sintéticos, reinício da sessão e exportação JSON.

## Arquitetura

```text
SOC local
  simular.py / CSV → API Flask → SQLite
                        ↑
                  dashboard Streamlit → relatório HTML

Demonstração pública
  demo_publica.py → dados fictícios em memória por sessão

Treinamento cloud
  index.html → app.js → correlação e decisões em memória → JSON local
```

## Executar o SOC

Requer Python 3.12. No Windows, usando PowerShell:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python api.py
```

No Linux ou macOS:

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python api.py
```

Em outro terminal, ative o mesmo ambiente e execute:

```sh
python simular.py
streamlit run dashboard.py --server.port 8502
```

Abra http://localhost:8502. O banco fica em `data/eventos.db`. Cada execução do simulador adiciona eventos; os alertas consideram os últimos dez minutos em UTC e a consulta lista até 1.000 eventos recentes.

Para a demonstração sem API nem persistência:

```sh
streamlit run demo_publica.py
```

## Executar o simulador cloud

Abra [`simuladores/cloud-security/index.html`](simuladores/cloud-security/index.html) em um navegador moderno no Windows, Linux ou macOS. Não exige instalação, conta Azure ou Node.js para usar a interface.

Os dados ficam em memória e são descartados ao recarregar a página. Veja [regras, comandos de teste e limitações do módulo](simuladores/cloud-security/README.md).

## Testes e integração contínua

Na raiz, com o ambiente Python ativo:

```sh
python -m pytest -q
```

Para o módulo cloud, com Node.js 22 ou 24, também a partir da raiz:

```sh
node --check simuladores/cloud-security/app.js
node simuladores/cloud-security/scripts/security-check.cjs
node --test simuladores/cloud-security/tests/dashboard-ui.test.cjs simuladores/cloud-security/tests/mapping.test.cjs
```

Não é necessário `npm install`. Os testes JavaScript usam módulos nativos e DOM simulado; não substituem testes visuais de navegador.

| Workflow | Configuração |
| --- | --- |
| Testes Python | Python 3.12 em Ubuntu, Windows e macOS: 3 jobs |
| Cloud Security Simulator CI | Node.js 22 e 24 nos três sistemas: 6 jobs |
| CodeQL Security Analysis | Análise estática de Python e JavaScript |
| Secret Detection | Gitleaks no repositório e histórico |
| Dependency Review | Revisão de alterações em dependências em pull requests |
| Dependabot | Atualizações semanais de dependências Python e GitHub Actions |

**Estado de validação:** a configuração dos workflows não comprova aprovação. Consulte a aba [Actions](https://github.com/dhonorio73/dh73-cyberguard-soc/actions) após publicar as alterações. A execução depende da disponibilidade dos recursos e permissões do repositório. O scanner local usa padrões simples e não garante ausência de vulnerabilidades. O módulo cloud não tem dependências npm.

## Docker

```sh
docker compose up --build -d
docker compose exec api python simular.py
```

Abra http://localhost:8502. Para parar, execute `docker compose down`. O volume nomeado mantém os dados entre reinícios; as portas são publicadas em localhost. O Docker executa o SOC Python; o módulo cloud é aberto separadamente no navegador.

## API e importação

| Método | Rota | Função |
| --- | --- | --- |
| GET | `/saude` | Estado básico do serviço |
| GET | `/eventos` | Consulta com filtros opcionais `tipo` e `severidade` |
| POST | `/eventos` | Registra evento validado |
| GET | `/alertas` | Consulta alertas das regras educativas |

O evento utiliza `timestamp` ISO 8601 com fuso, `ip`, `tipo`, `severidade` e `descricao`. Severidades: `baixa`, `media`, `alta`, `critica`. Tipos: `login_falho`, `login_sucesso`, `alteracao_arquivo`, `conexao_suspeita`, `ssh_falho`.

Para importar dados fictícios pelo dashboard, use `exemplo_eventos.csv`: UTF-8, cabeçalho `timestamp,ip,tipo,severidade,descricao`, até 1 MB e 1.000 registros. O lote inteiro é validado antes da gravação. Os alertas do relatório são gerais e refletem a janela de dez minutos no instante da consulta.

## Segurança e escopo

Este projeto é um laboratório para aprendizado e portfólio. Não coleta telemetria real, não varre redes, não bloqueia IPs e não comprova detecção de malware. Os IPs de exemplo são reservados para documentação.

A API não possui autenticação nem limitação de requisições e deve permanecer em ambiente local. Não exponha os serviços na internet nem importe dados sensíveis. A demonstração pública não deve receber logs de clientes.

O módulo cloud não acessa Azure, Entra ID ou Microsoft Sentinel. Resolver um exercício não altera infraestrutura; sua pontuação não equivale ao Secure Score do Microsoft Defender for Cloud. As associações MITRE não confirmam ataques.

## Próximas evoluções

- Validar os workflows nos três sistemas e ampliar testes em navegador real.
- Adicionar cenários educativos de VPN, DNS privado e Key Vault.
- Avaliar uma integração opcional entre o simulador cloud e a API com esquema de eventos definido.
- Antes de qualquer uso real: implementar autenticação, autorização, isolamento de dados, auditoria, backups, retenção e testes de segurança.

## Autoria e licença

**Douglas Honório — Dh73 CyberGuard SOC.**

Distribuído sob a [licença MIT](LICENSE). O módulo Cloud Security Simulator preserva também sua [licença e créditos originais](simuladores/cloud-security/LICENSE).
