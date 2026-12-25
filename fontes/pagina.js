// Ferramenta das páginas em JSON. Uso, na raiz do repo:
//   node fontes/pagina.js preparar <id>   mostra tudo o que é preciso para escrever a página, com o molde pronto
//   node fontes/pagina.js conferir [id]   confere uma página, ou todas
//   node fontes/pagina.js ler <id>        mostra a página em texto corrido, para revisar o conteúdo
//   node fontes/pagina.js resposta <id>   mostra a resposta do desafio, que o ler esconde
const fs=require('fs'),N=__dirname.replace(/\\/g,'/'),PASTA=N+'/paginas';

/* ===== LIMITES: o que passa aqui cabe na tela (o testar.js prova com figuras no tamanho máximo) ===== */
const FIGURAS={
 fluxo:{campos:['passos'],opcionais:['volta'],conferir(f,e){lista(f.passos,3,6,'passos',e)&&f.passos.forEach((p,k)=>{trio(p,['passo','dado','decisao','fim'],`passo ${k+1}`,e)});f.volta!=null&&frase(f.volta,5,80,'volta',e)}},
 comparar:{campos:['colunas'],opcionais:[],conferir(f,e){lista(f.colunas,2,3,'colunas',e)&&f.colunas.forEach((c,k)=>{if(!Array.isArray(c)||c.length!==2)return e(`coluna ${k+1} deve ser [título, [itens]]`);frase(c[0],2,40,`título da coluna ${k+1}`,e);lista(c[1],1,5,`itens da coluna ${k+1}`,e)&&c[1].forEach(t=>frase(t,2,70,`item da coluna ${k+1}`,e))})}},
 camadas:{campos:['camadas'],opcionais:[],conferir(f,e){lista(f.camadas,2,5,'camadas',e)&&f.camadas.forEach((c,k)=>{if(!Array.isArray(c)||c.length!==2)return e(`camada ${k+1} deve ser [título, nota]`);frase(c[0],2,40,`título da camada ${k+1}`,e);frase(c[1],2,60,`nota da camada ${k+1}`,e)})}},
 barras:{campos:['itens','nota'],opcionais:['unidade','max'],conferir(f,e){lista(f.itens,2,5,'itens',e)&&f.itens.forEach((c,k)=>{if(!Array.isArray(c)||c.length!==2||typeof c[1]!=='number'||c[1]<0)return e(`barra ${k+1} deve ser [rótulo, número]`);frase(c[0],2,40,`rótulo da barra ${k+1}`,e);if(c[1]>(f.max||100))e(`barra ${k+1} passa do max (${f.max||100})`)})}},
 matriz:{campos:['linhas','colunas','celulas'],opcionais:[],conferir(f,e){if(!lista(f.linhas,2,3,'linhas',e)||!lista(f.colunas,2,2,'colunas',e)||!lista(f.celulas,f.linhas.length,f.linhas.length,'celulas (uma lista por linha)',e))return;[...f.linhas,...f.colunas].forEach(t=>frase(t,2,30,'título da matriz',e));f.celulas.forEach((l,k)=>lista(l,2,2,`células da linha ${k+1}`,e)&&l.forEach(c=>trio(c,['certo','erro'],`célula da linha ${k+1}`,e,30)))}},
 placar:{campos:['meta','grupos','versoes','nota'],opcionais:[],conferir(f,e){
  const pct=(v,q)=>{if(typeof v!=='number'||v<1||v>100)e(`${q} deve ser um número de 1 a 100`)};pct(f.meta,'meta');
  if(!lista(f.grupos,2,4,'grupos',e)||!lista(f.versoes,2,3,'versoes',e))return;
  f.grupos.forEach((g,k)=>{soCampos(g,['nome'],['caso','meta'],`grupo ${k+1}`,e);frase(g.nome,2,40,`nome do grupo ${k+1}`,e);g.caso!=null&&frase(g.caso,2,60,`caso do grupo ${k+1}`,e);g.meta!=null&&pct(g.meta,`meta do grupo ${k+1}`)});
  f.versoes.forEach((v,k)=>{const q=`versão ${k+1}`;soCampos(v,['mudanca','resultados'],[],q,e);frase(v.mudanca,5,120,`mudanca da ${q}`,e);if(!lista(v.resultados,f.grupos.length,f.grupos.length,`resultados da ${q} (um por grupo)`,e))return;
   v.resultados.forEach((r,j)=>{if(!/^[01]{3,15}$/.test(r))e(`resultado ${j+1} da ${q} deve ter de 3 a 15 algarismos, 1 para acerto e 0 para erro`);else if(r.length!==String(f.versoes[0].resultados?.[j]).length)e(`resultado ${j+1} da ${q} tem outra quantidade de casos que a versão 1`)})})}},
 grafo:{campos:['nos','fileiras','ligacoes'],opcionais:[],conferir(f,e){
  if(!lista(f.nos,3,7,'nos',e)||!lista(f.fileiras,2,4,'fileiras',e)||!lista(f.ligacoes,2,8,'ligacoes',e))return;
  const nos=new Map(),pos=new Map();
  f.nos.forEach((n,k)=>{if(!Array.isArray(n)||n.length!==4)return e(`nó ${k+1} deve ser [id, tipo, nome, nota]`);if(nos.has(n[0]))e(`nó "${n[0]}" repetido`);nos.set(n[0],n);if(!['pessoa','passo','dado','decisao','fim'].includes(n[1]))e(`nó "${n[0]}": tipo "${n[1]}" não existe, use pessoa, passo, dado, decisao, fim`);frase(n[2],2,28,`nome do nó "${n[0]}"`,e);frase(n[3],15,160,`nota do nó "${n[0]}"`,e)});
  f.fileiras.forEach((r,y)=>{if(!lista(r,1,3,`fileira ${y+1}`,e))return;if(r.every(x=>x===null))e(`fileira ${y+1}: está vazia`);r.forEach((id,x)=>{if(id===null)return;if(!nos.has(id))return e(`fileira ${y+1}: o nó "${id}" não existe em nos`);if(pos.has(id))e(`o nó "${id}" está em duas fileiras`);pos.set(id,{y,k:x,n:r.length,x:(x+.5)/r.length});const max=[24,14,9][r.length-1],w=String(nos.get(id)[2]).split(/\s+/).find(p=>p.length>max);if(w)e(`nó "${id}": a palavra "${w}" passa de ${max} letras, o que cabe numa fileira de ${r.length}`)})});
  for(const id of nos.keys())if(!pos.has(id))e(`o nó "${id}" não está em nenhuma fileira`);
  const usados=new Set(),vistas=new Set(),linhas=[];
  f.ligacoes.forEach((l,k)=>{const q=`ligação ${k+1}`;if(!Array.isArray(l)||l.length<3||l.length>4)return e(`${q} deve ser [de, para, texto] ou [de, para, texto, tipo]`);const [de,para,t,tipo]=l,a=pos.get(de),b=pos.get(para);frase(t,15,170,`texto da ${q}`,e);if(tipo!=null&&!['dado','barrada'].includes(tipo))e(`${q}: tipo "${tipo}" não existe, use dado ou barrada, ou deixe sem`);
   if(!a||!b)return e(`${q}: "${!a?de:para}" não está nas fileiras`);if(de===para)return e(`${q}: liga o nó nele mesmo`);if(vistas.has(de+'>'+para))e(`${q}: repete uma ligação no mesmo sentido`);vistas.add(de+'>'+para);usados.add(de).add(para);
   if(Math.abs(a.y-b.y)>1)return e(`${q}: pula uma fileira e passaria por cima de outro nó; ponha os dois em fileiras vizinhas`);if(a.y===b.y){if(Math.abs(a.k-b.k)!==1)e(`${q}: na mesma fileira, só dá para ligar nós vizinhos`);return}
   const [c,d]=a.y<b.y?[a,b]:[b,a];for(const o of linhas)if(o.y===c.y&&(o.c-c.x)*(o.d-d.x)<0)e(`${q}: cruza a ${o.q}; troque a ordem dos nós na fileira`);linhas.push({y:c.y,c:c.x,d:d.x,q})});
  for(const id of nos.keys())if(!usados.has(id))e(`o nó "${id}" não tem ligação`)}},
};
/* A conta do placar vive aqui e na página: quem escreve só informa acerto e erro. */
function contarPlacar(f,v){const conta=r=>[...r].filter(c=>c==='1').length,g=v.resultados.map((r,j)=>{const a=conta(r),p=a/r.length*100,m=f.grupos[j].meta;return {certos:a,total:r.length,meta:m,passou:m==null||p>=m}}),c=g.reduce((s,x)=>s+x.certos,0),t=g.reduce((s,x)=>s+x.total,0);return {grupos:g,geral:Math.floor(c/t*100),passou:c/t*100>=f.meta&&g.every(x=>x.passou)}}

/* ===== PEÇAS DA CONFERÊNCIA ===== */
const semAcento=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),palavras=s=>s.trim().split(/\s+/).length;
function lista(v,min,max,q,e){if(!Array.isArray(v)){e(`${q}: falta a lista`);return false}if(v.length<min||v.length>max){e(`${q}: tem ${v.length}, o certo é ${min===max?min:`de ${min} a ${max}`}`);return false}return true}
function frase(v,min,max,q,e){if(typeof v!=='string'||!v.trim()){e(`${q}: falta o texto`);return}const n=v.length;if(n<min||n>max)e(`${q}: tem ${n} letras, o certo é de ${min} a ${max}`);
 const longa=v.split(/[\s/]+/).find(p=>p.length>24);if(longa)e(`${q}: palavra comprida demais para o celular: ${longa}`);
 if(/[—–]/.test(v))e(`${q}: não use travessão`);if(/\p{Extended_Pictographic}/u.test(v))e(`${q}: não use emoji`);if(/[*_`#]{2}|<\/?[a-z]+>|`/i.test(v))e(`${q}: não use markdown nem HTML`);
 if(/https?:|www\.|@\w+\./.test(v))e(`${q}: não use link nem e-mail`);
 const vicio=['e importante notar','e importante ressaltar','vale ressaltar','vale destacar','em resumo','nos dias de hoje','neste topico','subtopicos','subtemas','os filhos','crucial','fundamental','robusto'].find(x=>semAcento(v).includes(x));if(vicio)e(`${q}: corte a expressão "${vicio}"`);
 const grande=v.split(/(?<=[.!?:;])\s+/).find(s=>palavras(s)>30);if(grande)e(`${q}: frase com mais de 30 palavras: "${grande.slice(0,50)}..."`)}
function trio(p,tipos,q,e,max=40){if(!Array.isArray(p)||p.length<2||p.length>3)return e(`${q} deve ser [tipo, título, nota]`);if(!tipos.includes(p[0]))e(`${q}: tipo "${p[0]}" não existe, use ${tipos.join(', ')}`);frase(p[1],2,max,`título do ${q}`,e);if(p[2])frase(p[2],2,60,`nota do ${q}`,e)}
function soCampos(o,obrig,opc,q,e){if(!o||typeof o!=='object'||Array.isArray(o))return e(`${q}: deveria ser um objeto`);for(const k of obrig)if(o[k]==null)e(`${q}: falta o campo ${k}`);for(const k of Object.keys(o))if(!obrig.includes(k)&&!opc.includes(k))e(`${q}: o campo ${k} não existe`)}

/* ===== A PÁGINA ===== */
// Assunto com outros dentro é "visao" (explica o todo). Sem nada dentro é "peca" (explica uma coisa só).
const FORMA={
 visao:{obrig:['id','frase','problema','exemplo','explicacao','figuras','partes','erros','comecar','desafio'],palavras:[220,650]},
 peca:{obrig:['id','frase','explicacao','exemplo'],palavras:[60,240]},
};
const EXTRAS=['figuras','desafio','erros','lugar','motivo','duvidas'];
function arvore(){const r=require(N+'/lerarv.js')(N),m=new Map(r.map(a=>[a.id,{...a,filhos:[]}]));for(const a of m.values())if(a.pai)m.get(a.pai).filhos.push(a.id);return m}
function conferir(p,arq,arv=arvore()){const erros=[],e=t=>erros.push(t);
 if(!p||typeof p!=='object')return ['o arquivo não é um objeto JSON'];
 if(p.id!==arq)e(`id "${p.id}" é diferente do nome do arquivo "${arq}"`);const no=arv.get(arq);if(!no)return [...erros,`"${arq}" não está em arvore.txt`];
 const tipo=no.filhos.length?'visao':'peca',F=FORMA[tipo];soCampos(p,F.obrig,EXTRAS.filter(k=>!F.obrig.includes(k)),'página '+tipo,e);
 if(p.frase!=null)frase(p.frase,30,180,'frase',e);
 if(p.explicacao!=null&&lista(p.explicacao,1,4,'explicacao',e))p.explicacao.forEach((t,k)=>frase(t,40,520,`explicacao ${k+1}`,e));
 if(tipo==='visao'){
  p.problema!=null&&frase(p.problema,80,480,'problema',e);p.comecar!=null&&frase(p.comecar,40,360,'comecar',e);
  if(p.exemplo!=null&&(soCampos(p.exemplo,['cena','passos'],[],'exemplo',e),p.exemplo.cena!=null&&frase(p.exemplo.cena,30,300,'cena do exemplo',e),lista(p.exemplo.passos,3,7,'passos do exemplo',e)))p.exemplo.passos.forEach((t,k)=>frase(t,20,320,`passo ${k+1} do exemplo`,e));
  if(p.partes!=null){soCampos(p.partes,no.filhos,[],'partes (uma por assunto de dentro)',e);for(const [k,t] of Object.entries(p.partes))frase(t,15,150,`parte ${k}`,e)}
 }else if(p.exemplo!=null)frase(p.exemplo,20,360,'exemplo',e);
 if(p.erros!=null&&lista(p.erros,2,5,'erros',e))p.erros.forEach((t,k)=>frase(t,15,150,`erro ${k+1}`,e));
 if(p.desafio!=null){soCampos(p.desafio,['pergunta','resposta'],[],'desafio',e);p.desafio.pergunta&&(frase(p.desafio.pergunta,20,260,'pergunta do desafio',e),p.desafio.pergunta.includes('?')||e('pergunta do desafio: falta o ponto de interrogação'));p.desafio.resposta&&frase(p.desafio.resposta,20,420,'resposta do desafio',e)}
 if(p.figuras!=null&&lista(p.figuras,tipo==='visao'?1:0,tipo==='visao'?3:1,'figuras',e))p.figuras.forEach((f,k)=>{const q=t=>e(`figura ${k+1}: ${t}`),M=f&&FIGURAS[f.tipo];if(!M)return q(`tipo "${f&&f.tipo}" não existe, use ${Object.keys(FIGURAS).join(', ')}`);soCampos(f,['tipo','titulo',...M.campos],['nota',...M.opcionais],f.tipo,q);frase(f.titulo,5,70,'título',q);f.nota!=null&&frase(f.nota,5,220,'nota',q);try{M.conferir(f,q)}catch(x){q('formato errado: '+x.message)}});
 for(const [k,min,max] of [['lugar',30,260],['motivo',20,200]])if(p[k]!=null)frase(p[k],min,max,k,e);
 if(p.duvidas!=null)lista(p.duvidas,0,8,'duvidas',e);
 const n=palavras(texto(p));if(n<F.palavras[0]||n>F.palavras[1])e(`página ${tipo}: tem ${n} palavras, o certo é de ${F.palavras[0]} a ${F.palavras[1]}`);
 return erros}
const texto=p=>[p.frase,p.problema,p.exemplo?.cena,...(p.exemplo?.passos||(typeof p.exemplo==='string'?[p.exemplo]:[])),...(Array.isArray(p.explicacao)?p.explicacao:[]),...(Array.isArray(p.erros)?p.erros:[]),p.comecar,p.desafio?.pergunta,p.desafio?.resposta].filter(x=>typeof x==='string').join(' ');
const ids=()=>fs.existsSync(PASTA)?fs.readdirSync(PASTA).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)):[];
const abrir=id=>JSON.parse(fs.readFileSync(`${PASTA}/${id}.json`,'utf8'));
module.exports={conferir,ids,abrir,arvore,contarPlacar};

const LIMITES={
 visao:['página inteira: 220 a 650 palavras, contando tudo menos figuras e partes','frase 30 a 180 letras; problema 80 a 480; cena 30 a 300; passos 3 a 7, de 20 a 320 cada','explicacao 1 a 4 parágrafos, de 40 a 520 cada; partes 15 a 150 cada; erros 2 a 5, de 15 a 150 cada','comecar 40 a 360; pergunta 20 a 260; resposta 20 a 420; figuras 1 a 3','figura: título 70, título de passo 40, nota de passo 60, item de coluna 70, volta 80, nota 220','figura grafo: 3 a 7 nós em 2 a 4 fileiras de até 3; nome 28, nota do nó 160, texto da ligação 170; regras no DIAGRAMAS.md','nenhuma frase com mais de 30 palavras'],
 peca:['página inteira: 60 a 240 palavras, contando frase, explicacao, exemplo, erros e desafio','frase 30 a 180 letras; explicacao 1 a 4 parágrafos, de 40 a 520 cada; exemplo 20 a 360','se usar: erros 2 a 5, de 15 a 150 cada; pergunta 20 a 260; resposta 20 a 420; no máximo 1 figura','figura: título 70, título de passo 40, nota de passo 60, item de coluna 70, volta 80, nota 220','figura grafo: 3 a 7 nós em 2 a 4 fileiras de até 3; nome 28, nota do nó 160, texto da ligação 170; regras no DIAGRAMAS.md','nenhuma frase com mais de 30 palavras']};

/* ===== LINHA DE COMANDO ===== */
if(require.main===module){const [cmd,id]=process.argv.slice(2),arv=arvore();
 if(cmd==='conferir'){let ruim=0;const alvo=id?[id]:ids();for(const i of alvo){let r;try{r=conferir(abrir(i),i,arv)}catch(x){r=[x.code==='ENOENT'?`não existe fontes/paginas/${i}.json`:'JSON inválido: '+x.message]}if(r.length)ruim++;const d=r.length?[]:abrir(i).duvidas||[];console.log(r.length?`REPROVADA ${i}\n  - ${r.join('\n  - ')}`:d.length?`APROVADA ${i}, com ${d.length} dúvida(s) para o revisor resolver antes de publicar\n  ? ${d.join('\n  ? ')}`:`APROVADA ${i}`)}console.log(`${alvo.length-ruim} de ${alvo.length} aprovadas`);process.exitCode=ruim?1:0}
 else if(cmd==='ler'){const p=abrir(id),l=[arv.get(id)?.nome||id,p.frase];const s=(t,...x)=>x.some(Boolean)&&l.push('',`[${t}]`,...x.filter(Boolean));
  s('Problema',p.problema);typeof p.exemplo==='string'?s('Exemplo',p.exemplo):s('Exemplo',p.exemplo.cena,...p.exemplo.passos.map((t,k)=>`${k+1}. ${t}`));s('Explicação',...p.explicacao);
  for(const f of p.figuras||[]){s(`Figura ${f.tipo}: ${f.titulo}`,...(f.tipo==='placar'?f.versoes.map((v,k)=>{const r=contarPlacar(f,v);return `Versão ${k+1}: ${v.mudanca} | ${f.grupos.map((g,j)=>`${g.nome} ${r.grupos[j].certos}/${r.grupos[j].total}${g.meta?` (meta ${g.meta}%)`:''}`).join(', ')} | geral ${r.geral}% (meta ${f.meta}%) | ${r.passou?'APROVADA':'REPROVADA'}`}):f.tipo==='grafo'?[...f.nos.map(n=>`Nó ${n[2]} (${n[1]}): ${n[3]}`),...f.ligacoes.map((l,k)=>{const nm=i=>f.nos.find(n=>n[0]===i)?.[2];return `${k+1}. ${nm(l[0])} ${l[3]==='barrada'?'NÃO vai para':'->'} ${nm(l[1])}: ${l[2]}`})]:Object.entries(f).filter(([k])=>!['tipo','titulo','nota'].includes(k)).map(([k,v])=>`${k}: ${JSON.stringify(v)}`)),f.nota&&'nota: '+f.nota)}
  s('Erros comuns',...(p.erros||[]).map(t=>'- '+t));s('Por onde começar',p.comecar);p.desafio&&s('Desafio',p.desafio.pergunta,`(resolva primeiro; a resposta sai com: node fontes/pagina.js resposta ${id})`);s('O que tem dentro',...Object.entries(p.partes||{}).map(([k,t])=>`- ${k}: ${t}`));s('Lugar',p.lugar);s('Motivo da patente (tem que combinar com o texto)',p.motivo||(fs.readFileSync(N+'/motivos.txt','utf8').split(/\r?\n/).find(l=>l.startsWith(id+'|'))||'').slice(id.length+1));s('Dúvidas',...(p.duvidas||[]));console.log(l.join('\n'))}
 else if(cmd==='resposta')console.log(abrir(id).desafio?.resposta||'Esta página não tem desafio.');
 else if(cmd==='preparar'){const no=arv.get(id);if(!no){console.log(`"${id}" não está em arvore.txt`);process.exit(1)}
  const h=fs.readFileSync(N+'/../index.html','utf8'),i=h.indexOf('const ASSUNTOS=['),A=new Map(new Function(h.slice(i,h.indexOf('\n];',i)+3)+'return ASSUNTOS')().map(a=>[a.id,a])),a=A.get(id)||{},pai=A.get(no.pai)||{},nm=k=>A.get(k)?.nome||k,visao=no.filhos.length>0,ramo=k=>arv.get(k).filhos.flatMap(f=>[f,...ramo(f)]),fundo=(visao?no.filhos.flatMap(ramo):(arv.get(no.pai)?.filhos||[]).filter(k=>k!==id)).slice(0,40);
  const molde=visao?{id,frase:'',problema:'',exemplo:{cena:'',passos:['','','']},explicacao:['',''],figuras:[{tipo:'fluxo',titulo:'',passos:[['passo','',''],['passo','',''],['fim','','']]}],partes:Object.fromEntries(no.filhos.map(k=>[k,''])),erros:['',''],comecar:'',desafio:{pergunta:'',resposta:''},duvidas:[]}:{id,frase:'',explicacao:[''],exemplo:'',duvidas:[]};
  if(!a.lugar)molde.lugar='';if(!a.motivo&&no.pai)molde.motivo='';
  console.log([`ASSUNTO: ${a.nome||no.nome} (${id}), tipo ${visao?'visao':'peca'}`,`DENTRO DE: ${pai.nome||'-'}: ${pai.frase||''}`,`IRMÃOS: ${(arv.get(no.pai)?.filhos||[]).filter(k=>k!==id).map(nm).join(', ')||'-'}`,'',
   'TEXTO ATUAL (é a sua fonte de fatos)',a.frase||'(assunto novo, sem texto)',...(a.texto||[]),typeof a.exemplo==='string'?'Exemplo: '+a.exemplo:'',a.duvida?'Vale conferir: '+a.duvida:'','',
   ...(a.motivo?[`MOTIVO DA PATENTE ${a.pat} (aparece na página; se não combinar com o texto, reescreva no campo motivo)`,a.motivo,'']:[]),
   ...(visao?['O QUE TEM DENTRO',...no.filhos.map(k=>`- ${k} (${nm(k)}): ${A.get(k)?.frase||''} ${(A.get(k)?.texto||[]).join(' ')}`),'']:[]),
   ...(fundo.length?['DEFINIÇÕES DOS TERMOS DESTE RAMO (antes de usar um destes nomes, confira se o caso bate com a definição)',...fundo.map(k=>`- ${nm(k)}: ${A.get(k)?.frase||''}`),'']:[]),
   'LIMITES',...LIMITES[visao?'visao':'peca'],'',
   `ARQUIVO A CRIAR: fontes/paginas/${id}.json`,JSON.stringify(molde,null,1)].join('\n'))}
 else console.log('Comandos: preparar <id>, conferir [id], ler <id>, resposta <id>')}
