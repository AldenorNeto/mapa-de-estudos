---
name: explodir-temas
description: Descobre assuntos que faltam no mapa de estudos, e pedaços rasos dos que já existem. Solta muitos agentes baratos para cuspir ideias sem critério, faz torneios em que outros agentes baratos só comparam uma ideia com a outra, cruza as vencedoras por algumas rodadas e entrega poucas finalistas para o modelo forte julgar. Use quando pedirem para expandir o mapa, achar gaps, pontos cegos, temas novos, fazer brainstorm de assuntos ou "explodir temas".
---

# Explodir temas

Um relógio parado acerta duas vezes por dia. Um modelo fraco erra na maioria das ideias, mas de vez em quando traz uma que ninguém tinha pensado. Esta skill produz muitas, deixa que elas disputem entre si e só gasta modelo forte no que sobrou.

A regra do ambiente: **o juiz fraco nunca responde "esta ideia é boa?", só "qual destas ganha da outra?"**. A gazela não precisa correr mais que o leão, basta correr mais que a gazela do lado.

## Rodar

1. Gere o script com o mapa de agora (rode `git pull` antes):

```
node .claude/skills/explodir-temas/preparar.js <pasta temporária>/evolucao.js normal <semente> "<foco opcional>" haiku
```

- Tamanho: `teste` (uns 25 agentes), `normal` (uns 110) ou `grande` (uns 250). Avise o tamanho a quem pediu.
- Semente: um número diferente a cada caçada. A mesma semente repete as mesmas lentes, ramos e sorteios.
- Foco: só se a pessoa pediu um tema. Sem foco, a caçada é aberta, que é onde aparecem os pontos cegos.
- Modelos: um ou mais, separados por vírgula (`haiku,sonnet`). Misturar modelos diferentes traz ideias diferentes.

2. Chame a ferramenta Workflow com `scriptPath` apontando para o arquivo gerado. Invocar esta skill é o pedido para usar vários agentes.

3. Leia só o resultado. Não abra a transcrição dos agentes: o ganho está em não ler os litros de texto que morreram no caminho.

## O que acontece lá dentro

| Etapa | Quem faz | O quê |
|---|---|---|
| Explosão | modelo barato | Metade não vê o mapa e parte de uma lente estranha. Metade recebe um ramo e procura o C entre A, B e D, ou o C que está raso |
| Limpeza | código | Junta repetidas e tira o que já existe com o mesmo nome |
| Ambiente | modelo barato | Ordena grupos de 8, sorteados, por um critério só. Cada ideia disputa em dois grupos por rodada |
| Seleção | código | Cada área e cada critério indicam, em rodízio, a sua melhor. Parente próxima de uma escolhida não entra, filhos ocupam no máximo metade das vagas e alguns azarões passam por sorteio |
| Cruzamento | modelo barato | Pares de áreas diferentes viram um filho, e entram imigrantes que não se parecem com ninguém |
| Cobertura | modelo barato | Só aqui alguém abre arquivo: o mapa já ensina isso? |
| Final | modelo barato | Último torneio, com os três critérios |

## Julgar as finalistas (modelo forte)

É a única parte que pede critério próprio. O torneio diz qual ideia ganhou das vizinhas, não que ela presta.

1. Para cada finalista: **que decisão, erro caro ou entrega muda se a pessoa souber isso?** Sem resposta concreta, corte.
2. Desconfie de `coberto` e de `ausente`: foi um modelo fraco que conferiu. Procure você mesmo no mapa antes de aceitar.
3. Junte as que são a mesma coisa com nomes diferentes. Várias com a mesma raiz costumam indicar **um pai que falta**, e isso vale mais que cada uma.
4. Separe em três: assunto novo, página existente para aprofundar, e nada.
5. Olhe `mortasAoAcaso`. Se houver coisa boa ali, o ambiente está eliminando mal: diga isso e ajuste os critérios em `PRESSAO` antes da próxima caçada.
6. Diga à pessoa quantas entraram, quantas você aceitou e o que ela provavelmente não tinha pensado. Aceitar poucas é o esperado. **Não aceite para fazer volume:** assunto demais também é defeito.

Ideia de modelo não é fonte. Os fatos são conferidos quando a página for escrita.

## Depois

Assunto aceito segue o `dados/CONTINUAR.md` (pai, ordem, patente) e o `dados/PADRAO.md` (texto e conferência). O HTML não muda: a página se monta a partir dos dados. Patente de assunto existente só muda com o dono pedindo.

## O que já deu errado

- **Seleção pela média geral, sem nicho:** em três rodadas uma família tomou conta, e quase todas as finalistas eram versões de "a IA estraga um dado". Ideias melhores e diferentes morreram na primeira rodada. Foi a `mortasAoAcaso` que mostrou.
- **Agente comum em vez de `Explore`:** cada um carregava as instruções pessoais e do projeto, gastava cerca de um terço a mais e podia levar contexto de trabalho para as ideias. Mesmo assim, descarte ideia que revele setor ou empresa: o repositório é público.
- **Custo:** a maior parte é o contexto fixo de cada agente, não o texto das ideias (cerca de 5 milhões de tokens de Haiku em 92 agentes). Para economizar, diminua o número de agentes e aumente o trabalho de cada um.

## Mexer no algoritmo

`evolucao.js` é o processo e `preparar.js` injeta os dados. Lentes, critérios e tamanhos ficam em listas no começo de cada um. Rode `teste` depois de mudar.
