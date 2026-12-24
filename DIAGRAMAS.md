# Padrão de diagramas

Cada assunto pode ter `figuras`: uma lista de dados que a página desenha. Ninguém desenha à mão, então todo diagrama sai igual, segue o tema claro ou escuro e cabe no celular.

## Qual usar

| A pergunta que o leitor faz | Tipo | Dados |
|---|---|---|
| Em que ordem acontece? | `fluxo` | `passos:[[tipo,título,nota]]`, `volta` opcional |
| Qual a diferença entre eles? | `comparar` | `colunas:[[título,[itens]]]` (2 a 3) |
| O que se apoia em quê? | `camadas` | `camadas:[[título,nota]]`, do topo para a base |
| Quanto? | `barras` | `itens:[[rótulo,valor]]`, `unidade`, `max` |
| O que acontece em cada combinação? | `matriz` | `linhas`, `colunas`, `celulas:[[[tipo,título,nota]]]` |

Toda figura tem `tipo` e `titulo`, e pode ter `nota`.

## Sinais fixos

- Fluxo: borda cheia é passo (`passo`), tracejada é dado (`dado`), dourada com ◇ é decisão (`decisao`), fundo escuro é resultado (`fim`).
- Matriz: borda dourada é acerto (`certo`), tracejada em alerta é erro (`erro`).
- Cor nunca é o único sinal.

## Regras

- Um diagrama responde uma pergunta. Se precisa de legenda longa, são dois.
- Até 6 passos, 3 colunas, 5 barras. Frases curtas.
- Número inventado para ilustrar diz isso na `nota`. Número calculado mostra a conta.
- Imagem só quando um diagrama não resolve, e nunca de fora do repo.

## Onde escrever

Um arquivo por ramo em `fontes/aprofundar/`, com `NOVO`, `EDIT` e `PONTE`. Veja `evals.js`.
