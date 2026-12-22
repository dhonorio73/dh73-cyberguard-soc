"use strict";

// Ativos e cenários fictícios: estes dados não representam infraestrutura real.
const servers = [
  {
    "id": "AZ-WEB-01",
    "role": "Web / App Service",
    "tier": "Produção · Nível 1",
    "icon": "web"
  },
  {
    "id": "AZ-DB-01",
    "role": "Banco de dados",
    "tier": "Crítico · Nível 0",
    "icon": "database"
  },
  {
    "id": "AZ-ADM-01",
    "role": "VM administrativa",
    "tier": "Administração · Nível 0",
    "icon": "admin"
  },
  {
    "id": "AZ-LOG-01",
    "role": "Coleta de logs",
    "tier": "Monitoramento · Nível 2",
    "icon": "logs"
  },
  {
    "id": "AZ-BKP-01",
    "role": "Backup e recuperação",
    "tier": "Recuperação · Nível 1",
    "icon": "backup"
  }
];

const cases = [
  {
    "id": "INC-101",
    "sev": "CRÍTICO",
    "server": "AZ-ADM-01",
    "title": "RDP exposto à Internet",
    "description": "Regra NSG permite RDP de qualquer origem para VM administrativa.",
    "evidence": "NSG: source 0.0.0.0/0 → TCP/3389 ALLOW",
    "choices": [
      "Restringir origem e adotar acesso administrativo controlado",
      "Desativar auditoria de rede",
      "Abrir todas as portas para diagnóstico"
    ],
    "correct": 0,
    "why": "Redução de superfície de ataque e princípio do menor privilégio."
  },
  {
    "id": "INC-102",
    "sev": "ALTO",
    "server": "AZ-DB-01",
    "title": "Autenticação suspeita sem MFA",
    "description": "Conta privilegiada acessou a aplicação a partir de um dispositivo não reconhecido.",
    "evidence": "Entra ID fictício: MFA não exigido; novo dispositivo; login incomum",
    "choices": [
      "Ignorar o evento",
      "Revisar a sessão, exigir MFA e avaliar Acesso Condicional",
      "Conceder privilégios adicionais"
    ],
    "correct": 1,
    "why": "A verificação explícita e o controle contextual ajudam a reduzir o risco."
  },
  {
    "id": "INC-103",
    "sev": "ALTO",
    "server": "AZ-WEB-01",
    "title": "Blob com acesso anônimo",
    "description": "Documentos internos podem ser lidos sem autenticação.",
    "evidence": "Blob container: publicAccess=blob; dataClassification=internal",
    "choices": [
      "Compartilhar a URL publicamente",
      "Desabilitar logs",
      "Desabilitar acesso anônimo e restringir permissões"
    ],
    "correct": 2,
    "why": "Proteção de dados e autorização mínima."
  },
  {
    "id": "INC-104",
    "sev": "MÉDIO",
    "server": "AZ-LOG-01",
    "title": "Padrão de login anômalo",
    "description": "O monitoramento identifica falhas consecutivas seguidas de um sucesso incomum.",
    "evidence": "5 tentativas falhas; 1 sucesso; IP de exemplo 198.51.100.24",
    "choices": [
      "Preservar evidências, investigar e conter sessões suspeitas",
      "Apagar registros",
      "Desabilitar detecção"
    ],
    "correct": 0,
    "why": "A investigação exige preservação de evidências e contenção proporcional."
  },
  {
    "id": "INC-105",
    "sev": "BAIXO",
    "server": "AZ-WEB-01",
    "title": "Segredo em configuração",
    "description": "Um scanner local identificou uma credencial fictícia no arquivo de configuração.",
    "evidence": "config.json: DEMO_SECRET_PLACEHOLDER (não é uma chave real)",
    "choices": [
      "Manter no código",
      "Remover e rotacionar; preferir identidade gerenciada/Key Vault",
      "Copiar para um log público"
    ],
    "correct": 1,
    "why": "Gerenciamento seguro e rotação de segredos."
  }
];

// Telemetria sintética com minutos relativos, identidade e IP de documentação.
const seed = [
  [
    "CRÍTICO",
    "AZ-ADM-01",
    "NSG_RULE_EXPOSED",
    0,
    "network",
    "AZ-ADM-01",
    "198.51.100.20"
  ],
  [
    "ALTO",
    "AZ-DB-01",
    "SIGNIN_FAILURE",
    1,
    "identity",
    "admin.contoso",
    "198.51.100.24"
  ],
  [
    "ALTO",
    "AZ-DB-01",
    "SIGNIN_FAILURE",
    2,
    "identity",
    "admin.contoso",
    "198.51.100.24"
  ],
  [
    "ALTO",
    "AZ-DB-01",
    "SIGNIN_FAILURE",
    3,
    "identity",
    "admin.contoso",
    "198.51.100.24"
  ],
  [
    "ALTO",
    "AZ-DB-01",
    "SIGNIN_FAILURE",
    4,
    "identity",
    "admin.contoso",
    "198.51.100.24"
  ],
  [
    "ALTO",
    "AZ-DB-01",
    "SIGNIN_FAILURE",
    5,
    "identity",
    "admin.contoso",
    "198.51.100.24"
  ],
  [
    "ALTO",
    "AZ-DB-01",
    "SIGNIN_SUCCESS",
    7,
    "identity",
    "admin.contoso",
    "198.51.100.24"
  ],
  [
    "ALTO",
    "AZ-ADM-01",
    "ADMIN_SIGNIN_SUCCESS",
    8,
    "identity",
    "AZ-ADM-01",
    "198.51.100.20"
  ],
  [
    "ALTO",
    "AZ-WEB-01",
    "BLOB_PUBLIC_ENABLED",
    9,
    "storage",
    "contoso-docs",
    "203.0.113.15"
  ],
  [
    "MÉDIO",
    "AZ-WEB-01",
    "BLOB_ANONYMOUS_READ",
    10,
    "storage",
    "contoso-docs",
    "203.0.113.15"
  ],
  [
    "BAIXO",
    "AZ-LOG-01",
    "HEARTBEAT_OK",
    11,
    "system",
    "AZ-LOG-01",
    ""
  ]
];

// Associações MITRE educativas; os IDs indicam hipóteses, não confirmação de ataque.
const caseMitre = {
  "INC-101": [
    "T1078"
  ],
  "INC-102": [
    "T1078"
  ],
  "INC-103": [
    "T1530"
  ],
  "INC-104": [
    "T1110.001"
  ],
  "INC-105": []
};

const mitreCatalog = {
  "T1110.001": {
    "name": "Password Guessing",
    "tactic": "Credential Access",
    "url": "https://attack.mitre.org/techniques/T1110/001/"
  },
  "T1078": {
    "name": "Valid Accounts",
    "tactic": "Initial Access / Persistence",
    "url": "https://attack.mitre.org/techniques/T1078/"
  },
  "T1530": {
    "name": "Data from Cloud Storage",
    "tactic": "Collection",
    "url": "https://attack.mitre.org/techniques/T1530/"
  }
};

const ruleMitre = {
  "AUTH-001": [
    "T1110.001",
    "T1078"
  ],
  "NET-002": [
    "T1078"
  ],
  "DATA-003": [
    "T1530"
  ]
};

// Estado da sessão: os exercícios e eventos são descartados ao reiniciar a página.
const $ = (id) => document.getElementById(id);
const levelClass = { CRÍTICO: 'critical', ALTO: 'high', MÉDIO: 'medium', BAIXO: 'low' };
const severityOrder = ['CRÍTICO', 'ALTO', 'MÉDIO', 'BAIXO'];
let done = new Set();
let logs = [];
let alerts = [];

// Elementos compartilhados mantêm tabelas e cartões com a mesma apresentação.
function severityBadge(level) {
  const badge = document.createElement('span');
  badge.className = 'severity ' + levelClass[level];
  badge.textContent = level;
  return badge;
}

function appendCells(row, values) {
  values.forEach((value) => {
    const cell = document.createElement('td');
    cell.textContent = value;
    row.append(cell);
  });
}

function addMitreLinks(parent, techniques) {
  techniques.forEach((technique, index) => {
    if (index) parent.append(document.createTextNode(' · '));
    const link = document.createElement('a');
    link.href = technique.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = technique.id;
    link.title = technique.name + ' | ' + technique.tactic;
    link.className = 'mitre-link';
    parent.append(link);
  });
}

function mitreForRule(rule) {
  const id = rule.split(' ')[0];
  return (ruleMitre[id] || []).map((code) => ({ id: code, ...mitreCatalog[code] }));
}

// Conversão única para os eventos iniciais e os lotes inseridos pelo analista.
function eventFromRow([level, server, event, minute, source, entity, ip]) {
  return { level, server, event, minute, time: 'T+' + minute + 'm', source, entity, ip };
}

function addLog(level, server, event, time = 'agora') {
  logs.unshift({ level, server, event, time, minute: 100 + logs.length, source: 'analyst', entity: server, ip: '' });
  renderLogs();
}

// Filtra o conteúdo visível; o indicador geral continua contando todos os logs.
function renderLogs() {
  const filter = $('level').value;
  const term = $('search').value.toLowerCase();
  const container = $('logRows');
  container.replaceChildren();
  const matches = logs.filter((log) =>
    (filter === 'ALL' || log.level === filter) &&
    [log.server, log.event, log.level, log.entity, log.ip].join(' ').toLowerCase().includes(term)
  );

  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'muted tiny';
    empty.textContent = 'Nenhum evento corresponde aos filtros.';
    container.append(empty);
  }

  matches.forEach((log) => {
    const line = document.createElement('div');
    line.className = 'logline';
    line.append(
      document.createTextNode(log.time + '  '),
      severityBadge(log.level),
      document.createTextNode('  ' + log.server + '  ' + log.event + '  ' + (log.entity || '') + '  ' + (log.ip || ''))
    );
    container.append(line);
  });
  $('logCount').textContent = logs.length;
}

// O risco de um ativo deriva dos exercícios abertos, sem varredura ou avaliação real.
function serverRisk(server) {
  const incidents = cases.filter((item) => item.server === server.id && !done.has(item.id));
  const severity = severityOrder.find((level) => incidents.some((item) => item.sev === level));
  return { incidents, severity };
}

function renderServers() {
  const container = $('serverRows');
  container.replaceChildren();
  servers.forEach((server) => {
    const { incidents, severity } = serverRisk(server);
    const card = document.createElement('article');
    card.className = 'server-card ' + (severity ? 'server-' + levelClass[severity] : 'server-clear');
    const header = document.createElement('div');
    header.className = 'server-heading';
    const icon = document.createElement('img');
    icon.src = 'icons/' + server.icon + '.svg';
    icon.alt = '';
    icon.width = 34;
    icon.height = 34;
    const identity = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = server.id;
    const role = document.createElement('div');
    role.className = 'muted tiny';
    role.textContent = server.role;
    identity.append(name, role);
    header.append(icon, identity);
    const tier = document.createElement('p');
    tier.className = 'tiny muted';
    tier.textContent = server.tier;
    const status = document.createElement('p');
    status.className = 'server-risk';
    status.textContent = severity ? 'Vulnerável (simulação) · ' + severity : 'Sem alertas simulados';
    const count = document.createElement('p');
    count.className = 'tiny muted';
    count.textContent = incidents.length + ' incidente(s) aberto(s)';
    card.append(header, tier, status, count);

    if (incidents.length) {
      const investigate = document.createElement('button');
      investigate.type = 'button';
      investigate.className = 'btn server-investigate';
      investigate.textContent = 'Investigar ' + incidents[0].id;
      investigate.addEventListener('click', () => {
        $('caseSelect').value = incidents[0].id;
        renderCase();
        $('caseSelect').focus?.();
      });
      card.append(investigate);
    }
    container.append(card);
  });
}

// Indicadores e tabela são atualizados juntos após uma resposta ou reinício.
function update() {
  const open = cases.filter((item) => !done.has(item.id));
  $('openCount').textContent = open.length;
  $('score').textContent = (done.size * 20) + '/100';
  $('scorebar').style.width = (done.size * 20) + '%';
  $('serverCount').textContent = servers.length;
  $('sidebarAssets').textContent = servers.length;
  $('sidebarIncidents').textContent = open.length;
  $('incidentRows').replaceChildren();

  cases.forEach((item) => {
    const row = document.createElement('tr');
    appendCells(row, [item.id, item.title, item.server]);
    const severity = document.createElement('td');
    severity.append(severityBadge(item.sev));
    const status = document.createElement('td');
    const resolved = done.has(item.id);
    status.textContent = resolved ? '✓ Resolvido' : '● Aberto';
    status.className = resolved ? 'ok' : 'muted';
    row.append(severity, status);
    $('incidentRows').append(row);
  });
  renderServers();
}

// A resposta altera somente o estado do treinamento e registra a decisão no log.
function answerCase(item, choiceIndex) {
  if (done.has(item.id)) return;
  if (choiceIndex === item.correct) {
    done.add(item.id);
    $('feedback').className = 'result ok';
    $('feedback').textContent = '✓ Correção aprovada. ' + item.why;
    addLog('BAIXO', item.server, 'INCIDENT_RESOLVED ' + item.id);
    update();
    $('choices').querySelectorAll('button').forEach((button) => { button.disabled = true; });
  } else {
    $('feedback').className = 'result err';
    $('feedback').textContent = '✗ Ação inadequada. Reavalie o menor privilégio e a preservação de evidências.';
    addLog(item.sev, item.server, 'INCORRECT_RESPONSE ' + item.id);
  }
}

function renderCase() {
  const item = cases.find((candidate) => candidate.id === $('caseSelect').value);
  $('caseTag').textContent = item.sev + ' · ' + item.id;
  $('caseTitle').textContent = item.title;
  $('caseDescription').textContent = item.description;
  $('caseEvidence').textContent = item.evidence;
  const mitre = $('caseMitre');
  mitre.replaceChildren(document.createTextNode('MITRE ATT&CK (hipótese): '));
  const techniques = (caseMitre[item.id] || []).map((id) => ({ id, ...mitreCatalog[id] }));
  if (techniques.length) addMitreLinks(mitre, techniques);
  else mitre.append(document.createTextNode('Sem associação específica neste cenário'));

  const resolved = done.has(item.id);
  $('feedback').textContent = resolved ? '✓ Caso resolvido. Escolha outro incidente.' : '';
  $('feedback').className = 'result ' + (resolved ? 'ok' : '');
  $('choices').replaceChildren();
  item.choices.forEach((text, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice';
    button.textContent = (index + 1) + '. ' + text;
    button.disabled = resolved;
    button.addEventListener('click', () => answerCase(item, index));
    $('choices').append(button);
  });
}

// Motor puro: ordena uma cópia dos eventos e retorna um alerta por regra/entidade.
function correlate(events) {
  const ordered = events.filter((event) => Number.isFinite(event.minute))
    .slice().sort((first, second) => first.minute - second.minute);
  const result = [];
  const seen = new Set();

  function emit(rule, entity, severity, evidence) {
    const key = rule + '|' + entity;
    if (seen.has(key)) return;
    seen.add(key);
    const minutes = evidence.map((event) => event.minute);
    result.push({
      rule, entity, sev: severity, mitre: mitreForRule(rule),
      window: (Math.max(...minutes) - Math.min(...minutes)) + ' min',
      evidence: evidence.map((event) => event.event + '@' + event.minute).join(', '),
    });
  }

  // AUTH-001: um sucesso da mesma identidade/IP interrompe a sequência anterior.
  for (const [index, success] of ordered.entries()) {
    if (success.event !== 'SIGNIN_SUCCESS') continue;
    const history = ordered.slice(0, index).filter((event) =>
      event.entity === success.entity && event.ip === success.ip &&
      ['SIGNIN_FAILURE', 'SIGNIN_SUCCESS'].includes(event.event)
    );
    const lastSuccess = history.findLastIndex((event) => event.event === 'SIGNIN_SUCCESS');
    const failures = history.slice(lastSuccess + 1).filter((event) =>
      event.event === 'SIGNIN_FAILURE' && success.minute - event.minute <= 10
    );
    if (failures.length >= 5) {
      emit('AUTH-001 · Falhas + sucesso', success.entity + ' / ' + success.ip, 'ALTO', [...failures, success]);
    }
  }

  // NET-002: exposição e acesso ao mesmo servidor em até quinze minutos.
  for (const exposure of ordered.filter((event) => event.event === 'NSG_RULE_EXPOSED')) {
    const access = ordered.find((event) =>
      event.event === 'ADMIN_SIGNIN_SUCCESS' && event.server === exposure.server &&
      event.minute >= exposure.minute && event.minute - exposure.minute <= 15
    );
    if (access) emit('NET-002 · Exposição + acesso', exposure.server, 'CRÍTICO', [exposure, access]);
  }

  // DATA-003: exposição e leitura anônima do mesmo contêiner em até trinta minutos.
  for (const exposure of ordered.filter((event) => event.event === 'BLOB_PUBLIC_ENABLED')) {
    const access = ordered.find((event) =>
      event.event === 'BLOB_ANONYMOUS_READ' && event.entity === exposure.entity &&
      event.minute >= exposure.minute && event.minute - exposure.minute <= 30
    );
    if (access) emit('DATA-003 · Exposição + leitura', exposure.entity, 'ALTO', [exposure, access]);
  }
  return result;
}

function renderSIEM() {
  const body = $('siemRows');
  body.replaceChildren();
  $('siemCount').textContent = alerts.length + ' alerta(s) correlacionado(s)';
  if (!alerts.length) {
    const row = document.createElement('tr');
    const empty = document.createElement('td');
    empty.colSpan = 6;
    empty.textContent = 'Nenhum alerta correlacionado nesta execução.';
    row.append(empty);
    body.append(row);
  }

  alerts.forEach((alert) => {
    const row = document.createElement('tr');
    appendCells(row, [alert.rule, alert.entity, alert.window]);
    const severity = document.createElement('td');
    severity.append(severityBadge(alert.sev));
    const mitre = document.createElement('td');
    addMitreLinks(mitre, alert.mitre);
    row.append(severity, mitre);
    appendCells(row, [alert.evidence]);
    body.append(row);
  });
}

function runCorrelation() {
  alerts = correlate(logs);
  renderSIEM();
  $('siemInfo').textContent = 'Analisados ' + logs.length + ' eventos. Regras determinísticas locais, sem integração com Microsoft Sentinel.';
}

// Injeta a mesma sequência didática sem acessar máquinas ou serviços externos.
function injectEvents() {
  const base = 200 + logs.length;
  for (let offset = 0; offset <= 5; offset += 1) {
    const success = offset === 5;
    logs.push(eventFromRow([
      success ? 'ALTO' : 'MÉDIO', 'AZ-DB-01', success ? 'SIGNIN_SUCCESS' : 'SIGNIN_FAILURE',
      base + offset, 'identity', 'operador.demo', '192.0.2.45',
    ]));
  }
  renderLogs();
  runCorrelation();
}

// Exporta apenas o estado fictício atual; a URL temporária é liberada após o download.
function exportReport() {
  const report = {
    project: 'DarkPulse V9 - Dh73 CyberGuard SOC', synthetic: true,
    score: done.size * 20, resolved: [...done], servers, logs, correlatedAlerts: alerts,
  };
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const download = document.createElement('a');
  download.href = url;
  download.download = 'darkpulse-v9-report.json';
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// Reiniciar restaura eventos, decisões, filtros e o resumo lateral.
function init() {
  $('level').value = 'ALL';
  $('search').value = '';
  $('siemInfo').textContent = 'Execute a correlação para analisar os eventos.';
  done = new Set();
  logs = seed.map(eventFromRow);
  alerts = [];
  update();
  renderLogs();
  renderCase();
  renderSIEM();
}

// Os ouvintes são registrados uma única vez; reiniciar não duplica interações.
function setupInterface() {
  cases.forEach((item) => {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = item.id + ' · ' + item.title;
    $('caseSelect').append(option);
  });
  $('caseSelect').addEventListener('change', renderCase);
  $('level').addEventListener('change', renderLogs);
  $('search').addEventListener('input', renderLogs);
  $('reset').addEventListener('click', init);
  $('correlate').addEventListener('click', runCorrelation);
  $('inject').addEventListener('click', injectEvents);
  $('download').addEventListener('click', exportReport);
  init();
}

// Permite testar o motor real no Node.js sem recortar trechos pelo formato do código.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { mitreCatalog, ruleMitre, caseMitre, mitreForRule, correlate };
}
if (typeof document !== 'undefined') setupInterface();
