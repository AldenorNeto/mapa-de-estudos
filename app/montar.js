// Gera o site a partir de dados/ e app/. Com erro nos dados, não grava nada.
//   node app/montar.js
const fs=require('fs'),R=__dirname.replace(/\\/g,'/')+'/..',D=require(R+'/dados/validar.js');
const {erros,dados}=D.tudo();if(erros.length){erros.slice(0,60).forEach(t=>console.log('- '+t));console.log(erros.length+' erros nos dados: nada foi gravado');process.exit(1)}
const VERSAO=fs.readFileSync(R+'/app/versao.txt','utf8').trim(),ler=a=>fs.readFileSync(R+'/app/'+a,'utf8').replace(/\r\n/g,'\n').split('__VERSAO__').join(VERSAO).split('__FORMATO__').join(D.FORMATO);
const html=ler('modelo.html'),{assuntos,ligacoes,...resto}=dados,linhas=l=>'[\n'+l.map(x=>JSON.stringify(x)).join(',\n')+'\n]';
// Calcula a posição de cada assunto com o mesmo código do app, para o celular não precisar calcular ao abrir.
const abre='function montarMapa(DADOS,POSICOES){',codigo=html.slice(html.indexOf(abre)+abre.length,html.indexOf('/* ===== DESENHO'));
const pos=new Function('DADOS','POSICOES',codigo+';const xy=[];for(let i=0;i<T;i++)xy.push(Math.round(X[i]),Math.round(Y[i]));return {de:assinatura,xy}')(dados,null);
// Cada peça interativa vira um documento completo e isolado: sem rede, só o próprio estilo e script.
const PECAS=R+'/dados/interativos';fs.mkdirSync(R+'/interativos',{recursive:true});
for(const f of fs.existsSync(PECAS)?fs.readdirSync(PECAS).filter(f=>f.endsWith('.html')):[])fs.writeFileSync(R+'/interativos/'+f,
 '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'">'+
 '<meta name="viewport" content="width=device-width,initial-scale=1"><style>'+ler('interativo.css')+'</style></head><body>'+fs.readFileSync(PECAS+'/'+f,'utf8').replace(/\r\n/g,'\n')+
 '<style>'+ler('interativo-celular.css')+'</style><script>new ResizeObserver(()=>parent.postMessage({altura:document.body.scrollHeight},"*")).observe(document.body)</script></body></html>\n');
fs.writeFileSync(R+'/index.html',html);fs.writeFileSync(R+'/sw.js',ler('sw.js'));fs.writeFileSync(R+'/versao.txt',VERSAO+'\n');
fs.writeFileSync(R+'/dados.json',JSON.stringify(resto).slice(0,-1)+',\n"assuntos":'+linhas(assuntos)+',\n"ligacoes":'+linhas(ligacoes)+'}\n');
fs.writeFileSync(R+'/posicoes.json',JSON.stringify(pos)+'\n');
console.log(`${assuntos.length} assuntos e ${ligacoes.length} ligações, versão ${VERSAO}`);
