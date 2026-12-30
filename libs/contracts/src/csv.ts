// UTF-8 with optional BOM, CRLF or LF. Never evaluate formulas or interpret markup.
export function readCsv(source: string) {
  if (!source || source.length > 800000 || /[\0\ufffd]/.test(source))
    throw new Error('Invalid or oversized UTF-8 CSV.');
  const text = source.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n');
  const rows: string[][] = [];
  let row: string[] = [],
    cell = '',
    quoted = false,
    ended = false;
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i] ?? '\n';
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (text[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        quoted = false;
        ended = true;
      }
    } else if (ch === ',' || ch === '\n') {
      row.push(cell.trim());
      cell = '';
      ended = false;
      if (row.length > 64) throw new Error('Too many columns.');
      if (ch === '\n') {
        if (row.length > 1 || row[0]) rows.push(row);
        row = [];
      }
    } else if (ended || (ch === '"' && cell))
      throw new Error('Invalid quotes in row ' + (rows.length + 1));
    else if (ch === '"') quoted = true;
    else cell += ch;
  }
  if (quoted || rows.length < 2 || rows.length > 5001)
    throw new Error('Check CSV quotes and row count (1–5000).');
  const header = rows.shift()!;
  if (header.includes('') || new Set(header).size !== header.length)
    throw new Error('Empty or duplicate column name.');
  return rows.map((cells, index) => {
    if (cells.length !== header.length)
      throw new Error('Invalid column count in row ' + (index + 2));
    return Object.fromEntries(
      header.map((key, i) => [key, cells[i]!]),
    ) as Record<string, string>;
  });
}
