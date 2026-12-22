# DarkPulse V9 — Cloud Security Simulator

*See the invisible. Detect the threat. Defend the cloud.*

Módulo de treinamento do **Dh73 CyberGuard SOC**, com cenários fictícios de segurança em nuvem. Funciona de forma independente da API Python.

## Executar

Abra `index.html` em Chrome, Edge ou Firefox. A interface usa HTML, CSS e JavaScript e pode ser utilizada no Windows, Linux ou macOS. Não exige instalação do Azure ou Node.js.

O mapa mostra cinco ativos fictícios com ícones. O risco de cada cartão é a maior severidade entre seus incidentes ainda abertos. O ativo de backup começa sem alertas; isso não comprova ausência de vulnerabilidades. Resolver um exercício atualiza o cartão, e o botão Investigar abre o caso correspondente.

A barra lateral mostra ativos e incidentes abertos. Máscaras digitais decorativas descem ao fundo; a animação é desativada pela preferência de movimento reduzido e em telas pequenas.

Selecione um incidente, examine as evidências e escolha uma resposta. Execute a correlação para consultar alertas, simule novos eventos ou exporte um relatório JSON. A pontuação representa a conclusão dos cinco exercícios. Recarregar ou reiniciar descarta o progresso; o botão Reiniciar também limpa filtros e correlações.

## Regras de correlação

| Regra | Condição | Janela |
| --- | --- | --- |
| AUTH-001 | Pelo menos cinco falhas consecutivas, seguidas de sucesso, para a mesma identidade e IP | 10 minutos |
| NET-002 | Exposição administrativa seguida de acesso ao mesmo servidor | 15 minutos |
| DATA-003 | Armazenamento público seguido de leitura anônima do mesmo contêiner | 30 minutos |

Na AUTH-001, um sucesso intermediário da mesma identidade e IP interrompe a sequência. Eventos de outras identidades não a interrompem. Os minutos são relativos e sintéticos; em empates, preserva-se a ordem de entrada. A correlação exibe um alerta por regra e entidade em cada execução.

As associações MITRE ATT&CK são hipóteses educativas: T1110.001 e T1078 para autenticação, T1078 para possível uso de conta no acesso administrativo e T1530 para possível coleta de dados. Uma exposição de rede isolada não demonstra uso de conta válida.

## Testes

Com Node.js 22 ou 24, dentro desta pasta:

```sh
node --check app.js
node scripts/security-check.cjs
node --test tests/dashboard-ui.test.cjs tests/mapping.test.cjs
```

Os comandos são iguais no PowerShell e em terminais Linux/macOS. Não há pacotes npm para instalar. Os testes cobrem regras, janelas, mapeamentos, decisões, filtros, busca, reinício e exportação. Os testes de interface usam DOM simulado e não validam aparência em navegador real.

Os workflows ficam em `.github/workflows/` na raiz do repositório, com testes Node.js 22/24 em Ubuntu, Windows e macOS. CodeQL, Gitleaks, Dependency Review e Dependabot complementam a configuração. Consulte a aba Actions para resultados; arquivos configurados não significam execução aprovada.

## Estrutura

- `index.html`: interface e estilos responsivos.
- `styles.css` e `eye.svg`: identidade visual DarkPulse.
- `app.js`: dados, estado e funções nomeadas para renderização, decisões, correlação e exportação.
- `icons/`: ícones SVG locais dos ativos e da animação decorativa.
- `tests/`: testes nativos do Node.js.
- `scripts/security-check.cjs`: busca simples de padrões potencialmente inseguros.
- `LICENSE`: licença MIT original.

## Limitações

Não recebe telemetria, não persiste dados, não conecta à API Flask e não modifica recursos de nuvem. Links MITRE abrem referências externas quando acionados. O scanner local é complementar e pode produzir falsos positivos e negativos.

## Evolução

- Validar execuções remotas de CI e testar navegadores reais.
- Ampliar a cobertura de interações em navegadores reais.
- Ampliar cenários educativos e avaliar integração opcional com a API.

Distribuído sob a [licença MIT original](LICENSE), com os créditos preservados.
