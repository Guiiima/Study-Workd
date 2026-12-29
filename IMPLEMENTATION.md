# Front-end integrado

## Execução local

O front usa Angular 21. Execute `npm install` e `npm start` em `http://localhost:4200`.
No modo de desenvolvimento, a API é acessada em `http://localhost:8080/api/v1`.
Ela deve estar ativa com o perfil `dev`, PostgreSQL e chaves JWT, conforme o README da branch `origin/feat/backend-mvp` do back-end.
Em produção, o front chama `/api/v1` na mesma origem por padrão. Se o front e a API forem publicados em origens diferentes, como nos dois vhosts Nginx fornecidos pelo back-end, configure a tag `studyflow-api-base` em `src/index.html` (ou no HTML publicado) com a URL completa da API, por exemplo `https://api.seudominio.com/api/v1`. Configure também `CORS_ORIGINS` no back-end para a origem exata do front e use HTTPS para o cookie de refresh.

## Contratos usados

- `POST /auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`; `GET/PATCH /auth/me`.
- CRUD em `/groups`; decks por `/groups/{id}/decks` e `/decks/{id}`.
- Cards por `/decks/{id}/cards` e `/cards/{id}`; histórico por `/cards/{id}/reviews`.
- `GET /dashboard`, `/statistics/overview`, `/statistics/subjects`, `/statistics/activity`, `/search`, `/tags` e `DELETE /tags/{id}`.
- `GET /study/queue/preview`, `POST /study/sessions`, `POST /study/sessions/{id}/reviews`, `POST /study/sessions/{id}/finish`, `GET /study/sessions/{id}`.

O access token fica apenas em memória. O refresh token é um cookie HttpOnly do servidor. Ao recarregar a página, o guard recupera a sessão com `/auth/refresh`; refresh e logout enviam `X-Requested-With: XMLHttpRequest` conforme o filtro CSRF do back-end.

## Limitações do contrato e do ambiente

- A API não oferece listagem global de decks nem cards. O front lista decks por grupo e permite selecionar um deck para listar cards. A busca global utiliza `/search`.
- `GET /study/sessions/{id}` retorna o resumo, mas não os cards da fila iniciada. Durante uma sessão, os cards e a posição ficam em `sessionStorage` para resistir ao recarregamento da mesma aba. Ao fechar essa aba antes de finalizar, a fila não pode ser recuperada pelo contrato atual; a sessão pode ser finalizada.
- Não existe endpoint para mover um card de deck, alterar senha ou listar todas as sessões e revisões de todos os cards. O histórico de revisão é exibido por card.
- O formulário de criação trabalha com o tipo `FLASHCARD`. Tipos adicionais do enum (`MULTIPLE_CHOICE`, `TRUE_FALSE`, `FILL_BLANK`, `IMAGE`, `AUDIO`) e importação em lote ainda não possuem editor específico. A edição de um card existente preserva seu tipo e metadados.
- O back-end com PostgreSQL foi iniciado localmente e os endpoints de prontidão e OpenAPI responderam. O fluxo completo de cadastro, criação e revisão ainda precisa de validação ponta a ponta.
- O botão "Acessar sem conta (local)" é temporário e aparece apenas em modo de desenvolvimento. Ele libera a navegação nesta aba, mas não substitui autenticação nem permite persistir dados sem a API. Remova `core/auth/local-access.ts` e seus usos antes da publicação.
