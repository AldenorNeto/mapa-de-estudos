// Valida os dados do mapa sem depender do app: só lê esta pasta. O formato está em FORMATO.md.
//   node dados/validar.js                  confere tudo: cada assunto, a hierarquia e as ligações
//   node dados/validar.js conferir <id>    confere um assunto
//   node dados/validar.js preparar <id>    mostra tudo o que é preciso para escrever a página
//   node dados/validar.js ler <id>         mostra o assunto inteiro em texto corrido, para revisar o conteúdo
//   node dados/validar.js resposta <id>    mostra a resposta do desafio, que o ler esconde
//   node dados/validar.js arvore [id]      mostra a hierarquia, com a patente de cada um
//   node dados/validar.js falta            lista o que está incompleto, da maior patente para a menor
//   node dados/validar.js situacao         diz quanto do conteúdo já foi conferido
//   node dados/validar.js conferido <id> "<quem>" [fonte...]   registra que o conteúdo foi conferido
const fs=require('fs'),crypto=require('crypto'),AQUI=__dirname.replace(/\\/g,'/'),PASTA=AQUI+'/assuntos',FORMATO=1;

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

/* ===== O ASSUNTO ===== */
const FIXOS=['id','nome','pai','ordem','lugar','patente','motivo','origem'],TEXTOS=['frase','problema','explicacao','exemplo','figuras','partes','erros','comecar','desafio'];
// Com "padrao": true, a página segue o PADRAO.md inteiro. Assunto com outros dentro é "visao"; sem nada dentro é "peca".
const FORMA={
 visao:{obrig:['frase','problema','exemplo','explicacao','figuras','partes','erros','comecar','desafio'],palavras:[220,650]},
 peca:{obrig:['frase','explicacao','exemplo'],palavras:[60,240]},
};
function conferirBase(p,no,arv,e){
 soCampos(p,['id','nome','ordem','frase','explicacao','exemplo','origem',...(p.pai==null?[]:['lugar','patente','motivo'])],['pai','padrao','valeConferir','conferido','duvidas','interativos',...FIXOS,...TEXTOS],'assunto',e);
 if(typeof p.nome!=='string'||!p.nome.trim()||p.nome.length>60)e('nome: falta, ou passa de 60 letras');
 if(p.pai!=null&&!arv.has(p.pai))e(`pai "${p.pai}" não existe`);if(!Number.isInteger(p.ordem)||p.ordem<1)e('ordem: deve ser 1, 2, 3...');
 if(p.pai!=null&&(!Number.isInteger(p.patente)||p.patente<1||p.patente>10))e('patente: deve ser um número de 1 a 10');
 if(!Array.isArray(p.explicacao)||p.explicacao.some(t=>typeof t!=='string'))e('explicacao: deve ser uma lista de parágrafos');
 if(p.origem&&(soCampos(p.origem,['tipo','issues'],['exemploDaIA','completado'],'origem',e),!['anotacao','separado','criado'].includes(p.origem.tipo)||!Array.isArray(p.origem.issues)||p.origem.issues.some(n=>!Number.isInteger(n))))e('origem: tipo deve ser anotacao, separado ou criado, e issues uma lista de números');
 if(p.conferido)soCampos(p.conferido,['em','por','marca'],['fontes'],'conferido',e);
 conferirInterativos(p,e);
 for(const k of ['nome','frase','lugar','motivo','problema','comecar','valeConferir'])if(p[k]!=null&&(typeof p[k]!=='string'||/undefined|\[object|NaN/.test(p[k])))e(k+': texto quebrado');
 // Página que aponta para o que não está nela: erro comum quando o texto vem de uma anotação maior.
 const solta=texto(p).match(/exemplo mostrado|mostrad[oa]s? (como|no) exemplo|(indicad|mostrad|citad|descrit|vist)[oa]s? (abaixo|acima)|(testes|ferramentas|exemplos|modelos|estilos|tipos) citad[oa]s|exemplos? citad[oa]s?/i);if(solta)e(`texto: "${solta[0]}" aponta para algo que não está na página`);
 if(p.padrao)return;const n=palavras(texto(p));if(n<8)e('texto: só '+n+' palavras');if(/—|undefined|\[object/.test(texto(p)))e('texto: tem travessão ou pedaço quebrado')}
// Peça interativa: HTML próprio em dados/interativos, sem nada de fora.
function conferirInterativos(p,e){if(p.interativos==null)return;if(!Array.isArray(p.interativos)||!p.interativos.length||p.interativos.length>2)return e('interativos: lista de 1 ou 2');
 for(const x of p.interativos){soCampos(x,['arquivo','titulo'],['nota'],'interativo',e);if(!/^[a-z0-9-]+$/.test(x.arquivo||'')){e('interativo: arquivo só com letras minúsculas, números e hífen');continue}
  const a=AQUI+'/interativos/'+x.arquivo+'.html';if(!fs.existsSync(a)){e('interativo: não existe '+x.arquivo+'.html');continue}const h=fs.readFileSync(a,'utf8');
  if(h.length>60000)e('interativo: '+x.arquivo+' passa de 60 mil letras');if(/(src|href)\s*=\s*["']https?:|@import|localStorage|document\.cookie|[\w.]+@[\w-]+\.\w+/i.test(h))e('interativo: '+x.arquivo+' não pode usar endereço de fora, armazenamento ou e-mail')}}
function conferirPadrao(p,no,e){const tipo=no.filhos.length?'visao':'peca',F=FORMA[tipo];
 for(const k of F.obrig)if(p[k]==null)e(`página ${tipo}: falta o campo ${k}`);
 for(const k of ['problema','partes','comecar'])if(tipo==='peca'&&p[k]!=null)e(`página peca: o campo ${k} é só de assunto com outros dentro`);
 if(p.frase!=null)frase(p.frase,30,180,'frase',e);
 if(p.explicacao!=null&&lista(p.explicacao,1,4,'explicacao',e))p.explicacao.forEach((t,k)=>frase(t,40,520,`explicacao ${k+1}`,e));
 if(tipo==='visao'){
  p.problema!=null&&frase(p.problema,80,480,'problema',e);p.comecar!=null&&frase(p.comecar,40,360,'comecar',e);
  if(p.exemplo!=null&&(soCampos(p.exemplo,['cena','passos'],[],'exemplo',e),p.exemplo.cena!=null&&frase(p.exemplo.cena,30,300,'cena do exemplo',e),lista(p.exemplo.passos,3,7,'passos do exemplo',e)))p.exemplo.passos.forEach((t,k)=>frase(t,20,320,`passo ${k+1} do exemplo`,e));
  if(p.partes!=null){soCampos(p.partes,no.filhos,[],'partes (uma por assunto de dentro)',e);for(const [k,t] of Object.entries(p.partes))frase(t,15,150,`parte ${k}`,e)}
 }else if(p.exemplo!=null)frase(p.exemplo,20,360,'exemplo',e);
 if(p.erros!=null&&lista(p.erros,2,5,'erros',e))p.erros.forEach((t,k)=>frase(t,15,150,`erro ${k+1}`,e));
 if(p.desafio!=null){soCampos(p.desafio,['pergunta','resposta'],[],'desafio',e);p.desafio.pergunta&&(frase(p.desafio.pergunta,20,260,'pergunta do desafio',e),p.desafio.pergunta.includes('?')||e('pergunta do desafio: falta o ponto de interrogação'));p.desafio.resposta&&frase(p.desafio.resposta,20,420,'resposta do desafio',e)}
 if(p.figuras!=null)lista(p.figuras,tipo==='visao'?1:0,tipo==='visao'?3:1,'figuras',e);
 for(const [k,max] of [['lugar',260],['motivo',200]])if(p[k]!=null)frase(p[k],20,max,k,e);
 if(p.duvidas!=null)lista(p.duvidas,0,8,'duvidas',e);
 const n=palavras(texto(p));if(n<F.palavras[0]||n>F.palavras[1])e(`página ${tipo}: tem ${n} palavras, o certo é de ${F.palavras[0]} a ${F.palavras[1]}`)}
function conferir(p,arq,arv=arvore()){const erros=[],e=t=>erros.push(t);
 if(!p||typeof p!=='object')return ['o arquivo não é um objeto JSON'];if(p.id!==arq)e(`id "${p.id}" é diferente do nome do arquivo "${arq}"`);
 const no=arv.get(arq)||{filhos:[]};conferirBase(p,no,arv,e);
 if(Array.isArray(p.figuras))p.figuras.forEach((f,k)=>{const q=t=>e(`figura ${k+1}: ${t}`),M=f&&FIGURAS[f.tipo];if(!M)return q(`tipo "${f&&f.tipo}" não existe, use ${Object.keys(FIGURAS).join(', ')}`);soCampos(f,['tipo','titulo',...M.campos],['nota',...M.opcionais],f.tipo,q);frase(f.titulo,5,70,'título',q);f.nota!=null&&frase(f.nota,5,220,'nota',q);try{M.conferir(f,q)}catch(x){q('formato errado: '+x.message)}});
 if(p.padrao)conferirPadrao(p,no,e);return erros}
const texto=p=>[p.frase,p.problema,p.exemplo?.cena,...(p.exemplo?.passos||(typeof p.exemplo==='string'?[p.exemplo]:[])),...(Array.isArray(p.explicacao)?p.explicacao:[]),...(Array.isArray(p.erros)?p.erros:[]),p.comecar,p.desafio?.pergunta,p.desafio?.resposta].filter(x=>typeof x==='string').join(' ');
const ids=()=>fs.readdirSync(PASTA).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)),lerJson=a=>JSON.parse(fs.readFileSync(a,'utf8'));
const abrir=id=>lerJson(`${PASTA}/${id}.json`),gravar=p=>fs.writeFileSync(`${PASTA}/${p.id}.json`,JSON.stringify(p,null,1)+'\n');
// Todos os assuntos, já com os de dentro em ordem. Arquivo ilegível vira { falha }.
function arvore(){const m=new Map();for(const id of ids()){let p;try{p=abrir(id)}catch(x){p={id,falha:x.message}}m.set(id,{id,p,nome:p.nome||id,pai:p.pai??null,filhos:[]})}
 for(const a of m.values())if(a.pai!=null&&m.has(a.pai))m.get(a.pai).filhos.push(a.id);
 for(const a of m.values())a.filhos.sort((x,y)=>(m.get(x).p.ordem??1e9)-(m.get(y).p.ordem??1e9)||(x<y?-1:1));return m}
const marca=p=>{const {conferido,ordem,...c}=p;return crypto.createHash('sha1').update(JSON.stringify(c)).digest('hex').slice(0,10)};
/* Confere tudo e devolve os dados prontos, na ordem do mapa. Quem monta o app só usa isto. */
function tudo(){const erros=[],arv=arvore(),e=(id,t)=>erros.push(`${id}: ${t}`);let mapa={},lig=[];
 try{mapa=lerJson(AQUI+'/mapa.json')}catch(x){e('mapa.json',x.message)}try{lig=lerJson(AQUI+'/ligacoes.json')}catch(x){e('ligacoes.json',x.message)}
 if(mapa.formato!==FORMATO)e('mapa.json','formato deve ser '+FORMATO);if((mapa.patentes||[]).map(p=>p.valor).join()!=='1,2,3,4,5,6,7,8,9,10')e('mapa.json','patentes: devem ir de 1 a 10');
 for(const {id,p} of arv.values()){if(p.falha){e(id,'JSON inválido: '+p.falha);continue}conferir(p,id,arv).forEach(t=>e(id,t));(p.duvidas||[]).forEach(t=>e(id,'dúvida pendente: '+t))}
 const motivos=new Map();for(const {id,p} of arv.values())if(p.motivo){const m=p.motivo.trim().toLowerCase();if(motivos.has(m))e(id,`motivo igual ao de ${motivos.get(m)}: escreva um que só sirva para este assunto`);motivos.set(m,id);if(/^patente \d/i.test(m))e(id,'motivo: não repita o número da patente, a tela já mostra')}
 const raizes=[...arv.values()].filter(a=>a.pai==null&&!a.p.falha);if(raizes.length!==1)e('hierarquia','deve ter um assunto sem pai, e tem '+raizes.length);
 const ordem=[];(function desce(id){ordem.push(id);arv.get(id).filhos.forEach(desce)})(raizes[0]?.id??[...arv.keys()][0]);
 const vistos=new Set(ordem);for(const id of arv.keys())if(!vistos.has(id))e(id,'não chega até a raiz: confira o campo pai');
 const sobe=(x,y)=>{const v=new Set();for(let a=arv.get(y);a&&!v.has(a.id);a=arv.get(a.pai)){if(a.id===x)return true;v.add(a.id)}return false},pares=new Set();
 for(const [k,l] of lig.entries()){const q=`ligação ${k+1} (${l.de}, ${l.para})`;if(!arv.has(l.de)||!arv.has(l.para)){e(q,'assunto não existe');continue}if(typeof l.motivo!=='string'||l.motivo.length<10)e(q,'falta o motivo');const c=[l.de,l.para].sort().join();if(pares.has(c))e(q,'repetida');pares.add(c);if(sobe(l.de,l.para)||sobe(l.para,l.de))e(q,'um já está dentro do outro')}
 return {erros,arv,dados:{...mapa,assuntos:ordem.map(id=>{const {ordem,duvidas,...p}=arv.get(id).p;return p}),ligacoes:lig}}}
module.exports={tudo,conferir,ids,abrir,arvore,contarPlacar,FORMATO};

const LIMITES={
 visao:['página inteira: 220 a 650 palavras, contando tudo menos figuras e partes','frase 30 a 180 letras; problema 80 a 480; cena 30 a 300; passos 3 a 7, de 20 a 320 cada','explicacao 1 a 4 parágrafos, de 40 a 520 cada; partes 15 a 150 cada; erros 2 a 5, de 15 a 150 cada','comecar 40 a 360; pergunta 20 a 260; resposta 20 a 420; figuras 1 a 3','figura: título 70, título de passo 40, nota de passo 60, item de coluna 70, volta 80, nota 220','figura grafo: 3 a 7 nós em 2 a 4 fileiras de até 3; nome 28, nota do nó 160, texto da ligação 170; regras no DIAGRAMAS.md','nenhuma frase com mais de 30 palavras'],
 peca:['página inteira: 60 a 240 palavras, contando frase, explicacao, exemplo, erros e desafio','frase 30 a 180 letras; explicacao 1 a 4 parágrafos, de 40 a 520 cada; exemplo 20 a 360','se usar: erros 2 a 5, de 15 a 150 cada; pergunta 20 a 260; resposta 20 a 420; no máximo 1 figura','figura: título 70, título de passo 40, nota de passo 60, item de coluna 70, volta 80, nota 220','figura grafo: 3 a 7 nós em 2 a 4 fileiras de até 3; nome 28, nota do nó 160, texto da ligação 170; regras no DIAGRAMAS.md','nenhuma frase com mais de 30 palavras']};

/* ===== LINHA DE COMANDO ===== */
if(require.main===module){const [cmd='tudo',id,...resto]=process.argv.slice(2),falta=()=>{console.log(`"${id}" não existe em dados/assuntos`);process.exit(1)};
 if(id&&!fs.existsSync(`${PASTA}/${id}.json`))falta();
 if(cmd==='tudo'){const r=tudo();r.erros.slice(0,60).forEach(t=>console.log('- '+t));console.log(r.erros.length?`REPROVADO: ${r.erros.length} erros`:`APROVADO: ${r.dados.assuntos.length} assuntos e ${r.dados.ligacoes.length} ligações`);process.exitCode=r.erros.length?1:0}
 else if(cmd==='conferir'&&id){let r,d=[];try{const p=abrir(id);r=conferir(p,id);d=p.duvidas||[]}catch(x){r=['JSON inválido: '+x.message]}
  console.log(r.length?`REPROVADA ${id}\n  - ${r.join('\n  - ')}`:d.length?`APROVADA ${id}, com ${d.length} dúvida(s) para o revisor resolver antes de publicar\n  ? ${d.join('\n  ? ')}`:`APROVADA ${id}`);process.exitCode=r.length?1:0}
 else if(cmd==='ler'&&id){const arv=arvore(),p=abrir(id),nm=k=>arv.get(k)?.nome||k,cam=[];for(let a=arv.get(p.pai);a;a=arv.get(a.pai))cam.unshift(a.nome);
  const l=[p.nome,cam.join(' > '),p.frase],s=(t,...x)=>x.some(Boolean)&&l.push('',`[${t}]`,...x.filter(Boolean));
  s('Problema',p.problema);typeof p.exemplo==='string'?s('Exemplo',p.exemplo):s('Exemplo',p.exemplo.cena,...p.exemplo.passos.map((t,k)=>`${k+1}. ${t}`));s('Explicação',...p.explicacao);
  for(const f of p.figuras||[]){s(`Figura ${f.tipo}: ${f.titulo}`,...(f.tipo==='placar'?f.versoes.map((v,k)=>{const r=contarPlacar(f,v);return `Versão ${k+1}: ${v.mudanca} | ${f.grupos.map((g,j)=>`${g.nome} ${r.grupos[j].certos}/${r.grupos[j].total}${g.meta?` (meta ${g.meta}%)`:''}`).join(', ')} | geral ${r.geral}% (meta ${f.meta}%) | ${r.passou?'APROVADA':'REPROVADA'}`}):f.tipo==='grafo'?[...f.nos.map(n=>`Nó ${n[2]} (${n[1]}): ${n[3]}`),...f.ligacoes.map((g,k)=>{const no=i=>f.nos.find(n=>n[0]===i)?.[2];return `${k+1}. ${no(g[0])} ${g[3]==='barrada'?'NÃO vai para':'->'} ${no(g[1])}: ${g[2]}`})]:Object.entries(f).filter(([k])=>!['tipo','titulo','nota'].includes(k)).map(([k,v])=>`${k}: ${JSON.stringify(v)}`)),f.nota&&'nota: '+f.nota)}
  s('Erros comuns',...(p.erros||[]).map(t=>'- '+t));s('Por onde começar',p.comecar);p.desafio&&s('Desafio',p.desafio.pergunta,`(resolva primeiro; a resposta sai com: node dados/validar.js resposta ${id})`);
  s('O que tem dentro',...arv.get(id).filhos.map(k=>`- ${nm(k)}${p.partes?.[k]?': '+p.partes[k]:''}`));p.pai!=null&&s('Por que fica dentro de '+nm(p.pai),p.lugar);p.patente&&s(`Patente ${p.patente}: o motivo tem que combinar com o texto`,p.motivo);
  try{s('Ligações',...lerJson(AQUI+'/ligacoes.json').filter(g=>g.de===id||g.para===id).map(g=>`- ${nm(g.de===id?g.para:g.de)}: ${g.motivo}`))}catch{}
  s('Vale conferir',p.valeConferir);s('Dúvidas',...(p.duvidas||[]));s('Origem',`${p.origem.tipo}, issues: ${p.origem.issues.join(', ')||'nenhuma'}`);s('Conferido',!p.conferido?'ainda não':marca(p)===p.conferido.marca?`em ${p.conferido.em}, por ${p.conferido.por}. Fontes: ${(p.conferido.fontes||[]).join(', ')||'nenhuma'}`:'mudou depois da última conferência');console.log(l.join('\n'))}
 else if(cmd==='resposta'&&id)console.log(abrir(id).desafio?.resposta||'Este assunto não tem desafio.');
 else if(cmd==='arvore'){const arv=arvore();(function desce(k,n){const a=arv.get(k);console.log(' '.repeat(n)+`${k}=${a.nome} [${a.p.patente??'-'}]`);a.filhos.forEach(f=>desce(f,n+1))})(id||[...arv.values()].find(a=>a.pai==null).id,0)}
 else if(cmd==='falta'){const arv=arvore(),l=[...arv.values()].sort((x,y)=>(y.p.patente??0)-(x.p.patente??0));
  for(const [nome,f] of [['Fora do padrão novo',a=>!a.p.padrao],['Com assuntos dentro e sem figura',a=>a.filhos.length&&!a.p.figuras],['Com dúvida anotada (valeConferir)',a=>a.p.valeConferir]]){const s=l.filter(f);console.log(`\n${nome}: ${s.length}`);s.slice(0,15).forEach(a=>console.log(`  [${a.p.patente??'-'}] ${a.id} = ${a.nome}`))}}
 else if(cmd==='situacao'){const l=[...arvore().values()].map(a=>a.p),c=l.filter(p=>p.conferido),v=c.filter(p=>marca(p)!==p.conferido.marca);console.log([`${l.length} assuntos`,`${l.filter(p=>p.padrao).length} já no padrão novo`,`${c.length-v.length} com o conteúdo conferido`,`${v.length} mudaram depois de conferidos${v.length?': '+v.map(p=>p.id).join(' '):''}`,`${l.filter(p=>p.valeConferir).length} com uma dúvida anotada (valeConferir)`].join('\n'))}
 else if(cmd==='conferido'&&id&&resto[0]){const p=abrir(id),r=conferir(p,id);if(r.length){console.log('Antes de registrar, corrija:\n- '+r.join('\n- '));process.exit(1)}const h=new Date();p.conferido={em:[h.getFullYear(),h.getMonth()+1,h.getDate()].map(n=>String(n).padStart(2,'0')).join('-'),por:resto[0],marca:marca(p),...(resto.length>1&&{fontes:resto.slice(1)})};gravar(p);console.log('Registrado. Se o texto mudar, o registro deixa de valer.')}
 else if(cmd==='preparar'&&id){const arv=arvore(),no=arv.get(id),p=no.p,A=k=>arv.get(k)?.p||{},nm=k=>arv.get(k)?.nome||k,visao=no.filhos.length>0,ramo=k=>arv.get(k).filhos.flatMap(f=>[f,...ramo(f)]),irmaos=(arv.get(no.pai)?.filhos||[]).filter(k=>k!==id),fundo=(visao?no.filhos.flatMap(ramo):irmaos).slice(0,40);
  const molde=visao?{frase:'',problema:'',exemplo:{cena:'',passos:['','','']},explicacao:['',''],figuras:[{tipo:'fluxo',titulo:'',passos:[['passo','',''],['passo','',''],['fim','','']]}],partes:Object.fromEntries(no.filhos.map(k=>[k,''])),erros:['',''],comecar:'',desafio:{pergunta:'',resposta:''}}:{frase:'',explicacao:[''],exemplo:''};
  console.log([`ASSUNTO: ${no.nome} (${id}), tipo ${visao?'visao':'peca'}`,`DENTRO DE: ${nm(no.pai)||'-'}: ${A(no.pai).frase||''}`,`IRMÃOS: ${irmaos.map(nm).join(', ')||'-'}`,'',
   'TEXTO ATUAL (é a sua fonte de fatos)',p.frase,p.problema||'',...(p.explicacao||[]),p.exemplo?'Exemplo: '+(typeof p.exemplo==='string'?p.exemplo:JSON.stringify(p.exemplo)):'',p.valeConferir?'Vale conferir: '+p.valeConferir:'','',
   `PATENTE ${p.patente}, com o motivo que aparece na página (se não combinar com o texto, reescreva o campo motivo)`,p.motivo||'','',
   ...(visao?['O QUE TEM DENTRO',...no.filhos.map(k=>`- ${k} (${nm(k)}): ${A(k).frase||''} ${(A(k).explicacao||[]).join(' ')}`),'']:[]),
   ...(fundo.length?['DEFINIÇÕES DOS TERMOS DESTE RAMO (antes de usar um destes nomes, confira se o caso bate com a definição)',...fundo.map(k=>`- ${nm(k)}: ${A(k).frase||''}`),'']:[]),
   'LIMITES',...LIMITES[visao?'visao':'peca'],'',
   `ARQUIVO A EDITAR: dados/assuntos/${id}.json`,'Não mude id, nome, pai, ordem, patente nem origem. Troque os campos abaixo, acrescente "padrao": true e use "duvidas": ["..."] para o que o revisor precisa resolver.',JSON.stringify(molde,null,1)].join('\n'))}
 else console.log('Comandos: conferir, preparar, ler, resposta <id>; arvore [id]; falta; situacao; conferido <id> "<quem>" [fonte...]; sem comando, confere tudo')}
