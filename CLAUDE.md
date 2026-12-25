# Mapa de estudos

Pegando o projeto agora? Comece por `dados/CONTINUAR.md`: para que serve, o que fazer e como.

Repo e página públicos: nada de contato, chave ou assunto de trabalho.

**Dados e app são separados.** `dados/` tem todo o conteúdo e se valida sozinho. `app/` tem só visual e navegação e se monta a partir dos dados. Texto de assunto nunca vai para `app/`, e o `dados/validar.js` nunca lê `app/`. Os arquivos da raiz (`index.html`, `dados.json`, `posicoes.json`, `sw.js`, `versao.txt`) são gerados: não edite.

## Escrever ou melhorar um assunto
Siga `dados/PADRAO.md`. O formato está em `dados/FORMATO.md`.

- **Escrever é tarefa de modelo barato (Haiku).** Um agente por assunto, cada um no seu arquivo, então vários rodam ao mesmo tempo. Pedido que basta: "Na pasta do repo, leia dados/PADRAO.md e dados/DIAGRAMAS.md e escreva o assunto `<id>`. Só edite `dados/assuntos/<id>.json`. Termine quando `node dados/validar.js conferir <id>` der APROVADA."
- **Conferir o conteúdo começa barato também.** Pedido que basta: "Leia dados/PADRAO.md. Rode `preparar <id>` e `ler <id>` do `dados/validar.js`. Resolva o desafio, só então rode `resposta <id>`, e compare cada nome técnico, o motivo e o lugar com o texto. Devolva a lista de erros, com o trecho e o motivo. Não edite nada."
- **Decidir é tarefa de modelo forte:** a hierarquia (`pai`), a patente e a revisão descrita no fim do `PADRAO.md`.
- Erro que se repete vira regra no `validar.js`, não só mais uma frase no guia.
- Tipo novo de figura: regra em `dados/validar.js`, exemplo em `dados/DIAGRAMAS.md`, desenho em `app/modelo.html` e caso no tamanho máximo em `app/testar.js`. Aí sim vale olhar um print.

## Assunto novo
Um arquivo em `dados/assuntos/`, com `pai` e `ordem`. O filho é um tipo, uma parte ou um mecanismo do pai; se só se relaciona, é ligação, em `dados/ligacoes.json`.

## Publicar
1. `git status` e `git pull` antes: mais de uma sessão mexe aqui. Adicione só os seus arquivos, pelo nome, nunca `git add dados` ou `git add .`.
2. Suba `app/versao.txt`, rode `node app/montar.js` (com erro nos dados, ele não grava nada) e `node app/testar.js`.
3. Commit em português e push na `main`. O dono pediu publicação direta, sem branch.
