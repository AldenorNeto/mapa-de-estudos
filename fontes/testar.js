// Abre todos os assuntos num Chrome sem janela, em largura de celular e de computador, e responde em texto.
// Também desenha cada tipo de figura no tamanho máximo que o pagina.js aceita: se passa aqui, página aprovada cabe na tela.
//   node fontes/testar.js            (CHROME=caminho, se o Chrome não estiver no lugar comum)
const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),{spawn}=require('child_process'),R=path.join(__dirname,'..');
const chrome=process.env.CHROME||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium'].find(f=>fs.existsSync(f));
if(!chrome){console.log('Chrome não encontrado: informe em CHROME');process.exit(1)}
const t=n=>('mensagem repetida '.repeat(20)).slice(0,n-1)+'x',PAL='responsabilidades-comuns';
const MAX=[
 {tipo:'fluxo',titulo:t(70),passos:[['passo',PAL,t(60)],['dado',t(40),t(60)],['decisao',t(40),t(60)],['passo',t(40),t(60)],['passo',t(40),t(60)],['fim',t(40),t(60)]],volta:t(80),nota:t(220)},
 {tipo:'comparar',titulo:t(70),colunas:[0,1,2].map(()=>[PAL,[PAL,t(70),t(70),t(70),t(70)]]),nota:t(220)},
 {tipo:'camadas',titulo:t(70),camadas:[0,1,2,3,4].map(()=>[PAL,t(60)]),nota:t(220)},
 {tipo:'barras',titulo:t(70),itens:[[t(40),100],[PAL,0],[t(40),50],[t(40),1],[t(40),99]],unidade:'%',nota:t(220)},
 {tipo:'matriz',titulo:t(70),linhas:[t(30),PAL,t(30)],colunas:[PAL,t(30)],celulas:[0,1,2].map(()=>[['certo',PAL,t(60)],['erro',t(30),t(60)]]),nota:t(220)},
 {tipo:'placar',titulo:t(70),meta:85,grupos:[0,1,2,3].map(()=>({nome:t(40),caso:t(60),meta:100})),versoes:[0,1,2].map(k=>({mudanca:t(120),resultados:Array(4).fill('1'.repeat(14)+(k===1?'0':'1'))})),nota:t(220)},
 {tipo:'grafo',titulo:t(70),nos:[['a','pessoa','atendente responsabilidade','x'],['b','passo','mensagens cobrancas pedidos','x'],['c','decisao','mensagens','x'],['d','dado','mensagens cobrancas pedidos',t(160)],['e','passo','reponsabilida repetida','x'],['f','fim','reponsabilida','x']],fileiras:[['a'],['b','c','d'],['e','f']],ligacoes:[['a','b',t(170)],['b','a',t(170)],['b','c',t(170)],['c','b',t(170),'dado'],['c','d',t(170)],['d','a',t(170),'barrada'],['b','e',t(170)],['d','f',t(170)]],nota:t(220)}];
const prova=`(()=>{const ruim=[],q=$('corpo');
 const vaza=()=>{const l=q.getBoundingClientRect(),m=[...q.querySelectorAll('*')].find(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>l.right+1||r.left<l.left-1||(!e.ownerSVGElement&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'))});return m&&(m.tagName+'.'+m.className+': '+m.textContent.slice(0,40))};
 for(let i=0;i<T;i++){abrir(i);const tx=q.textContent,v=vaza();if(v)ruim.push(ASSUNTOS[i].id+' passa da largura em '+v);if(/undefined|NaN|\\[object/.test(tx))ruim.push(ASSUNTOS[i].id+' tem texto quebrado');q.querySelectorAll('.versoes button').forEach(b=>{b.click();const w=vaza();if(w)ruim.push(ASSUNTOS[i].id+' placar passa da largura')});q.querySelectorAll('.grafo .controles button:last-child').forEach(b=>{do{b.click();const w=vaza();if(w)ruim.push(ASSUNTOS[i].id+' grafo passa da largura')}while(b.textContent!=='Seguir o caminho')})}
 for(const f of ${JSON.stringify(MAX)}){q.replaceChildren(figura(f));const v=vaza();if(v)ruim.push('figura '+f.tipo+' no tamanho máximo: '+v);q.querySelectorAll('.no').forEach(n=>{if(n.scrollWidth>n.clientWidth+1)ruim.push('grafo: nome não cabe no nó: '+n.textContent)})}
 if(!$('erro').hidden)ruim.push($('erro').textContent);return {assuntos:T,ruim}})()`;
const casca=`<!doctype html><meta charset=utf-8><pre id=o></pre><script>const L=[360,1100],o=[];let f=0;const ir=()=>{if(f>=L.length){document.getElementById('o').textContent='RES'+JSON.stringify(o)+'FIM';return}const q=document.createElement('iframe');q.style.cssText='border:0;height:800px;width:'+L[f]+'px';q.onload=()=>setTimeout(()=>{let r;try{r=q.contentWindow.eval(${JSON.stringify(prova).replace(/</g,'\\u003c')})}catch(e){r={ruim:[String(e)]}}o.push({largura:L[f],...r});f++;q.remove();ir()},600);q.src='index.html';document.body.append(q)};ir()</script>`;
const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'mapa-teste-'));
const s=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/teste')return r.setHeader('content-type','text/html'),r.end(casca);const a=path.join(R,path.normalize(u));if(!a.startsWith(R)||!fs.existsSync(a)||fs.statSync(a).isDirectory())return r.statusCode=404,r.end();r.setHeader('content-type',a.endsWith('.html')?'text/html':a.endsWith('.js')?'text/javascript':'application/octet-stream');fs.createReadStream(a).pipe(r)}).listen(0,'127.0.0.1',()=>{
 const c=spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--user-data-dir='+perfil,'--virtual-time-budget=20000','--dump-dom',`http://127.0.0.1:${s.address().port}/teste`]);let d='';const lim=setTimeout(()=>c.kill(),55000);c.stdout.on('data',x=>d+=x);
 c.on('close',()=>{clearTimeout(lim);s.close();try{fs.rmSync(perfil,{recursive:true,force:true,maxRetries:5,retryDelay:200})}catch{}
  const m=d.match(/RES(.*?)FIM/s);if(!m){console.log('REPROVADO: o teste não terminou');process.exit(1)}
  const r=JSON.parse(m[1].replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')),n=r.reduce((x,y)=>x+y.ruim.length,0);
  r.forEach(x=>console.log(`largura ${x.largura}: ${x.assuntos} assuntos e ${MAX_N} figuras no limite, ${x.ruim.length} problemas`+x.ruim.slice(0,15).map(p=>'\n  - '+p).join('')));console.log(n?'REPROVADO':'APROVADO');process.exit(n?1:0)})});
const MAX_N=MAX.length;
