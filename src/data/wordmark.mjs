// The BUGRAISER block letters from BugRaiser's terminal home screen
// (src/shell.rs), so the site and the terminal draw the same wordmark.

/** Five-row block letters spelling BUGRAISER, with two-column strokes. */
export const LETTERS = [
  ["█████ ", "██  ██", "█████ ", "██  ██", "█████ "],
  ["██  ██", "██  ██", "██  ██", "██  ██", " ████ "],
  [" █████", "██    ", "██ ███", "██  ██", " █████"],
  ["█████ ", "██  ██", "█████ ", "██ ██ ", "██  ██"],
  [" ████ ", "██  ██", "██████", "██  ██", "██  ██"],
  ["████", " ██ ", " ██ ", " ██ ", "████"],
  [" █████", "██    ", " ████ ", "    ██", "█████ "],
  ["██████", "██    ", "█████ ", "██    ", "██████"],
  ["█████ ", "██  ██", "█████ ", "██ ██ ", "██  ██"],
];

/**
 * The wordmark as rows of cells: "o" lit, "s" shadow, " " empty. The shadow is
 * drawn one cell down and right of each lit cell, as the terminal does.
 */
export function wordmarkCells() {
  const lit = Array.from({ length: 5 }, (_, row) =>
    [...LETTERS.map((letter) => letter[row]).join(" ")].map((cell) => cell === "█"),
  );
  const width = lit[0].length + 1;
  const isLit = (row, column) => lit[row]?.[column] ?? false;
  return Array.from({ length: 6 }, (_, row) =>
    Array.from({ length: width }, (_, column) => {
      if (isLit(row, column)) return "o";
      if (row > 0 && column > 0 && isLit(row - 1, column - 1)) return "s";
      return " ";
    }).join(""),
  );
}

/** Horizontal runs of one value in a row, for drawing few rectangles. */
export function runs(row) {
  const out = [];
  for (let start = 0; start < row.length; ) {
    let end = start;
    while (end < row.length && row[end] === row[start]) end++;
    out.push({ value: row[start], start, length: end - start });
    start = end;
  }
  return out;
}
