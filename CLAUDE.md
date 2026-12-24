# Mapa de estudos

Repo e página públicos: nada de contato, chave ou assunto de trabalho.

## Escrever ou melhorar uma página
Siga o `PADRAO.md`. A página é um JSON; quem desenha é o app.

- **Escrever é tarefa de modelo barato (Haiku).** Um agente por assunto, cada um no seu arquivo, então vários rodam ao mesmo tempo. Pedido que basta: "Na pasta do repo, leia PADRAO.md e DIAGRAMAS.md e escreva a página do assunto `<id>`. Só crie `fontes/paginas/<id>.json`. Termine quando `node fontes/pagina.js conferir <id>` der APROVADA."
- **Conferir o conteúdo começa barato também.** Pedido que basta: "Leia PADRAO.md. Rode `preparar <id>` e `ler <id>` do `fontes/pagina.js`. Resolva o desafio, só então rode `resposta <id>`, e compare cada nome técnico com a definição. Devolva a lista de erros, com o trecho e o motivo. Não edite nada."
- **Decidir é tarefa de modelo forte:** a hierarquia (`arvore.txt`), a patente (`patentes.txt`) e a revisão descrita no fim do `PADRAO.md`.
- Erro que se repete vira regra no `pagina.js`, não só mais uma frase no guia.
- Tipo novo de figura: desenho em `modelo.html`, regra em `pagina.js`, caso no tamanho máximo em `testar.js`, exemplo em `DIAGRAMAS.md`. Aí sim vale olhar um print.

## Assunto novo
Uma linha em `arvore.txt` (`id=Nome`, um espaço por nível), o id em `patentes.txt` e a página. O filho é um tipo, uma parte ou um mecanismo do pai; se só se relaciona, é ligação.

## Publicar
1. `git status` e `git pull` antes: mais de uma sessão mexe aqui. Adicione só os seus arquivos, pelo nome, nunca `git add fontes` ou `git add .`.
2. Suba `fontes/versao.txt`, rode `node fontes/montar.js` (com erro, ele não grava nada) e `node fontes/testar.js`.
3. Commit em português e push na `main`. O dono pediu publicação direta, sem branch.
