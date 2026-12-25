# Como continuar o mapa

Comece aqui se você pegou o projeto agora. Este guia diz para que o mapa serve, o que fazer primeiro e como fazer. O texto das páginas segue o `PADRAO.md`, as figuras o `DIAGRAMAS.md` e os campos o `FORMATO.md`.

## Para que serve

É o mapa de estudos de quem programa e quer continuar necessário quando a IA escrever a maior parte do código. A pergunta por trás de cada escolha é: **o que essa pessoa precisa saber para decidir, conferir e responder pelo que a IA faz?**

Uma página boa ensina alguém a tomar uma decisão. Lista de definições não serve.

## Por onde começar

```
git pull
node dados/validar.js            tem que dar APROVADO antes de você mexer
node dados/validar.js falta      o que está incompleto, da maior patente para a menor
node dados/validar.js arvore     o que já existe
```

Se o dono não pediu algo específico, siga a ordem do `falta`: primeiro páginas fora do padrão com patente alta, depois assuntos com coisas dentro e sem figura, depois as dúvidas anotadas. Faça um lote pequeno (até 10), publique e mostre.

## Criar um assunto novo

1. Confirme que ele não existe com outro nome: procure em `dados/assuntos` pelo nome, em português e em inglês, e pelo sentido.
2. Escolha o `pai`. O filho é um tipo, uma parte ou um mecanismo dele. Se só se relaciona, não é filho: é ligação em `ligacoes.json`.
3. Crie `dados/assuntos/<id>.json`. O `id` é curto, sem acento, e nunca muda. A `ordem` é a posição entre os irmãos, na ordem em que se estuda. Se o novo vem antes de algum, renumere os irmãos (mudar `ordem` não desfaz o registro de conferido).

```json
{"id":"x-exemplo","nome":"Nome do assunto","pai":"<id do pai>","ordem":4,"lugar":"Por que fica dentro do pai.","patente":6,"motivo":"Por que tem essa importância, numa frase que só sirva para ele.","frase":"a escrever","explicacao":["a escrever"],"exemplo":"a escrever","padrao":true,"origem":{"tipo":"criado","issues":[]}}
```

Assunto novo já nasce com `"padrao": true`, para o validador cobrar tudo. Ligação é uma linha a mais em `ligacoes.json`, `{"de","para","motivo"}`: acrescente a linha, sem reformatar o arquivo.

4. Escreva: `node dados/validar.js preparar x-exemplo` mostra o molde e os limites.
5. Atualize o pai. Se ele tem `"padrao": true`, precisa de uma frase em `partes` para o filho novo. Se ele não tinha filhos, deixa de ser `peca` e vira `visao`, que exige mais campos: o validador reprova até você completar.

## Melhorar um assunto

- **Fora do padrão** (sem `"padrao": true`): `preparar <id>`, preencha o molde, `conferir <id>`.
- **Já no padrão:** `ler <id>` e pergunte: dá para decidir algo depois de ler? O exemplo, a figura e o desafio são a mesma história? Há fato sem base? As perguntas completas estão no fim do `PADRAO.md`.
- **Conferir fato:** compare com fonte primária (documentação oficial, norma, artigo original) e registre com `conferido <id> "<quem>" <link>`. Qualquer mudança na página desfaz o registro.
- Mais palavra não é melhor. Se a página já ensina, não mexa.

## Figuras: gráficos, grafos e diagramas

Você informa **dados**, no campo `figuras`, e o app desenha. Uma figura só vale se responde uma pergunta que o texto responde mal. Escolha pela pergunta:

| Você quer mostrar | Use |
|---|---|
| Passos em ordem, fluxograma, linha do tempo curta, ciclo | `fluxo` (ciclo: campo `volta`) |
| Arquitetura, rede, quem chama quem, sequência de mensagens entre partes | `grafo` |
| Pilha, hierarquia de níveis, pirâmide | `camadas` |
| Gráfico de barras, comparação de números | `barras` |
| Duas ou três opções lado a lado | `comparar` |
| Tabela de decisão 2x2 ou 3x2 | `matriz` |
| Versões medidas por grupo | `placar` |

O `DIAGRAMAS.md` tem um exemplo pronto de cada uma. Copie, troque pelos dados da história da página e rode `conferir <id>`. `peca` aceita 1 figura, `visao` de 1 a 3.

**Mermaid não funciona aqui.** O app não carrega Mermaid. Um `flowchart` vira `fluxo` ou `grafo`, e um `sequenceDiagram` vira `grafo` com as ligações na ordem das mensagens.

### Quando nenhum tipo serve: criar um tipo novo

Exemplos que hoje não existem: gráfico de linha, pizza, árvore, linha do tempo longa. Antes, confirme que a tabela acima não resolve e que pelo menos três páginas usariam. Depois mexa em quatro lugares:

1. `dados/validar.js`: entrada em `FIGURAS` com `campos`, `opcionais` e `conferir(f,e)`. Limite quantidade e tamanho de tudo, para caber em 360 px. Cite o limite em `LIMITES`.
2. `app/modelo.html`: função em `TIPOS_FIGURA` que devolve os elementos, e o CSS com as variáveis de cor (vale para claro e escuro; cor nunca é o único sinal). Gráfico é SVG feito à mão, sem biblioteca.
3. `dados/DIAGRAMAS.md`: linha na tabela e um exemplo completo.
4. `app/testar.js`: um caso no tamanho máximo em `MAX`.

Aqui mudou o app: rode os testes e olhe a tela em 360 px, clara e escura.

## Patente

O significado de cada nota está em `mapa.json`. Para decidir, responda em ordem:

1. Errar isso causa dano caro ou difícil de desfazer?
2. É preciso para julgar se a resposta da IA está certa?
3. É difícil de delegar, porque depende do contexto ou de quem responde pelo resultado?

Três "sim" é 9 ou 10. Nenhum é 5 ou menos. O `motivo` diz qual dessas razões vale, com palavras do assunto. Não mude patente de assunto existente sem o dono pedir: é a opinião dele sobre o que estudar. Lista de importância feita por modelo é palpite, não dado de mercado.

## Publicar

Siga o `CLAUDE.md`. Se mudou só documentação ou o validador, não precisa subir a versão.
