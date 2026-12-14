/**
 * Parses an RFC-4180 CSV string into an array of objects keyed by header names.
 * Blank lines are ignored; column count mismatches throw a descriptive Error.
 */
export function parseCsv(csvText) {
  if (typeof csvText !== 'string' || !csvText.trim()) {
    throw new Error('CSV input is empty.');
  }

  const rows = [];
  let currentRow = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      currentRow.push(currentField);
      currentField = '';
    } else if (char === '\r' && nextChar === '\n') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
      i += 1;
    } else if (char === '\n' || char === '\r') {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (inQuotes) {
    throw new Error('Malformed CSV: unterminated quoted field.');
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  const nonEmptyRows = rows.filter((row) => row.some((cell) => cell.trim() !== ''));
  if (nonEmptyRows.length < 2) {
    throw new Error('CSV must include a header row and at least one data row.');
  }

  const headers = nonEmptyRows[0].map((header) => header.trim());
  if (headers.some((h) => !h)) {
    throw new Error('CSV header row contains an empty column name.');
  }

  return nonEmptyRows.slice(1).map((cells, idx) => {
    if (cells.length !== headers.length) {
      throw new Error(
        `CSV row ${idx + 2} has ${cells.length} column(s), expected ${headers.length}.`
      );
    }
    const obj = {};
    for (let col = 0; col < headers.length; col += 1) {
      obj[headers[col]] = cells[col].trim();
    }
    return obj;
  });
}
