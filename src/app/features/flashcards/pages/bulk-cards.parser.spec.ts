import { describe, expect, it } from 'vitest';
import { parseBulkCards } from './bulk-cards.parser';

describe('parseBulkCards', () => {
  it('preserva as linhas e aceita duas colunas coladas de uma planilha', () => {
    expect(parseBulkCards(' Pergunta 1 \t Resposta 1 \r\n\nPergunta 2\tResposta 2').drafts).toEqual([
      { front: 'Pergunta 1', back: 'Resposta 1', line: 1 },
      { front: 'Pergunta 2', back: 'Resposta 2', line: 3 },
    ]);
  });

  it('bloqueia linhas incompletas, colunas extras e campos acima do limite', () => {
    const result = parseBulkCards(`sem tab\npergunta\t\npergunta\tresposta\textra\n${'x'.repeat(10001)}\tresposta`);
    expect(result.drafts).toEqual([]);
    expect(result.invalid).toEqual([1, 2, 3, 4]);
  });
});
