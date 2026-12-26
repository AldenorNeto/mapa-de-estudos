// Junta o mapa atual com o evolucao.js e grava o script pronto para rodar.
// uso: node .claude/skills/explodir-temas/preparar.js <saida.js> [teste|normal|grande] [semente] ["foco"] [modelos]
const fs = require('fs'), path = require('path')
const [saida, tamanho = 'normal', semente = '1', foco = '', modelos = 'haiku'] = process.argv.slice(2)
const T = {
  teste: { cegos: 3, ramos: 2, ideias: 6, rodadas: 2, sobrevivem: 12, finalistas: 8 },
  normal: { cegos: 16, ramos: 14, ideias: 12, rodadas: 3, sobrevivem: 80, finalistas: 30 },
  grande: { cegos: 32, ramos: 30, ideias: 14, rodadas: 4, sobrevivem: 120, finalistas: 40 },
}[tamanho]
if (!saida || !T) { console.error('uso: preparar.js <saida.js> [teste|normal|grande] [semente] ["foco"] [modelos separados por vírgula]'); process.exit(1) }
const pasta = path.resolve(__dirname, '../../../dados/assuntos').replace(/\\/g, '/')
const texto = v => typeof v === 'string' ? v : v && typeof v === 'object' ? Object.values(v).map(texto).join(' ') : ''
const mapa = fs.readdirSync(pasta).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(pasta, f), 'utf8')))
  .map(a => ({ id: a.id, nome: a.nome, pai: a.pai || null, patente: a.patente || 0, frase: a.frase || '', palavras: texto([a.frase, a.problema, a.explicacao, a.exemplo, a.erros, a.comecar]).split(/\s+/).length }))
const cfg = { ...T, semente: Number(semente) || 1, foco, modelos: modelos.split(','), pasta }
const modeloJs = fs.readFileSync(path.join(__dirname, 'evolucao.js'), 'utf8')
const pronto = modeloJs.replace('/*MAPA*/[]', () => JSON.stringify(mapa)).replace('/*CFG*/{}', () => JSON.stringify(cfg))
if (pronto.length > 524288) { console.error('script passou de 512 KB: ' + pronto.length); process.exit(1) }
fs.writeFileSync(saida, pronto)
console.log(`${mapa.length} assuntos, ${tamanho}, semente ${cfg.semente}, ${Math.round(pronto.length / 1024)} KB em ${path.resolve(saida)}`)
