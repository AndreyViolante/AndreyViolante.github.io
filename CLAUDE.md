# CLAUDE.md

## Objetivo
Site pessoal/portfólio publicado no GitHub Pages (versões pt e `en/`).

## Stack
HTML/CSS/JS estático. `build.py` (só biblioteca padrão do Python) gera as duas páginas.

## Como editar
- Texto e estrutura: `src/pagina.html`. Cada texto tem os dois idiomas juntos: `{{Português||English}}`.
- Diagramas: `src/*.svg`. Estilo: `assets/site.css`. Comportamento: `assets/site.js`.
- Depois de editar: `python build.py`. **Não edite `index.html` nem `en/index.html` à mão.**
- Conferir: `python build.py --check` (o GitHub Actions roda o mesmo, mais links externos e Lighthouse).

## Como rodar
`python -m http.server` na raiz (os caminhos começam com `/`). Deploy = push na `main`.

## Cuidados
- O que não deve ir ao ar entra no `exclude` de `_config.yml`.
- Só entram números e tecnologias com prova em algum repositório.

## Variáveis necessárias
Nenhuma.
