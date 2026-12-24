const fs=require('fs'),N=__dirname.replace(/\\/g,'/'),arv=require(N+'/lerarv.js')(N),C=require(N+'/conteudo.js');
const V=new Map(JSON.parse(fs.readFileSync(N+'/a10.json')).map(a=>[a.id,a]));
const G=new Map(fs.readFileSync(N+'/lugares.txt','utf8').trim().split(/\r?\n/).map(l=>l.split('|')));
for(const f of fs.readdirSync(N).filter(f=>/^(ing1|ing2|carr|tec)_\d+\.json$/.test(f)))for(const a of JSON.parse(fs.readFileSync(N+'/'+f,'utf8'))){a.fonte=(a.fonte||[]).map(Number).filter(Boolean);V.set(a.id,a)}
// Cada arquivo em aprofundar/ acrescenta assuntos, textos, figuras e ligações de um ramo.
for(const f of fs.readdirSync(N+'/aprofundar').filter(f=>f.endsWith('.js'))){const x=require(N+'/aprofundar/'+f);Object.assign(C.NOVO,x.NOVO);for(const [id,v] of Object.entries(x.EDIT||{}))C.EDIT[id]={...C.EDIT[id],...v};C.PONTE.push(...(x.PONTE||[]))}
let erro=0;const e=m=>{erro++;console.log('ERRO',m)};
// Páginas em JSON (veja PADRAO.md): só entram as aprovadas e sem dúvida pendente.
const PAG=require(N+'/pagina.js'),PG=new Map(),AV=PAG.arvore();
for(const id of PAG.ids()){let p;try{p=PAG.abrir(id)}catch(x){e('página '+id+': '+x.message);continue}const r=PAG.conferir(p,id,AV);r.forEach(t=>e('página '+id+': '+t));(p.duvidas||[]).forEach(t=>e('página '+id+', dúvida pendente: '+t));if(!r.length)PG.set(id,p)}
for(const [id,ini,novo] of C.TROCA){const a=V.get(id);if(!a){e('troca '+id);continue}let k=0;
  a.texto=a.texto.map(p=>p.split(/(?<=[.?!]) +(?=[A-ZÁÉÍÓÚÂÊÔÃÕÀ])/).map(s=>{if(s.startsWith(ini)){k++;return novo}return s}).filter(Boolean).join(' ')).filter(Boolean);if(k!==1)e(`troca ${id} "${ini}" ${k}x`)}
const A=arv.map(({id,nome,pai})=>{let a=V.get(id);const pg=PG.get(id);if(pg&&!a&&!C.NOVO[id])C.NOVO[id]={frase:pg.frase,texto:[],exemplo:'',lugar:pg.lugar};
  if(!a){const n=C.NOVO[id];if(!n){e('sem novo '+id);return}const o=n.de&&V.get(n.de);if(n.de&&!o)e('origem '+n.de);
    a={id,nome,frase:n.frase,texto:n.texto,exemplo:n.exemplo,criado:n.criado,lugar:n.lugar,figuras:n.figuras,fonte:o?o.fonte:[],pouco:o?o.pouco:false,novo:o?1:2}}
  else{const ed=C.EDIT[id]||{};a={...a,...ed,nome:nome||a.nome};if(G.has(id))a.lugar=G.get(id)}
  const r={id,pai,nome:a.nome,frase:a.frase,texto:a.texto,exemplo:a.exemplo,lugar:a.lugar,fonte:a.fonte};
  if(!r.fonte.length&&!r.novo)r.novo=2;for(const k of ['criado','pouco','duvida','novo','figuras'])if(a[k])r[k]=a[k];
  if(pg){r.frase=pg.frase;r.texto=pg.explicacao;r.exemplo=pg.exemplo;if(pg.lugar)r.lugar=pg.lugar;delete r.criado;r.reescrito=true;delete r.figuras;for(const k of ['problema','figuras','partes','erros','comecar','desafio'])if(pg[k]&&(!Array.isArray(pg[k])||pg[k].length))r[k]=pg[k]}
  return r}).filter(Boolean);
for(const k of [...Object.keys(C.EDIT),...Object.keys(C.NOVO),...G.keys()])if(!arv.some(a=>a.id===k))e('id fora '+k);
const PT=new Map(fs.readFileSync(N+'/patentes.txt','utf8').trim().split(/\r?\n/).flatMap(l=>{const [n,...k]=l.split(/\s+/);return k.map(i=>[i,+n])}));
const MT=new Map(fs.readFileSync(N+'/motivos.txt','utf8').trim().split(/\r?\n/).map(l=>l.split('|')));
for(const [id,p] of PG)if(p.motivo)MT.set(id,p.motivo);
for(const a of A){if(PT.has(a.id))a.pat=PT.get(a.id);else if(a.pai)e('sem patente '+a.id);if(MT.get(a.id))a.motivo=MT.get(a.id);else if(a.pai)e('sem motivo da patente '+a.id)}
for(const k of MT.keys())if(!arv.some(a=>a.id===k))e('motivo de id fora '+k)
const ids=new Set(A.map(a=>a.id));
let P=JSON.parse(fs.readFileSync(N+'/pontes-base.json','utf8')).filter(p=>!C.TIRA_PONTE.includes(p[0]+','+p[1])).concat(C.PONTE);
const m=new Map(A.map(a=>[a.id,a])),anc=(x,y)=>{for(let a=m.get(y);a;a=m.get(a.pai))if(a.id===x)return true;return false},v=new Set();
for(const [x,y] of P){if(!ids.has(x)||!ids.has(y))e('ponte '+x+y);const k=[x,y].sort().join();if(v.has(k))e('ponte dup '+k);v.add(k);if(anc(x,y)||anc(y,x))e('ponte redundante '+k)}
for(const a of A){const t=[a.nome,a.frase,...a.texto,typeof a.exemplo==='string'?a.exemplo:'',a.lugar||''].join(' ');if(/—|subtemas? segu|filhos|sob (cod|msg|mec|sinc|dist|obs)\b|undefined/.test(t))console.log('ver',a.id,t.match(/.{30}(—|subtemas? segu|filhos|sob (?:cod|msg|mec|sinc|dist|obs)\b|undefined).{20}/)?.[0]);if(a.pai&&!a.lugar)e('lugar '+a.id)}
if(erro){console.log(erro,'erros: nada foi gravado');process.exit(1)}
const VERSAO=fs.readFileSync(N+'/versao.txt','utf8').trim(),versionar=t=>t.split('__VERSAO__').join(VERSAO);
const b=versionar(fs.readFileSync(N+'/modelo.html','utf8'));
fs.writeFileSync(N+'/../versao.txt',VERSAO+'\n');
fs.writeFileSync(N+'/../sw.js',versionar(fs.readFileSync(N+'/sw.js','utf8')));
let saida=b.replace('/*DADOS*/',()=>'const ASSUNTOS=[\n'+A.map(a=>JSON.stringify(a)).join(',\n')+'\n];\nconst PONTES='+JSON.stringify(P).replace(/\],\[/g,'],\n[')+';');
const js=[...saida.matchAll(/<script>([\s\S]*?)<\/script>/g)][1][1].split('/* ===== DESENHO')[0].replace('"use strict";','').replace('/*POSICOES*/','const POSICOES={};');
const pos=new Function(js+';const xy=[];for(let i=0;i<T;i++)xy.push(Math.round(X[i]),Math.round(Y[i]));return {de:assinatura,xy}')();
fs.writeFileSync(N+'/../index.html',saida.replace('/*POSICOES*/',()=>'const POSICOES='+JSON.stringify(pos)+';'));
console.log(A.length,'assuntos',P.length,'ligações, erros',erro);
