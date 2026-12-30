export interface DraftCard { front: string; back: string; line: number; }

export function parseBulkCards(text: string): { drafts: DraftCard[]; invalid: number[] } {
  const drafts: DraftCard[] = []; const invalid: number[] = [];
  text.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    const parts = line.split('\t');
    if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim() || parts.some(part => part.trim().length > 10000)) invalid.push(index + 1);
    else drafts.push({ front: parts[0].trim(), back: parts[1].trim(), line: index + 1 });
  });
  return { drafts, invalid };
}
