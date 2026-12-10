export interface LetterToken { char: string; base: string; requiresKey: boolean; paragraph: number; }
const isLetter = (c: string) => /[a-zñáéíóúü]/i.test(c);
export function baseKey(char: string) {
  if (char.toLowerCase() === "ñ") return "ñ";
  return char.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
export function tokenize(paragraphs: string[]): LetterToken[] {
  const tokens: LetterToken[] = [];
  paragraphs.forEach((paragraph, p) => {
    for (const char of paragraph) tokens.push({ char, base: isLetter(char) ? baseKey(char) : "", requiresKey: isLetter(char), paragraph: p });
    if (p < paragraphs.length - 1) { tokens.push({ char: "\n", base: "", requiresKey: false, paragraph: p }); tokens.push({ char: "\n", base: "", requiresKey: false, paragraph: p }); }
  });
  return tokens;
}
export function nextKey(tokens: LetterToken[], cursor: number): string | null {
  for (let i = cursor; i < tokens.length; i++) if (tokens[i].requiresKey) return tokens[i].base;
  return null;
}
export function advanceAutomatic(tokens: LetterToken[], cursor: number) {
  let end = cursor;
  while (end < tokens.length && !tokens[end].requiresKey) end++;
  return { text: tokens.slice(cursor, end).map(t => t.char).join(""), cursor: end };
}
export function wordEnd(tokens: LetterToken[], cursor: number) {
  let end = cursor;
  while (end < tokens.length && tokens[end].requiresKey) end++;
  while (end < tokens.length && !tokens[end].requiresKey && !/[\s\n]/.test(tokens[end].char)) end++;
  return end;
}
