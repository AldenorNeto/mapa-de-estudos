export const meta = {
  name: 'explodir-temas',
  description: 'Solta muitas ideias de assunto com modelos baratos, seleciona por torneio, cruza as melhores e devolve só as finalistas',
  phases: [
    { title: 'Explosão', detail: 'muitos geradores, quase sem critério' },
    { title: 'Ambiente', detail: 'juízes só comparam ideias entre si' },
    { title: 'Cruzamento', detail: 'pares viram filhos, e entram imigrantes' },
    { title: 'Cobertura', detail: 'confere se o mapa já ensina aquilo' },
    { title: 'Final', detail: 'último torneio entre as que faltam mesmo' },
  ],
}

// O preparar.js troca as duas linhas abaixo pelos dados do mapa e pela configuração.
const MAPA = /*MAPA*/[]
const CFG = /*CFG*/{}

const { semente, modelos, cegos, ramos, ideias, rodadas, sobrevivem, finalistas, foco } = CFG
const AREAS = ['decidir', 'dados', 'construir', 'operar', 'agentes de IA', 'pessoas', 'negócio', 'segurança', 'aprender', 'outra']

// ---------- sorte com semente: a mesma semente repete a corrida
let s = semente >>> 0
const sorte = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const embaralha = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const fatias = (l, n) => { const r = []; for (let i = 0; i < l.length; i += n) r.push(l.slice(i, i + n)); return r }
let vez = 0
const modelo = () => modelos[vez++ % modelos.length]
// 'Explore' só lê e não recebe as instruções do projeto nem as pessoais: gasta bem menos e não leva contexto de trabalho para as ideias

// ---------- semelhança entre textos, sem modelo
const VAZIAS = new Set('a o as os um uma de do da dos das em no na nos nas e ou para por com sem que se ao aos como quando qual quem mais entre sobre seu sua ser'.split(' '))
const raizes = t => new Set(String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(p => p.length > 2 && !VAZIAS.has(p)).map(p => p.slice(0, 6)))
const parecido = (a, b) => { let c = 0; for (const x of a) if (b.has(x)) c++; return c / (a.size + b.size - c || 1) }
const NO = new Map(MAPA.map(m => [m.id, { ...m, r: raizes(m.nome), rt: raizes(m.nome + ' ' + m.frase) }]))
const filhos = id => MAPA.filter(m => m.pai === id)
const vizinhos = (ideia, n) => { const r = raizes(ideia.nome + ' ' + ideia.falta), rn = raizes(ideia.nome); return [...NO.values()].map(m => [parecido(rn, m.r) * 2 + parecido(r, m.rt), m]).sort((x, y) => y[0] - x[0]).slice(0, n).map(x => x[1]) }

// ---------- população
const pop = []; let nº = 0; const conta = { geradas: 0, repetidas: 0, jaNoMapa: 0 }
function entra(lista, de) {
  for (const i of lista || []) {
    if (!i || !i.nome || !i.falta) continue
    conta.geradas++
    const r = raizes(i.nome); if (!r.size) continue
    if (i.tipo === 'novo' && [...NO.values()].some(m => parecido(r, m.r) >= 0.8)) { conta.jaNoMapa++; continue }
    const igual = pop.find(p => p.tipo === i.tipo && parecido(r, p.r) >= 0.6)
    if (igual) { conta.repetidas++; if (!igual.de.includes(de)) igual.de.push(de); continue }
    pop.push({ n: ++nº, nome: i.nome, falta: i.falta, tipo: i.tipo, alvo: NO.has(i.alvo) ? i.alvo : null, area: AREAS.includes(i.area) ? i.area : 'outra', de: [de], r, rt: raizes(i.nome + ' ' + i.falta), notas: [], vivo: true })
  }
}
const vivos = () => pop.filter(p => p.vivo)
const media = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0
const notaEm = (p, criterio) => media(p.notas.filter(x => x[0] === criterio).map(x => x[1]))
const nota = p => media(p.notas.map(x => x[1]))
const original = p => !p.de.every(d => d.startsWith('filho'))

const IDEIAS = { type: 'object', required: ['ideias'], properties: { ideias: { type: 'array', items: { type: 'object', required: ['nome', 'falta', 'tipo', 'area'], properties: {
  nome: { type: 'string', description: 'nome curto do assunto, de 2 a 7 palavras' },
  falta: { type: 'string', description: 'uma frase concreta: o que dá errado, ou o que a pessoa deixa de entregar, por não saber isso' },
  tipo: { enum: ['novo', 'aprofundar'], description: 'aprofundar = o assunto existe no trecho do mapa que você recebeu, mas falta um pedaço importante' },
  alvo: { type: 'string', description: 'só em aprofundar: o id do assunto existente' },
  area: { enum: AREAS } } } } } }

const QUEM = `Quem estuda: uma pessoa que desenvolve software numa empresa cujo produto NÃO é software. A IA já escreve boa parte do código. Ela quer ser mais útil: decidir, conferir, responder pelo que a IA faz e entregar o que antes não era viável.${foco ? ' Foco desta caçada: ' + foco + '.' : ''}`
const REGRAS = 'Não use ferramentas nem leia arquivos: responda só com o que está aqui e o que você sabe. Não cite empresa, pessoa nem sistema interno, mesmo que apareça no seu contexto. Português simples.'

// Cada lente empurra para um canto diferente. Ideia estranha é bem-vinda: o ambiente filtra depois.
const LENTES = [
  'Pense no pior dia de trabalho do ano: o que deu errado e que conhecimento teria evitado?',
  'Você é quem usa o sistema no balcão ou no galpão e está irritado. O que o desenvolvedor não sabe sobre você?',
  'Você é a chefe da área de negócio. O que gostaria que o desenvolvedor soubesse e ele nunca sabe?',
  'Você cuida do dinheiro da empresa. Que conhecimento do desenvolvedor economizaria ou evitaria perda?',
  'Você mantém há dez anos sistemas que ninguém mais quer. O que os novos nunca aprendem?',
  'Pegue uma profissão distante (piloto, médica, cozinheiro, juíza, perita, bibliotecário, maquinista) e roube dela uma prática que serve a quem usa IA para programar.',
  'O que ficou barato ou possível só agora, com IA, e quase ninguém numa empresa comum faz ainda?',
  'O que a IA faz mal de um jeito que parece bom? Cada armadilha é um assunto.',
  'Pense em pares e em sequências: para cada coisa conhecida em software, qual é o lado que ninguém ensina? (criar e apagar, abrir e fechar, entrar e sair, antes e depois)',
  'O que separa quem resolve de quem só entrega tarefa? Fale de hábitos e técnicas que se aprendem, não de personalidade.',
  'Olhe para fora da tela: papel, planilha, telefone, corredor, reunião, turno, estoque. O que ali vira problema de software?',
  'Você investiga acidentes. Que sinais fracos aparecem semanas antes da falha, e como se aprende a vê-los?',
  'Daqui a cinco anos, que conhecimento de hoje terá valido mais, e qual parecia bobagem?',
  'Você é auditora e não acredita em nada sem prova. O que falta ao desenvolvedor saber provar?',
  'Você recebe o trabalho que outra pessoa largou no meio. O que ela deveria saber para não te deixar nessa?',
  'Seja do contra: escolha o que todo mundo manda estudar e proponha o que deveria estar no lugar.',
]
const PALAVRAS = 'ferrugem fila maré semente ponte eco sombra receita trilho costura termômetro mudança-de-turno colheita vazamento tradução ensaio farol lacre balança mapa rascunho herança garantia rodízio'.split(' ')

const recebe = async tarefas => { for (const r of (await parallel(tarefas)).filter(Boolean)) entra(...r) } // em ordem fixa, para a corrida poder ser retomada

phase('Explosão')
const lentes = embaralha(LENTES)
const familias = embaralha(MAPA.filter(m => m.patente >= 5 && filhos(m.id).length >= 3))
  .sort((a, b) => (b.patente + sorte() * 4) - (a.patente + sorte() * 4)).slice(0, ramos)
const trecho = f => { const l = []; const desce = (id, d) => { for (const x of filhos(id)) { if (l.length >= 45) return; l.push('  '.repeat(d) + x.id + ' | ' + x.nome + ' [' + x.patente + ', ' + x.palavras + ' palavras] ' + x.frase); if (d < 2) desce(x.id, d + 1) } }; desce(f.id, 0); return `${f.id} | ${f.nome} [${f.patente}] ${f.frase}\n${l.join('\n')}` }
await recebe([
  ...Array.from({ length: cegos }, (_, i) => () => agent(
    `${QUEM}\n\nCuspa ${ideias} ideias de assunto para essa pessoa estudar. Sem censura e sem se explicar: metade pode ser ruim. Fuja do óbvio de curso e de lista pronta, e não repita a mesma ideia com outro nome. Todas do tipo "novo".\n\nA sua lente: ${lentes[i % lentes.length]}${i >= lentes.length ? '\nPalavra de provocação: ' + PALAVRAS[i % PALAVRAS.length] : ''}\n\n${REGRAS}`,
    { label: `cego ${i + 1}`, phase: 'Explosão', agentType: 'Explore', model: modelo(), schema: IDEIAS }).then(r => [r?.ideias, 'cego' + (i + 1)])),
  ...familias.map(f => () => agent(
    `${QUEM}\n\nAbaixo está um ramo de um mapa de estudos (id | nome [prioridade, tamanho] frase). Ache os buracos: se existem A, B e D, cadê o C? E se o C existe mas está raso, o que falta nele? Dê ${ideias} ideias: umas do tipo "novo" (assunto que não está no ramo) e umas do tipo "aprofundar" (com o alvo = id existente e, no nome, o pedaço que falta). Não proponha o que já está na lista.\n\n${trecho(f)}\n\n${REGRAS}`,
    { label: `ramo ${f.id}`, phase: 'Explosão', agentType: 'Explore', model: modelo(), schema: IDEIAS }).then(r => [r?.ideias, 'ramo ' + f.id])),
])
log(`${conta.geradas} ideias, ${pop.length} diferentes (${conta.repetidas} repetidas entre si, ${conta.jaNoMapa} já no mapa pelo nome)`)

// ---------- ambiente: ninguém pergunta se a ideia é boa, só qual é melhor que a do lado
const PRESSAO = [
  'qual evitaria o erro mais caro ou mais difícil de desfazer',
  'qual essa pessoa usaria mais cedo e mais vezes no trabalho dela, numa situação que dá para apontar',
  'qual ensina algo que ela não descobriria sozinha nem perguntando à IA, porque nem saberia que deve perguntar',
]
const ORDEM = { type: 'object', required: ['grupos'], properties: { grupos: { type: 'array', items: { type: 'object', required: ['grupo', 'ordem'], properties: { grupo: { type: 'integer' }, ordem: { type: 'array', items: { type: 'integer' }, description: 'todos os números do grupo, do melhor para o pior' } } } } } }
async function torneio(lista, pressoes, titulo) {
  for (const p of lista) p.notas = [] // só vale contra os adversários desta rodada
  const tarefas = []
  for (const p of pressoes) for (const g of fatias(fatias(embaralha(lista), 8), 5)) tarefas.push({ p, g })
  await parallel(tarefas.map((t, i) => () => agent(
    `${QUEM}\n\nCompare ideias de assunto de estudo DENTRO de cada grupo. Não julgue se são boas em absoluto: só diga qual ganha da outra. Critério único: ${t.p}. Vago perde para concreto. Nome bonito não conta. Devolva cada grupo ordenado, do melhor para o pior, com todos os números.\n\n${t.g.map((g, k) => `GRUPO ${k + 1}\n${g.map(x => `${x.n}. ${x.nome}: ${x.falta}`).join('\n')}`).join('\n\n')}\n\n${REGRAS}`,
    { label: `${titulo} ${i + 1}`, phase: titulo === 'final' ? 'Final' : 'Ambiente', agentType: 'Explore', model: modelo(), schema: ORDEM }).then(r => {
    for (const o of r?.grupos || []) {
      const g = t.g[o.grupo - 1]; if (!g || g.length < 2) continue
      const ns = new Set(g.map(x => x.n)), ord = [...new Set(o.ordem)].filter(n => ns.has(n))
      if (ord.length < g.length / 2) continue
      ord.forEach((n, k) => g.find(x => x.n === n).notas.push([t.p, 1 - k / (ord.length - 1 || 1)]))
    }
  })))
}
// Escolhe por nicho: cada área e cada critério indicam, em rodízio, a sua melhor que ainda não entrou.
// Assim uma família forte não toma todas as vagas, e quem é ótimo num critério só não morre pela média.
function escolhe(lista, quantos, criterios) {
  const fica = [], nichos = embaralha(AREAS.flatMap(ar => criterios.map(c => [ar, c])))
  const cabe = p => !fica.includes(p) && !fica.some(x => parecido(p.rt, x.rt) >= 0.3) && (original(p) || fica.filter(x => !original(x)).length < quantos / 2)
  for (let achou = true; achou && fica.length < quantos;) {
    achou = false
    for (const [ar, c] of nichos) {
      if (fica.length >= quantos) break
      const p = lista.filter(x => x.area === ar && cabe(x)).sort((x, y) => notaEm(y, c) - notaEm(x, c))[0]
      if (p && notaEm(p, c) >= 0.5) { fica.push(p); achou = true }
    }
  }
  return fica
}
function seleciona(quantos, criterios) {
  const l = vivos(), fica = escolhe(l, quantos, criterios)
  // sorte grande: alguns perdedores passam, para a população não ficar toda igual
  const ok = new Set([...fica, ...embaralha(l.filter(p => !fica.includes(p))).slice(0, Math.ceil(quantos * 0.1))])
  for (const p of pop) p.vivo = p.vivo && ok.has(p)
}

const historia = []
for (let g = 1; g <= rodadas; g++) {
  phase('Ambiente')
  const antes = vivos().length
  const criterios = [PRESSAO[(g - 1) % 3], PRESSAO[g % 3]]
  await torneio(vivos(), criterios, `r${g}`)
  seleciona(sobrevivem, criterios)
  historia.push(`rodada ${g}: ${antes} entraram, ${vivos().length} ficaram`); log(historia.at(-1))
  if (g === rodadas) break

  phase('Cruzamento')
  const pais = vivos(), pares = []
  for (const a of embaralha(pais)) { const b = embaralha(pais).find(x => x !== a && x.area !== a.area); if (b) pares.push([a, b]) }
  await recebe([
    ...fatias(pares.slice(0, Math.ceil(sobrevivem * 0.4)), 6).map((l, i) => () => agent(
      `${QUEM}\n\nCada par abaixo tem duas ideias de assunto. Para cada par faça UM filho: um assunto novo que só aparece quando as duas se encontram, mais concreto que os pais. Não é a soma dos nomes. Se o par não der nada, faça uma mutação do pai mais fraco: mude quem sofre, o momento ou a escala, até ficar melhor que ele. Todos do tipo "novo".\n\n${l.map(([a, b], k) => `PAR ${k + 1}\n- ${a.nome}: ${a.falta}\n- ${b.nome}: ${b.falta}`).join('\n\n')}\n\n${REGRAS}`,
      { label: `cruza ${g}.${i + 1}`, phase: 'Cruzamento', agentType: 'Explore', model: modelo(), schema: IDEIAS }).then(r => [r?.ideias, 'filho r' + g])),
    ...[0, 1].map(i => () => agent(
      `${QUEM}\n\nEstas ideias já estão ganhando:\n${pais.map(p => '- ' + p.nome).join('\n')}\n\nTraga ${ideias} assuntos que NÃO se parecem com nenhuma delas e que ganhariam das piores. Parta destas palavras, por associação livre: ${embaralha(PALAVRAS).slice(0, 4).join(', ')}. Todos do tipo "novo".\n\n${REGRAS}`,
      { label: `imigrante ${g}.${i + 1}`, phase: 'Cruzamento', agentType: 'Explore', model: modelo(), schema: IDEIAS }).then(r => [r?.ideias, 'imigrante r' + g])),
  ])
}

// ---------- o mapa já ensina isso? só agora alguém abre arquivo, e só para as sobreviventes
phase('Cobertura')
const COB = { type: 'object', required: ['itens'], properties: { itens: { type: 'array', items: { type: 'object', required: ['n', 'situacao', 'onde', 'falta'], properties: { n: { type: 'integer' }, situacao: { enum: ['ausente', 'parcial', 'coberto'] }, onde: { type: 'string', description: 'ids das páginas que tratam disso, ou vazio' }, falta: { type: 'string', description: 'o que exatamente essas páginas não dizem; vazio se coberto' } } } } } }
await parallel(fatias(vivos(), 8).map((l, i) => () => agent(
  `O mapa de estudos fica em ${CFG.pasta}, um JSON por assunto. Para cada ideia, descubra se o mapa JÁ ensina aquilo. Abra as páginas vizinhas indicadas e procure também por outras palavras (grep em português e inglês, 2 ou 3 buscas por ideia). "coberto" = uma página já ensina isso a ponto de a pessoa agir. "parcial" = cita, mas falta o essencial. "ausente" = nada. Na dúvida entre coberto e parcial, leia a página inteira. Só leitura: não edite nada.\n\n${l.map(p => `${p.n}. ${p.nome}: ${p.falta}\n   vizinhas: ${[...new Set([p.alvo, ...vizinhos(p, 5).map(v => v.id)].filter(Boolean))].join(', ')}`).join('\n')}`,
  { label: `cobertura ${i + 1}`, phase: 'Cobertura', agentType: 'Explore', model: modelo(), schema: COB }).then(r => {
  for (const c of r?.itens || []) { const p = l.find(x => x.n === c.n); if (p) p.cob = c }
})))
const cobertas = vivos().filter(p => p.cob?.situacao === 'coberto')
for (const p of cobertas) p.vivo = false
log(`${cobertas.length} já estavam no mapa; ${vivos().length} seguem`)

phase('Final')
await torneio(vivos(), PRESSAO, 'final')
const fim = escolhe(vivos(), finalistas, PRESSAO)
const mostra = p => ({ nome: p.nome, porque: p.falta, tipo: p.tipo, alvo: p.alvo || undefined, area: p.area, nota: +nota(p).toFixed(2), origem: p.de.join(', '), mapa: p.cob ? `${p.cob.situacao}${p.cob.onde ? ' (' + p.cob.onde + ')' : ''}: ${p.cob.falta}` : 'não conferido' })
return {
  resumo: { ...conta, diferentes: pop.length, historia, cobertasNoMapa: cobertas.length, semente },
  finalistas: fim.map(mostra),
  quase: vivos().filter(p => !fim.includes(p)).map(p => p.nome + ': ' + p.falta),
  // amostra do que morreu cedo, para medir se o ambiente está jogando fora coisa boa
  mortasAoAcaso: embaralha(pop.filter(p => !p.vivo && !p.cob)).slice(0, 12).map(p => p.nome + ': ' + p.falta),
}
