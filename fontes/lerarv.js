const fs=require('fs');module.exports=N=>{const st=[],r=[];for(const l of fs.readFileSync(N+'/arvore.txt','utf8').split(/\r?\n/)){if(!l.trim())continue;const d=l.match(/^ */)[0].length,[id,nome]=l.trim().split('=');st[d]=id;r.push({id,nome,pai:d?st[d-1]:null,d})}return r};
if(require.main===module){const N=process.argv[2],r=module.exports(N),L=JSON.parse(fs.readFileSync(N+'/a10.json')),o=new Map(L.map(a=>[a.id,a])),n=new Map(r.map(a=>[a.id,a]));
const c={};r.forEach(a=>{c[a.id]=(c[a.id]||0)+1});console.log('total',r.length,'dup',Object.keys(c).filter(k=>c[k]>1),'sumiram',L.filter(a=>!n.has(a.id)).map(a=>a.id));
console.log('novos',r.filter(a=>!o.has(a.id)).map(a=>a.id).join(' '));
console.log('MOVIDOS');r.filter(a=>o.has(a.id)&&o.get(a.id).pai!==a.pai).forEach(a=>console.log(a.id,'<',o.get(a.id).pai,'>',a.pai));
console.log('PAI RENOMEADO, lugar antigo');r.filter(a=>o.has(a.id)&&a.pai&&o.get(a.id).pai===a.pai&&n.get(a.pai).nome&&n.get(a.pai).nome!==o.get(a.pai).nome||o.has(a.id)&&a.nome&&o.get(a.id).pai===a.pai&&a.nome!==o.get(a.id).nome).forEach(a=>console.log(a.id,':',o.get(a.id).lugar));
const f={};r.forEach(a=>f[a.pai]=(f[a.pai]||0)+1);console.log('filho unico',Object.keys(f).filter(k=>f[k]===1).join(' '),'prof',Math.max(...r.map(a=>a.d)))}
