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
| Quem fala com quem, e o que passa entre eles? | `grafo` | `nos`, `fileiras`, `ligacoes` |
| O que muda quando troco a versão? | `placar` | `meta`, `grupos`, `versoes`, `nota` |

Toda figura tem `tipo` e `titulo`, e pode ter `nota`.

## Sinais fixos

- Fluxo: borda cheia é passo (`passo`), tracejada é dado (`dado`), dourada com ◇ é decisão (`decisao`), fundo escuro é resultado (`fim`).
- Matriz: borda dourada é acerto (`certo`), tracejada em alerta é erro (`erro`).
- Cor nunca é o único sinal.

## Regras

- Um diagrama responde uma pergunta. Se precisa de legenda longa, são dois.
- Fluxo de 3 a 6 passos; comparar 2 ou 3 colunas de até 5 itens; camadas e barras de 2 a 5; matriz de 2 ou 3 linhas por 2 colunas; grafo de 3 a 7 nós, 2 a 4 fileiras e 2 a 8 ligações. Frases curtas.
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

## Grafo

Use quando há ida e volta, mais de um caminho ou uma ligação que não deve existir. Se é só uma sequência reta, use `fluxo`. O leitor segue o caminho passo a passo ou toca num nó para ver o papel dele.

```json
{"tipo":"grafo","titulo":"Quem fala com quem num pedido","nos":[["cliente","pessoa","Cliente","Faz o pedido e recebe a resposta."],["loja","passo","Loja","Confere o pedido e responde."],["banco","dado","Banco","Guarda o estoque da loja."]],"fileiras":[["cliente"],["loja"],["banco"]],"ligacoes":[["cliente","loja","Pede duas canecas azuis."],["banco","loja","Informa que há cinco canecas.","dado"],["loja","cliente","Confirma o pedido das duas canecas."]]}
```

- `nos`: `[id, tipo, nome, nota]`, de 3 a 7. A nota diz o papel do nó. Tipos: `pessoa` (alguém que age), `passo` (programa, serviço ou processo que faz algo), `dado` (o que é guardado ou consultado), `decisao` (onde o caminho se divide), `fim` (resultado).
- `fileiras`: de cima para baixo, com até 3 nós cada. `null` deixa um espaço vazio, para alinhar com a fileira vizinha.
- `ligacoes`: `[de, para, texto]`, na ordem em que acontecem. O texto diz o que passa ali, no exemplo da página. Um quarto campo, opcional: `dado` para informação consultada, `barrada` para o que não deve passar (deixe por último).
- Nome de nó: a maior palavra tem até 24 letras numa fileira de 1 nó, 14 numa de 2 e 9 numa de 3.
- Só dá para ligar nós de fileiras vizinhas, ou vizinhos na mesma fileira, e as linhas não podem se cruzar. O conferidor acusa e diz o que mudar.

No `placar`, cada algarismo é um caso: 1 acertou, 0 errou. O mesmo caso fica sempre na mesma posição em todas as versões. Não escreva porcentagem nem "aprovada" no `titulo` ou na `mudanca`: o app calcula.

## Onde escrever

No campo `figuras` de `dados/assuntos/<id>.json`, seguindo o `PADRAO.md`.
