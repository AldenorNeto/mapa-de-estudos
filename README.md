# Mapa de estudos

Mapa navegável de tudo o que estudo: hierarquia entre os assuntos, texto de leitura em cada um e patente de importância (1 a 10).

- `dados/`: todo o conteúdo, um JSON por assunto, com validador próprio. Não depende do app. Comece por `dados/CONTINUAR.md`.
- `app/`: visual e navegação. Se monta a partir dos dados e não tem conteúdo dentro.
- Raiz: o site pronto, gerado por `node app/montar.js`.

Para testar na sua máquina, rode `python -m http.server` na pasta e abra `http://localhost:8000`. Abrir o `index.html` direto do disco não funciona, porque ele busca o `dados.json`.

Publicado em https://aldenorneto.github.io/mapa-de-estudos/ (repo e página públicos).
