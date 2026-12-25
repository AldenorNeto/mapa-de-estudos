# Padrão das páginas

Cada assunto é um arquivo `dados/assuntos/<id>.json` (formato em `FORMATO.md`). Você escreve só os textos e os dados. O app desenha tudo, então **nunca escreva HTML, CSS, JavaScript, Mermaid ou canvas**.

## Passo a passo

1. `node dados/validar.js preparar <id>` mostra o texto atual, o que há dentro do assunto, as definições do ramo, os limites e o molde.
2. Edite `dados/assuntos/<id>.json`: troque os campos do molde e acrescente `"padrao": true`. Não mude `id`, `nome`, `pai`, `ordem`, `patente` nem `origem`.
3. `node dados/validar.js conferir <id>` e corrija até aparecer APROVADA.
4. Pare aí. A revisão é de outra pessoa. Não rode o `montar.js`, não edite outro arquivo e não faça commit.

APROVADA com dúvidas também conta como pronto para quem escreve: ele registra a dúvida, e quem revisa resolve e apaga. Enquanto houver dúvida, o `validar.js` sem argumento reprova e nada é publicado.

## Os dois tipos

O `preparar` diz qual é. Não escolha.

- **visao**: tem assuntos dentro. Precisa ser entendida sozinha, sem abrir mais nada. Explica o todo e como as partes se ligam. De 220 a 650 palavras, sem contar figuras e partes.
- **peca**: não tem nada dentro. Explica uma coisa só. De 60 a 240 palavras, contando frase, explicacao, exemplo, erros e desafio.

## Campos

| Campo | visao | peca | O que escrever |
|---|---|---|---|
| `frase` | sim | sim | O que é, numa frase, para quem nunca ouviu falar |
| `problema` | sim | não | Uma situação concreta em que falta isso e algo dá errado |
| `exemplo` | sim | sim | visao: `cena` e `passos`, uma história do começo ao fim. peca: um caso curto com nomes ou números |
| `explicacao` | sim | sim | Lista de parágrafos. Na visao, o que a história mostrou, em ordem de dependência |
| `figuras` | 1 a 3 | até 1 | Veja `DIAGRAMAS.md` |
| `partes` | sim | não | Uma frase por assunto de dentro: o papel dele no todo, não a definição |
| `erros` | sim | pode | Enganos comuns, cada um numa frase |
| `comecar` | sim | não | A primeira coisa a fazer na prática |
| `desafio` | sim | pode | Pergunta que obriga a decidir algo, e uma resposta possível |
| `duvidas` | pode | pode | Tudo o que você não tem certeza. Não é defeito, é o que o revisor lê primeiro |
| `lugar`, `motivo` | já existem | já existem | Por que fica dentro do assunto de cima; por que tem aquela patente. Se não combinarem com o seu texto, reescreva |

## Regras de conteúdo

1. **Comece pelo concreto.** Problema e história antes da teoria.
2. **Um exemplo só por página.** Texto, figura e desafio usam a mesma história. O desafio muda um detalhe dela, não troca de cenário.
3. **Não faça lista de ideias soltas.** Cada parágrafo da `explicacao` parte do anterior. Se dá para trocar a ordem sem perder nada, reescreva.
4. **Termo técnico novo é explicado na mesma frase.** Detalhe de um assunto de dentro fica na página dele.
5. **Nome técnico tem que bater com a definição.** Antes de dizer que um caso é tal anomalia, padrão ou ataque, leia a definição dele no `preparar` e compare com os irmãos parecidos. Se couber em dois, ponha em `duvidas`.
6. **Não invente fato.** Use o texto do `preparar`. O que vier de fora dele e não for certeza vai em `duvidas`. História inventada é permitida, porque é exemplo; estatística, citação, data e nome de produto inventados, não.
7. **Conta aparece por extenso** e tem que fechar. Número inventado para ilustrar diz isso na `nota` da figura.
8. **Português simples**, frase curta, sem travessão, sem markdown, sem emoji.
9. O repo é público: nada de nome de pessoa real, empresa onde alguém trabalha ou contato.

## O que o validador também reprova

- Frase com mais de 30 palavras.
- Palavra com mais de 24 letras, que não cabe no celular.
- Travessão de qualquer tamanho, emoji, markdown, HTML, link e e-mail.
- Expressões de enchimento, como "vale ressaltar", "em resumo", "crucial", "fundamental" e "robusto".

## Quando usar o placar

O `placar` é a figura de mexer. Use só quando comparar versões revela uma surpresa, como a nota geral subir e a versão continuar reprovada por um grupo crítico. Se não há surpresa, use outra figura.

## Quem revisa

O script garante formato, tamanho e contas do placar. Ele não sabe se o conteúdo é verdade nem se ensina. Foi assim que um erro real passou no primeiro teste: a página deu APROVADA, mas o desafio cabia em duas anomalias e a resposta citava uma só.

**Primeiro, outro agente barato**, que não escreveu a página. Ele roda `preparar <id>` e `ler <id>`, resolve o desafio sozinho, compara com `resposta <id>` e devolve só a lista de problemas, sem editar.

**Depois, o modelo forte** roda `node dados/validar.js ler <id>`, lê a lista e responde:

1. Algum fato está errado ou sem base? Resolva cada item de `duvidas` e esvazie a lista.
2. Dá para entender só com esta página?
3. A história, a figura e o desafio são a mesma história, e os números batem entre si?
4. Cada parte diz o papel no todo, sem repetir a definição?
5. O `motivo` e o `lugar` falam deste assunto? Já houve um que falava de outra coisa com o mesmo nome. Tampe o nome: só pelo motivo, dá para saber de que assunto ele fala? "É detalhe" ou "basta reconhecer" serve para qualquer um.

Se o conteúdo foi checado em fonte externa, registre: `node dados/validar.js conferido <id> "<quem conferiu>" <link da fonte>`. O registro deixa de valer se o texto mudar.

Para publicar: `node app/montar.js` e `node app/testar.js`. **Print só quando `app/modelo.html` mudar.**

## Criar assuntos novos em lote

Feito em 2026-12-25 com 205 assuntos vindos das issues. A ordem importa:

1. **Achar o que falta:** agentes Haiku comparam cada issue com a lista de assuntos do mapa. Muita coisa volta repetida com outro nome: junte antes de seguir.
2. **Decidir a hierarquia:** o modelo forte escreve uma linha por assunto: `id | nome | pai | patente | issue e linhas | orientação`. Olhe também os assuntos que já existem: um pai novo pode ser o lugar certo de um antigo.
3. **Criar os esqueletos:** `id`, `nome`, `pai`, `ordem`, `patente` e `origem` prontos. O Haiku só preenche os textos.
4. **Escrever em lotes de 10,** todos numa cópia do projeto, fora do repo. Cada lote leva o trecho da issue, o pai e os irmãos.
5. **Ler, corrigir e revisar:** leitura do modelo forte e depois outro Haiku que não escreveu. Os dois acham erros diferentes.
6. **Publicar por etapa.** Pai antigo no padrão novo que ganha filho precisa da frase dele em `partes`, e o registro de conferido tem que ser refeito.

A issue é ponto de partida, não fonte: muita anotação veio de outra IA e traz erro. O texto da página nunca cita "a anotação".

## Revisão de contradições

Fazer em duas leituras separadas, com agentes Haiku, e plantar alguns erros numa cópia para medir quanto eles acham:
1. **Assunto inteiro:** o agente compara frase, explicação, exemplo, lugar e motivo.
2. **Só frase e motivo:** lista curta, com um veredito para cada assunto. Junto com o resto, metade dos motivos trocados passa sem ser vista.

O que eles acusarem é pista, não prova: conferir cada ponto antes de corrigir. Motivo genérico, que serviria para qualquer assunto, esconde a troca; escreva um motivo que só sirva para aquele assunto.
