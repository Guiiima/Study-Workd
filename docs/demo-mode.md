# Modo de demonstração do frontend

No ambiente de desenvolvimento, a tela de login oferece **Explorar dados de demonstração**. O modo API continua sendo o padrão. A seleção fica salva no navegador, assim como os dados de demonstração, em chaves separadas de `localStorage` (`studyflash-demo-enabled` e `studyflash-demo-data-v1`). Nenhuma chamada de conteúdo do modo demo chega à API.

O aviso no topo de todas as páginas identifica a origem dos dados. **Restaurar exemplo** repõe o conteúdo inicial após confirmação. **Voltar à conta real** desativa a demonstração e retorna ao login. Em builds de produção (`isDevMode() === false`), a entrada e a interceptação da demonstração ficam desativadas.

Os exemplos incluem duas disciplinas, três decks, nove flashcards, tags e cards vencidos/novos. Criação, edição, exclusão, busca, perfil, criação em lote, estudo, avaliações, histórico de cards, dashboard e estatísticas operam sobre o mesmo armazenamento local. Recarregar a página mantém as alterações.

**Limite:** o agendamento de revisões no modo demo usa intervalos ilustrativos de 1, 2, 5 ou 10 dias. Ele não reproduz o algoritmo FSRS do backend. Os resultados de demonstração não representam dados reais do usuário nem são sincronizados com a API. Para validar a integração e o FSRS, usar a conta real e o backend ativo.

Para remover o modo após a validação, retirar `core/demo`, o `demoInterceptor` de `app.config.ts`, a ação `enterDemo` de `AuthService`, o botão na autenticação e o aviso/controles em `AppShellComponent`. Os services de funcionalidades continuam apontando para a API sem alterações.
