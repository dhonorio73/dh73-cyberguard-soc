"use strict";
// Lightweight defensive checks for this static browser-only demo.
// These checks complement, but do not replace, CodeQL.
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const files=['app.js','index.html','styles.css'];
const rules=[
 {id:'DYNAMIC_CODE',pattern:/\b(?:eval|Function)\s*\(/g,reason:'Dynamic code execution'},
 {id:'UNSAFE_HTML',pattern:/\.innerHTML\s*=(?!=)/g,reason:'Direct innerHTML assignment'},
 {id:'DOCUMENT_WRITE',pattern:/\bdocument\.write\s*\(/g,reason:'document.write usage'},
 {id:'INSECURE_HTTP',pattern:/\bhttp:\/\//g,reason:'Insecure HTTP URL'},
 {id:'SECRET_ASSIGNMENT',pattern:/\b(?:api[_-]?key|client[_-]?secret|access[_-]?token)\s*[:=]\s*['"][^'"\s]{12,}['"]/gi,reason:'Possible hardcoded credential'}
];
let findings=[];
for(const file of files){const content=fs.readFileSync(path.join(root,file),'utf8');for(const rule of rules){for(const match of content.matchAll(rule.pattern)){const line=content.slice(0,match.index).split('\n').length;findings.push({file,line,rule:rule.id,reason:rule.reason})}}}
if(findings.length){console.error('Security check failed:',JSON.stringify(findings,null,2));process.exitCode=1}else console.log('Security check passed: '+files.join(', '));
