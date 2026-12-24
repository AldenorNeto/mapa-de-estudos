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
| O que muda quando troco a versão? | `placar` | `meta`, `grupos`, `versoes`, `nota` |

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

## Um exemplo de cada

```json
{"tipo":"fluxo","titulo":"Como o pedido é pago","passos":[["dado","Pedido","chega pela fila"],["decisao","Já foi pago?","procura pelo número"],["passo","Cobra o cartão",""],["fim","Pago","uma vez só"]],"volta":"Se cair no meio, volta ao começo."}
{"tipo":"comparar","titulo":"Fila ou log","colunas":[["Fila",["a mensagem some depois de lida"]],["Log",["a mensagem fica e pode ser relida"]]]}
{"tipo":"camadas","titulo":"Onde o pedido passa","camadas":[["Tela","o que a pessoa vê"],["Servidor","as regras"],["Banco","onde fica guardado"]]}
{"tipo":"barras","titulo":"Acerto por tentativa","unidade":"%","itens":[["1 tentativa",90],["5 seguidas",59]],"nota":"Conta para tentativas independentes: 0,9 elevado a 5 é 0,59."}
{"tipo":"matriz","titulo":"O alarme e o fogo","linhas":["Tem fogo","Não tem fogo"],"colunas":["Tocou","Não tocou"],"celulas":[[["certo","Avisou",""],["erro","Falhou","o pior caso"]],[["erro","Alarme falso",""],["certo","Silêncio",""]]]}
{"tipo":"placar","titulo":"Três versões do filtro","meta":80,"grupos":[{"nome":"Comuns","caso":"promoção repetida"},{"nome":"Críticos","caso":"aviso do banco","meta":100}],"versoes":[{"mudanca":"Versão inicial.","resultados":["1110010110","111"]},{"mudanca":"Bloqueia mais.","resultados":["1111111111","101"]}],"nota":"Números inventados para o exemplo."}
```

No `placar`, cada algarismo é um caso: 1 acertou, 0 errou. O mesmo caso fica sempre na mesma posição em todas as versões. Não escreva porcentagem nem "aprovada" no `titulo` ou na `mudanca`: o app calcula.

## Onde escrever

No campo `figuras` de `fontes/paginas/<id>.json`, seguindo o `PADRAO.md`. O `fontes/aprofundar/` é o formato antigo e continua funcionando, mas página nova não vai lá.
