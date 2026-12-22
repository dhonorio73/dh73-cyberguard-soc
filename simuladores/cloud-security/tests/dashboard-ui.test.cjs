'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const source=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
class Element{
 constructor(tag='div'){this.tag=tag;this.children=[];this.listeners={};this.textContent='';this.className='';this.value='';this.style={};this.disabled=false;this.attributes={};this.id='';}
 append(...nodes){this.children.push(...nodes);if(this.tag==='select'&&this.children.length===1)this.value=this.children[0].value;}
 replaceChildren(...nodes){this.children=[...nodes]}
 addEventListener(name,cb){(this.listeners[name]??=[]).push(cb)}
 click(){if(!this.disabled)(this.listeners.click||[]).forEach(fn=>fn({target:this}))}
 change(value){this.value=value;(this.listeners.change||[]).forEach(fn=>fn({target:this}))}
 input(value){this.value=value;(this.listeners.input||[]).forEach(fn=>fn({target:this}))}
 querySelectorAll(selector){return selector==='button'?this.children.filter(x=>x.tag==='button'):[]}
 get innerHTML(){return this.children.map(x=>x.textContent||'').join('')}
 set innerHTML(_value){throw new Error('Unexpected innerHTML assignment')}
}
function mount(){
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);const elements=Object.fromEntries(ids.map(id=>[id,new Element(['caseSelect','level'].includes(id)?'select':'div')]));
 const document={getElementById(id){return elements[id]||null},createElement(tag){return new Element(tag)},createTextNode(text){return {textContent:text}}};
 const downloads=[];const urls=[];
 const context={document,Blob:class{constructor(parts,options){this.parts=parts;this.options=options}},URL:{createObjectURL(blob){urls.push(blob);return 'blob:mock'},revokeObjectURL(){}},setTimeout(fn){fn()}};
 const originalCreate=document.createElement;document.createElement=function(tag){const el=originalCreate(tag);if(tag==='a')el.click=()=>downloads.push({href:el.href,filename:el.download});return el};
 vm.runInNewContext(source,context,{filename:'app.js'});
 return {elements,downloads,urls};
}
const text=(element)=>element.children.map(n=>n.textContent||'').join(' ');
test('estrutura HTML contém os controles essenciais do dashboard',()=>{
 for(const id of ['score','scorebar','openCount','serverCount','logCount','incidentRows','serverRows','caseSelect','choices','feedback','siemRows','correlate','inject','level','search','logRows','download','reset'])assert.match(html,new RegExp('id="'+id+'"'));
});
test('carregamento inicial exibe métricas, incidentes e servidores',()=>{
 const {elements:e}=mount();assert.equal(e.score.textContent,'0/100');assert.equal(e.openCount.textContent,5);assert.equal(e.serverCount.textContent,5);assert.equal(e.incidentRows.children.length,5);assert.equal(e.serverRows.children.length,5);assert.equal(e.caseSelect.children.length,5);assert.equal(e.logCount.textContent,11);
});
test('seleção de incidente atualiza título, evidência e MITRE',()=>{
 const {elements:e}=mount();e.caseSelect.change('INC-103');assert.match(e.caseTitle.textContent,/Blob/);assert.match(e.caseEvidence.textContent,/publicAccess/);assert.match(text(e.caseMitre),/T1530/);
});
test('ação correta resolve incidente e atualiza score, tabela e log',()=>{
 const {elements:e}=mount();e.choices.children[0].click();assert.equal(e.score.textContent,'20/100');assert.equal(e.openCount.textContent,4);assert.match(e.feedback.textContent,/Correção aprovada/);assert.equal(e.logCount.textContent,12);assert.ok(e.choices.children.every(b=>b.disabled));
});
test('ação incorreta registra tentativa sem resolver incidente',()=>{
 const {elements:e}=mount();e.choices.children[1].click();assert.equal(e.score.textContent,'0/100');assert.equal(e.openCount.textContent,5);assert.match(e.feedback.textContent,/inadequada/);assert.equal(e.logCount.textContent,12);
});
test('filtro de severidade e busca restringem logs visíveis',()=>{
 const {elements:e}=mount();e.level.change('CRÍTICO');assert.equal(e.logRows.children.length,1);e.search.input('NÃO_EXISTE');assert.match(text(e.logRows),/Nenhum evento/);e.level.change('ALL');e.search.input('SIGNIN_FAILURE');assert.equal(e.logRows.children.length,5);
});
test('correlação SIEM cria alertas e links MITRE',()=>{
 const {elements:e}=mount();e.correlate.click();assert.equal(e.siemRows.children.length,3);assert.match(e.siemCount.textContent,/3 alerta/);const mitreCells=e.siemRows.children.map(r=>r.children[4]);assert.ok(mitreCells.every(c=>c.children.some(a=>a.tag==='a'&&a.href.startsWith('https://attack.mitre.org/'))));
});
test('injeção sintética adiciona eventos e novo alerta',()=>{
 const {elements:e}=mount();e.inject.click();assert.equal(e.logCount.textContent,17);assert.equal(e.siemRows.children.length,4);
});
test('reiniciar restaura estado inicial e limpa correlações',()=>{
 const {elements:e}=mount();e.correlate.click();e.choices.children[0].click();e.reset.click();assert.equal(e.score.textContent,'0/100');assert.equal(e.openCount.textContent,5);assert.equal(e.logCount.textContent,11);assert.equal(e.siemRows.children.length,1);
});
test('exportação produz relatório JSON com logs, servidores e MITRE',()=>{
 const {elements:e,downloads,urls}=mount();e.correlate.click();e.download.click();assert.equal(downloads.length,1);assert.equal(downloads[0].filename,'darkpulse-v9-report.json');const data=JSON.parse(urls[0].parts.join(''));assert.equal(data.synthetic,true);assert.equal(data.servers.length,5);assert.equal(data.correlatedAlerts.length,3);assert.deepEqual(Array.from(data.correlatedAlerts[0].mitre,m=>m.id),['T1110.001','T1078']);
});


test('busca encontra IP e identidade nos eventos',()=>{
 const {elements:e}=mount();e.level.change('ALL');e.search.input('198.51.100.24');assert.equal(e.logRows.children.length,6);e.search.input('admin.contoso');assert.equal(e.logRows.children.length,6);
});
test('reiniciar limpa filtros e mensagem da correlação',()=>{
 const {elements:e}=mount();e.correlate.click();e.search.input('inexistente');e.level.change('CR?TICO');e.reset.click();assert.equal(e.level.value,'ALL');assert.equal(e.search.value,'');assert.equal(e.logRows.children.length,11);assert.match(e.siemInfo.textContent,/Execute a correla/);
});

test('mapa apresenta cinco ativos com icones e risco simulado',()=>{
 const {elements:e}=mount();
 const cards=e.serverRows.children;
 assert.equal(cards.length,5);
 assert.match(cards[2].className,/server-critical/);
 assert.match(cards[4].className,/server-clear/);
 assert.equal(cards[0].children[0].children[0].src,'icons/web.svg');
 assert.equal(e.sidebarAssets.textContent,5);
 assert.equal(e.sidebarIncidents.textContent,5);
});
test('resolver e reiniciar atualiza risco do ativo e resumo lateral',()=>{
 const {elements:e}=mount();
 e.choices.children[0].click();
 assert.match(e.serverRows.children[2].className,/server-clear/);
 assert.equal(e.sidebarIncidents.textContent,4);
 e.reset.click();
 assert.match(e.serverRows.children[2].className,/server-critical/);
 assert.equal(e.sidebarIncidents.textContent,5);
});
test('botao do ativo abre sua investigacao pendente',()=>{
 const {elements:e}=mount();
 const button=e.serverRows.children[0].children.find(child=>child.tag==='button');
 button.click();
 assert.equal(e.caseSelect.value,'INC-103');
 assert.match(e.caseTitle.textContent,/Blob/);
});
