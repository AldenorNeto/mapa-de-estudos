# Mapa de estudos

Mapa navegável de tudo o que estudo: hierarquia entre os assuntos, texto de leitura em cada um e patente de importância (1 a 10).

- `index.html`: a página pronta, em um arquivo só.
- `fontes/`: o que gera a página. Depois de editar, suba a versão em `fontes/versao.txt` e rode `node fontes/montar.js`.
  - `arvore.txt`: hierarquia.
  - `patentes.txt`: patente de cada assunto.
  - `motivos.txt`: por que cada assunto tem aquela patente (`id|motivo`).
  - `paginas/`: uma página em JSON por assunto. Como escrever: `PADRAO.md` e `DIAGRAMAS.md`.
  - `pagina.js`: prepara e confere uma página. `testar.js`: abre todas e procura defeito, sem print.
  - `modelo.html`: visual e navegação.

Publicado em https://aldenorneto.github.io/mapa-de-estudos/ (repo e página públicos).
