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

## 2. Criação em lote: integração no frontend e reenvio seguro

A API **já oferece** `POST /api/v1/decks/{deckId}/cards/batch`, com `{ "cards": [CreateCardRequest, ...] }`, limite de 100 cards e resposta `{ "createdCount": number, "items": [CardSummaryResponse, ...] }`. A interface de criação em lote ainda envia até 100 chamadas sequenciais ao endpoint individual. O próximo ajuste é **no frontend**: utilizar o endpoint existente.

O backend ainda não oferece uma chave de idempotência para esse lote. Se a resposta se perder depois da gravação, reenviar pode duplicar os cards. Para reenvio seguro, avaliar suporte a `idempotencyKey` no endpoint `/batch`. O backend já valida o limite do lote e a propriedade do deck.

## Verificação sugerida

1. Iniciar sessão, avaliar um card, fechar a aba e retornar em outro navegador: `active` e `resume` devem manter a ordem e apontar ao próximo card.
2. Repetir a mesma avaliação após perda da resposta: apenas uma revisão deve ser persistida.
3. Reenviar lote com a mesma chave após timeout: nenhum card duplicado.
