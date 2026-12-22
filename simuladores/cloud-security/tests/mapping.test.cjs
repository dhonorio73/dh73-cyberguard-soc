"use strict";
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
// Extract the actual mapping and detection functions used by the browser.
// This avoids maintaining a second copy of the production rules in tests.
const source=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
function between(start,end){const a=source.indexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a,`Missing source markers: ${start}`);return source.slice(a,b)}
const definitions=between('const mitreCatalog=', 'let alerts=[];');
const correlation=between('function correlate(events){','function renderSIEM()');
const cases=between('const caseMitre=', 'function renderCase()');
const context=vm.createContext({});
vm.runInContext(definitions+'\n'+correlation+'\n'+cases+'\nthis.api={mitreCatalog,ruleMitre,caseMitre,mitreForRule,correlate};',context);
const {mitreCatalog,ruleMitre,caseMitre,mitreForRule,correlate}=context.api;
const e=(event,minute,entity,ip='198.51.100.24',server='AZ-DB-01')=>({event,minute,entity,ip,server});
const ids=arr=>Array.from(arr,x=>x.id);
const plain=arr=>JSON.parse(JSON.stringify(arr));

test('IDs MITRE válidos e URLs oficiais HTTPS para todos os mapeamentos',()=>{
 for(const [id,meta] of Object.entries(mitreCatalog)){
  assert.match(id,/^T\d{4}(?:\.\d{3})?$/);
  assert.equal(meta.url,`https://attack.mitre.org/techniques/${id.replace('.','/')}/`);
  assert.ok(meta.name&&meta.tactic);
 }
});
test('todas as regras SIEM referenciam IDs cadastrados, sem duplicatas',()=>{
 assert.deepEqual(Object.keys(ruleMitre).sort(),['AUTH-001','DATA-003','NET-002']);
 for(const list of Object.values(ruleMitre)){
  assert.equal(new Set(list).size,list.length);
  for(const id of list)assert.ok(mitreCatalog[id],id);
 }
});
test('todos os casos guiados têm mapeamento explícito ou lista vazia',()=>{
 assert.deepEqual(Object.keys(caseMitre).sort(),['INC-101','INC-102','INC-103','INC-104','INC-105']);
 for(const list of Object.values(caseMitre))for(const id of list)assert.ok(mitreCatalog[id],id);
 assert.equal(caseMitre['INC-105'].length,0);
});
test('AUTH-001 mapeia T1110.001 e T1078',()=>assert.deepEqual(ids(mitreForRule('AUTH-001 · Falhas + sucesso')),['T1110.001','T1078']));
test('NET-002 mapeia T1078 como hipótese',()=>assert.deepEqual(ids(mitreForRule('NET-002 · Exposição + acesso')),['T1078']));
test('DATA-003 mapeia T1530',()=>assert.deepEqual(ids(mitreForRule('DATA-003 · Exposição + leitura')),['T1530']));
test('regra desconhecida não inventa técnica',()=>assert.equal(mitreForRule('UNKNOWN-999').length,0));
test('correlação AUTH exige 5 falhas, mesmo usuário e IP, seguidas de sucesso em até 10 minutos',()=>{
 const events=[1,2,3,4,5].map(n=>e('SIGNIN_FAILURE',n,'alice'));
 events.push(e('SIGNIN_SUCCESS',7,'alice'));
 const result=plain(correlate(events));
 assert.equal(result.length,1);assert.deepEqual(ids(result[0].mitre),['T1110.001','T1078']);
 assert.equal(correlate(events.slice(1)).length,0);
 assert.equal(correlate([...events.slice(0,5),e('SIGNIN_SUCCESS',7,'alice','203.0.113.9')]).length,0);
 assert.equal(correlate([...events.slice(0,5),e('SIGNIN_SUCCESS',17,'alice')]).length,0);
});
test('NET exige exposição e acesso no mesmo servidor em até 15 minutos',()=>{
 const n=e('NSG_RULE_EXPOSED',0,'AZ-ADM-01','','AZ-ADM-01');
 const s=e('ADMIN_SIGNIN_SUCCESS',8,'AZ-ADM-01','','AZ-ADM-01');
 assert.deepEqual(ids(correlate([n,s])[0].mitre),['T1078']);
 assert.equal(correlate([n,{...s,server:'OTHER'}]).length,0);
 assert.equal(correlate([n,{...s,minute:16}]).length,0);
});
test('DATA exige mesmo contêiner e janela de 30 minutos',()=>{
 const n=e('BLOB_PUBLIC_ENABLED',9,'contoso-docs');const s=e('BLOB_ANONYMOUS_READ',10,'contoso-docs');
 assert.deepEqual(ids(correlate([n,s])[0].mitre),['T1530']);
 assert.equal(correlate([n,{...s,entity:'other'}]).length,0);
 assert.equal(correlate([n,{...s,minute:40}]).length,0);
});
test('correlação não modifica os eventos de entrada e não duplica a mesma regra/entidade',()=>{
 const events=[e('BLOB_PUBLIC_ENABLED',0,'container'),e('BLOB_ANONYMOUS_READ',1,'container'),e('BLOB_ANONYMOUS_READ',2,'container')];
 const before=JSON.stringify(events);assert.equal(correlate(events).length,1);assert.equal(JSON.stringify(events),before);
});


test('sucesso intermediário interrompe sequência de falhas',()=>{
 const events=[e('SIGNIN_FAILURE',1,'alice'),e('SIGNIN_FAILURE',2,'alice'),e('SIGNIN_SUCCESS',3,'alice'),e('SIGNIN_FAILURE',4,'alice'),e('SIGNIN_FAILURE',5,'alice'),e('SIGNIN_FAILURE',6,'alice'),e('SIGNIN_SUCCESS',7,'alice')];
 assert.equal(correlate(events).length,0);
});
test('nova sequência após sucesso pode alertar, ignorando outras identidades',()=>{
 const events=[e('SIGNIN_SUCCESS',0,'alice'),...[1,2,3,4,5].map(n=>e('SIGNIN_FAILURE',n,'alice')),e('SIGNIN_SUCCESS',4,'bob'),e('SIGNIN_SUCCESS',6,'alice')];
 assert.equal(correlate(events).length,1);
});
test('falhas posteriores ao sucesso no mesmo minuto não contam retroativamente',()=>{
 const events=[e('SIGNIN_SUCCESS',1,'alice'),...[1,2,3,4,5].map(()=>e('SIGNIN_FAILURE',1,'alice'))];
 assert.equal(correlate(events).length,0);
});
