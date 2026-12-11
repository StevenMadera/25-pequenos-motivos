export function wrapLines(text: string, columns = 34): string[] {
  const output: string[] = [];
  for (const paragraph of text.split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    let line = "";
    for (const word of words) {
      if (!line) line = word;
      else if ((line + " " + word).length <= columns) line += " " + word;
      else { output.push(line); line = word; }
      while (line.length > columns) { output.push(line.slice(0, columns)); line = line.slice(columns); }
    }
    output.push(line);
  }
  return output;
}
