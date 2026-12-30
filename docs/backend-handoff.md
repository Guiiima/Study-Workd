# Pendências de API para a experiência de estudo

O frontend usa os endpoints existentes para cadastro de disciplinas, decks, flashcards, tags, prévia da fila, criação de sessão, avaliação FSRS, finalização e estatísticas. As melhorias abaixo estão preparadas no frontend, mas precisam de implementação e validação no backend. **Não estão disponíveis hoje.**

## 1. Retomar uma sessão após fechar a aba

Chamadas já criadas em `StudyService`:

- `GET /api/v1/study/sessions/active`: sessão ativa do usuário autenticado; responder `204 No Content` quando não houver. Usado para oferecer "Retomar sessão" na tela Estudar.
- `GET /api/v1/study/sessions/{sessionId}/resume`: recuperar uma sessão ativa do usuário. `404` se não existir ou não pertencer a ele; `409` se já finalizada. Usado quando o armazenamento da aba não possui mais os cards.

Resposta JSON para ambos:

```json
{
  "start": {
    "sessionId": "uuid",
    "mode": "STUDY_NOW",
    "sizePreset": "SHORT",
    "targetCount": 10,
    "startedAt": "2026-12-30T12:00:00Z",
    "filterSnapshot": {},
    "cards": []
  },
  "nextIndex": 0
}
```

`start` deve seguir o contrato atual de `POST /study/sessions`, com a lista completa de `QueuedCard` na ordem original. `nextIndex` é o índice do próximo card ainda não avaliado, calculado pelas revisões persistidas; deve estar entre zero e `cards.length`. O acesso deve ser restrito ao dono da sessão. Se a política permitir mais de uma sessão aberta, `active` deve selecionar a mais recente e documentar isso. O frontend só oferece retomada entre dispositivos quando a API responder; na mesma aba a sessão atual continua operando com `sessionStorage`.

**Atenção à idempotência:** o frontend usa `idempotencyKey` nas avaliações. Ao retomar uma sessão após uma falha de rede, o servidor precisa devolver `nextIndex` coerente com as avaliações efetivamente gravadas para evitar avaliação duplicada.

## 2. Criação em lote com reenvio seguro

A interface de criação em lote já funciona por até 100 chamadas sequenciais ao endpoint atual de criação de card. Uma falha interrompe o envio e conserva as linhas restantes. Se a resposta da última requisição se perder depois de o servidor gravá-la, reenviar essa linha pode duplicar o card.

Para resolver, criar `POST /api/v1/decks/{deckId}/cards/bulk` (ou aceitar chave de idempotência na criação individual). Proposta de payload: `{ "cards": [CardInput, ...], "idempotencyKey": "uuid" }`. A resposta deve informar os cards criados e permitir repetir a mesma chave sem duplicação. Validar o limite do lote e a propriedade do deck no servidor. Quando esse contrato estiver definido, substituir no frontend o envio sequencial de `BulkCardsPageComponent`.

## Verificação sugerida

1. Iniciar sessão, avaliar um card, fechar a aba e retornar em outro navegador: `active` e `resume` devem manter a ordem e apontar ao próximo card.
2. Repetir a mesma avaliação após perda da resposta: apenas uma revisão deve ser persistida.
3. Reenviar lote com a mesma chave após timeout: nenhum card duplicado.
