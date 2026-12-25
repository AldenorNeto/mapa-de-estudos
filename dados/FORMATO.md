# Formato dos dados

Esta pasta tem todo o conteúdo do mapa e não depende do app. O app só lê o resultado e se monta a partir dele. Dá para trocar o app inteiro sem mexer aqui, e validar tudo aqui sem abrir o app.

- `assuntos/<id>.json`: um assunto por arquivo, com tudo dele.
- `ligacoes.json`: relações entre assuntos que não estão um dentro do outro: `{de, para, motivo}`.
- `mapa.json`: número do formato, nome do mapa, endereço das anotações e o significado das patentes.
- `validar.js`: confere tudo. Só lê esta pasta.

## Um assunto

| Campo | Obrigatório | O que é |
|---|---|---|
| `id` | sim | Igual ao nome do arquivo. Não muda nunca: o progresso de leitura é guardado por ele |
| `nome` | sim | Título |
| `pai` | sim | `id` do assunto de cima. Só a raiz tem `null`. O filho é um tipo, uma parte ou um mecanismo do pai |
| `ordem` | sim | Posição entre os irmãos: 1, 2, 3 |
| `lugar` | menos na raiz | Por que fica dentro do pai |
| `patente`, `motivo` | menos na raiz | Importância de 1 a 10, e por quê |
| `frase`, `explicacao`, `exemplo` | sim | O texto. `explicacao` é uma lista de parágrafos |
| `problema`, `figuras`, `partes`, `erros`, `comecar`, `desafio` | conforme o tipo | Veja `PADRAO.md` e `DIAGRAMAS.md` |
| `padrao` | não | `true` quando a página segue o `PADRAO.md` inteiro, e então o validador cobra tudo |
| `origem` | sim | `tipo`: `anotacao`, `separado` (dividia o texto com outro) ou `criado` (pela IA). `issues`: números das anotações. `exemploDaIA` e `completado`: a IA criou o exemplo, ou completou o texto |
| `valeConferir` | não | Algo discutível na anotação. Aparece na página |
| `duvidas` | não | Pendências de quem escreveu. Enquanto houver uma, nada é publicado |
| `conferido` | não | Quem checou o conteúdo, quando e em que fontes. Só o comando `conferido` escreve aqui |

## Comandos

```
node dados/validar.js                 confere tudo
node dados/validar.js ler <id>        o assunto inteiro em texto
node dados/validar.js arvore [id]     a hierarquia
node dados/validar.js situacao        quanto já foi conferido
```

O validador garante forma, hierarquia, ligações e contas. Verdade técnica é outra coisa: precisa de alguém comparando com uma fonte, e é isso que `conferido` registra.

## Mudar o formato

Campo novo entra no `validar.js` e nesta tabela. Se o app antigo não conseguir ler o resultado, aumente `FORMATO` no `validar.js` e `formato` no `mapa.json`. O app recusa um formato que não conhece e avisa na tela.
