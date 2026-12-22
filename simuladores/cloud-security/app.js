"use strict";
const servers=[{id:'AZ-WEB-01',role:'Web / App Service',tier:'Produção · Nível 1',health:'Operacional',cls:''},{id:'AZ-DB-01',role:'Banco de dados',tier:'Crítico · Nível 0',health:'Atenção',cls:'warn'},{id:'AZ-ADM-01',role:'VM administrativa',tier:'Administração · Nível 0',health:'Risco',cls:'danger'},{id:'AZ-LOG-01',role:'Coleta de logs',tier:'Monitoramento · Nível 2',health:'Operacional',cls:''}];
const cases=[
{id:'INC-101',sev:'CRÍTICO',server:'AZ-ADM-01',title:'RDP exposto à Internet',description:'Regra NSG permite RDP de qualquer origem para VM administrativa.',evidence:'NSG: source 0.0.0.0/0 → TCP/3389 ALLOW',choices:['Restringir origem e adotar acesso administrativo controlado','Desativar auditoria de rede','Abrir todas as portas para diagnóstico'],correct:0,why:'Redução de superfície de ataque e princípio do menor privilégio.'},
{id:'INC-102',sev:'ALTO',server:'AZ-DB-01',title:'Autenticação suspeita sem MFA',description:'Conta privilegiada acessou a aplicação a partir de um dispositivo não reconhecido.',evidence:'Entra ID fictício: MFA não exigido; novo dispositivo; login incomum',choices:['Ignorar o evento','Revisar a sessão, exigir MFA e avaliar Acesso Condicional','Conceder privilégios adicionais'],correct:1,why:'A verificação explícita e o controle contextual ajudam a reduzir o risco.'},
{id:'INC-103',sev:'ALTO',server:'AZ-WEB-01',title:'Blob com acesso anônimo',description:'Documentos internos podem ser lidos sem autenticação.',evidence:'Blob container: publicAccess=blob; dataClassification=internal',choices:['Compartilhar a URL publicamente','Desabilitar logs','Desabilitar acesso anônimo e restringir permissões'],correct:2,why:'Proteção de dados e autorização mínima.'},
{id:'INC-104',sev:'MÉDIO',server:'AZ-LOG-01',title:'Padrão de login anômalo',description:'O monitoramento identifica falhas consecutivas seguidas de um sucesso incomum.',evidence:'5 tentativas falhas; 1 sucesso; IP de exemplo 198.51.100.24',choices:['Preservar evidências, investigar e conter sessões suspeitas','Apagar registros','Desabilitar detecção'],correct:0,why:'A investigação exige preservação de evidências e contenção proporcional.'},
{id:'INC-105',sev:'BAIXO',server:'AZ-WEB-01',title:'Segredo em configuração',description:'Um scanner local identificou uma credencial fictícia no arquivo de configuração.',evidence:'config.json: DEMO_SECRET_PLACEHOLDER (não é uma chave real)',choices:['Manter no código','Remover e rotacionar; preferir identidade gerenciada/Key Vault','Copiar para um log público'],correct:1,why:'Gerenciamento seguro e rotação de segredos.'}
];
const seed=[
['CRÍTICO','AZ-ADM-01','NSG_RULE_EXPOSED',0,'network','AZ-ADM-01','198.51.100.20'],
['ALTO','AZ-DB-01','SIGNIN_FAILURE',1,'identity','admin.contoso','198.51.100.24'],
['ALTO','AZ-DB-01','SIGNIN_FAILURE',2,'identity','admin.contoso','198.51.100.24'],
['ALTO','AZ-DB-01','SIGNIN_FAILURE',3,'identity','admin.contoso','198.51.100.24'],
['ALTO','AZ-DB-01','SIGNIN_FAILURE',4,'identity','admin.contoso','198.51.100.24'],
['ALTO','AZ-DB-01','SIGNIN_FAILURE',5,'identity','admin.contoso','198.51.100.24'],
['ALTO','AZ-DB-01','SIGNIN_SUCCESS',7,'identity','admin.contoso','198.51.100.24'],
['ALTO','AZ-ADM-01','ADMIN_SIGNIN_SUCCESS',8,'identity','AZ-ADM-01','198.51.100.20'],
['ALTO','AZ-WEB-01','BLOB_PUBLIC_ENABLED',9,'storage','contoso-docs','203.0.113.15'],
['MÉDIO','AZ-WEB-01','BLOB_ANONYMOUS_READ',10,'storage','contoso-docs','203.0.113.15'],
['BAIXO','AZ-LOG-01','HEARTBEAT_OK',11,'system','AZ-LOG-01','']
];
const $=id=>document.getElementById(id);let done=new Set(),logs=[];const levelClass={'CRÍTICO':'critical','ALTO':'high','MÉDIO':'medium','BAIXO':'low'};
function addLog(level,server,event,time='agora'){logs.unshift({level,server,event,time,minute:100+logs.length,source:'analyst',entity:server,ip:''});renderLogs()}
function renderLogs(){const filter=$('level').value,term=$('search').value.toLowerCase();$('logRows').replaceChildren();const matches=logs.filter(l=>(filter==='ALL'||l.level===filter)&&[l.server,l.event,l.level,l.entity,l.ip].join(' ').toLowerCase().includes(term));if(!matches.length){const p=document.createElement('p');p.className='muted tiny';p.textContent='Nenhum evento corresponde aos filtros.';$('logRows').append(p)}matches.forEach(l=>{const d=document.createElement('div');d.className='logline';const badge=document.createElement('span');badge.className='severity '+levelClass[l.level];badge.textContent=l.level;d.append(document.createTextNode(l.time+'  '),badge,document.createTextNode('  '+l.server+'  '+l.event+'  '+(l.entity||'')+'  '+(l.ip||'')));$('logRows').append(d)});$('logCount').textContent=logs.length}
function update(){const open=cases.filter(c=>!done.has(c.id));$('openCount').textContent=open.length;$('score').textContent=(done.size*20)+'/100';$('scorebar').style.width=(done.size*20)+'%';$('serverCount').textContent=servers.length;$('incidentRows').replaceChildren();cases.forEach(c=>{const tr=document.createElement('tr');[c.id,c.title,c.server].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.append(td)});const td=document.createElement('td'),b=document.createElement('span');b.className='severity '+levelClass[c.sev];b.textContent=c.sev;td.append(b);tr.append(td);const status=document.createElement('td');status.textContent=done.has(c.id)?'✓ Resolvido':'● Aberto';status.className=done.has(c.id)?'ok':'muted';tr.append(status);$('incidentRows').append(tr)})}
const caseMitre={'INC-101':['T1078'],'INC-102':['T1078'],'INC-103':['T1530'],'INC-104':['T1110.001'],'INC-105':[]};
function renderCase(){const c=cases.find(x=>x.id===$('caseSelect').value);$('caseTag').textContent=c.sev+' · '+c.id;$('caseTitle').textContent=c.title;$('caseDescription').textContent=c.description;$('caseEvidence').textContent=c.evidence;const cm=$('caseMitre');cm.replaceChildren();cm.append(document.createTextNode('MITRE ATT&CK (hipótese): '));const tech=(caseMitre[c.id]||[]).map(id=>({id,...mitreCatalog[id]}));if(tech.length)addMitreLinks(cm,tech);else cm.append(document.createTextNode('Sem associação específica neste cenário')); $('feedback').textContent=done.has(c.id)?'✓ Caso resolvido. Escolha outro incidente.':'';$('feedback').className='result '+(done.has(c.id)?'ok':'');$('choices').replaceChildren();c.choices.forEach((text,i)=>{const b=document.createElement('button');b.type='button';b.className='choice';b.textContent=(i+1)+'. '+text;b.disabled=done.has(c.id);b.addEventListener('click',()=>{if(done.has(c.id))return;if(i===c.correct){done.add(c.id);$('feedback').className='result ok';$('feedback').textContent='✓ Correção aprovada. '+c.why;addLog('BAIXO',c.server,'INCIDENT_RESOLVED '+c.id);update();$('choices').querySelectorAll('button').forEach(x=>x.disabled=true)}else{$('feedback').className='result err';$('feedback').textContent='✗ Ação inadequada. Reavalie o menor privilégio e a preservação de evidências.';addLog(c.sev,c.server,'INCORRECT_RESPONSE '+c.id)}});$('choices').append(b)})}
const mitreCatalog={
 'T1110.001':{name:'Password Guessing',tactic:'Credential Access',url:'https://attack.mitre.org/techniques/T1110/001/'},
 'T1078':{name:'Valid Accounts',tactic:'Initial Access / Persistence',url:'https://attack.mitre.org/techniques/T1078/'},
 'T1530':{name:'Data from Cloud Storage',tactic:'Collection',url:'https://attack.mitre.org/techniques/T1530/'}
};
const ruleMitre={'AUTH-001':['T1110.001','T1078'],'NET-002':['T1078'],'DATA-003':['T1530']};
function mitreForRule(rule){const id=rule.split(' ')[0];return (ruleMitre[id]||[]).map(code=>({id:code,...mitreCatalog[code]}))}
function addMitreLinks(parent,techniques){techniques.forEach((t,i)=>{if(i)parent.append(document.createTextNode(' · '));const a=document.createElement('a');a.href=t.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=t.id;a.title=t.name+' | '+t.tactic;a.style.color='#77e5e0';parent.append(a)})}
let alerts=[];
// Deterministic detection rules: event types, shared entity, time windows.
function correlate(events){
 const ordered=events.filter(e=>Number.isFinite(e.minute)).slice().sort((a,b)=>a.minute-b.minute);
 const out=[];const seen=new Set();
 function emit(rule,entity,sev,ev){const ids=ev.map(x=>x.event+'@'+x.minute);const key=rule+'|'+entity;if(seen.has(key))return;seen.add(key);out.push({rule,entity,sev,mitre:mitreForRule(rule),window:Math.max(...ev.map(x=>x.minute))-Math.min(...ev.map(x=>x.minute))+' min',evidence:ids.join(', ')});}
 // Five failed sign-ins followed by success for the same identity and IP within 10 min.
 for(const [index,s] of ordered.entries()){
  if(s.event!=='SIGNIN_SUCCESS')continue;
  const history=ordered.slice(0,index).filter(e=>e.entity===s.entity&&e.ip===s.ip&&['SIGNIN_FAILURE','SIGNIN_SUCCESS'].includes(e.event));
  const lastSuccess=history.findLastIndex(e=>e.event==='SIGNIN_SUCCESS');
  const failures=history.slice(lastSuccess+1).filter(e=>e.event==='SIGNIN_FAILURE'&&s.minute-e.minute<=10);
  if(failures.length>=5)emit('AUTH-001 · Falhas + sucesso',s.entity+' / '+s.ip,'ALTO',[...failures,s]);
 }
 // An exposed administrative port followed by admin sign-in on the same asset within 15 min.
 for(const n of ordered.filter(e=>e.event==='NSG_RULE_EXPOSED')){
  const s=ordered.find(e=>e.event==='ADMIN_SIGNIN_SUCCESS'&&e.server===n.server&&e.minute>=n.minute&&e.minute-n.minute<=15);
  if(s)emit('NET-002 · Exposição + acesso',n.server,'CRÍTICO',[n,s]);
 }
 // Public storage followed by anonymous access to the same container within 30 min.
 for(const n of ordered.filter(e=>e.event==='BLOB_PUBLIC_ENABLED')){
  const s=ordered.find(e=>e.event==='BLOB_ANONYMOUS_READ'&&e.entity===n.entity&&e.minute>=n.minute&&e.minute-n.minute<=30);
  if(s)emit('DATA-003 · Exposição + leitura',n.entity,'ALTO',[n,s]);
 }
 return out;
}
function renderSIEM(){const body=$('siemRows');body.replaceChildren();$('siemCount').textContent=alerts.length+' alerta(s) correlacionado(s)';if(!alerts.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=6;td.textContent='Nenhum alerta correlacionado nesta execução.';tr.append(td);body.append(tr)}alerts.forEach(a=>{const tr=document.createElement('tr');[a.rule,a.entity,a.window].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.append(td)});const td=document.createElement('td'),b=document.createElement('span');b.className='severity '+levelClass[a.sev];b.textContent=a.sev;td.append(b);tr.append(td);const mitre=document.createElement('td');addMitreLinks(mitre,a.mitre);tr.append(mitre);const evidence=document.createElement('td');evidence.textContent=a.evidence;tr.append(evidence);body.append(tr)})}
function runCorrelation(){alerts=correlate(logs);renderSIEM();$('siemInfo').textContent='Analisados '+logs.length+' eventos. Regras determinísticas locais, sem integração com Microsoft Sentinel.';}
function injectEvents(){const base=200+logs.length;const synthetic=[['MÉDIO','AZ-DB-01','SIGNIN_FAILURE',base,'identity','operador.demo','192.0.2.45'],['MÉDIO','AZ-DB-01','SIGNIN_FAILURE',base+1,'identity','operador.demo','192.0.2.45'],['MÉDIO','AZ-DB-01','SIGNIN_FAILURE',base+2,'identity','operador.demo','192.0.2.45'],['MÉDIO','AZ-DB-01','SIGNIN_FAILURE',base+3,'identity','operador.demo','192.0.2.45'],['MÉDIO','AZ-DB-01','SIGNIN_FAILURE',base+4,'identity','operador.demo','192.0.2.45'],['ALTO','AZ-DB-01','SIGNIN_SUCCESS',base+5,'identity','operador.demo','192.0.2.45']];synthetic.forEach(l=>logs.push({level:l[0],server:l[1],event:l[2],minute:l[3],time:'T+'+l[3]+'m',source:l[4],entity:l[5],ip:l[6]}));renderLogs();runCorrelation()}
function init(){$('level').value='ALL';$('search').value='';$('siemInfo').textContent='Execute a correlação para analisar os eventos.';done=new Set();logs=[];seed.forEach(l=>logs.push({level:l[0],server:l[1],event:l[2],time:'T+'+l[3]+'m',minute:l[3],source:l[4],entity:l[5],ip:l[6]}));alerts=[];update();renderLogs();renderCase();renderSIEM()}
servers.forEach(s=>{const d=document.createElement('div');d.className='server';const left=document.createElement('div');const title=document.createElement('strong');title.textContent=s.id;const sub=document.createElement('div');sub.className='muted tiny';sub.textContent=s.role+' · '+s.tier;left.append(title,sub);const right=document.createElement('div');right.className='tiny';const dot=document.createElement('span');dot.className='dot '+s.cls;right.append(dot,document.createTextNode(s.health));d.append(left,right);$('serverRows').append(d)});cases.forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.id+' · '+c.title;$('caseSelect').append(o)});$('caseSelect').addEventListener('change',renderCase);$('level').addEventListener('change',renderLogs);$('search').addEventListener('input',renderLogs);$('reset').addEventListener('click',init);$('correlate').addEventListener('click',runCorrelation);$('inject').addEventListener('click',injectEvents);$('download').addEventListener('click',()=>{const report={project:'DarkPulse V9 - Dh73 CyberGuard SOC',synthetic:true,score:done.size*20,resolved:[...done],servers,logs,correlatedAlerts:alerts};const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='darkpulse-v9-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)});init();
