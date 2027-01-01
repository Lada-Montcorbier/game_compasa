// Why this file exists: learning needs to solve one small system of linear equations (36 × 36 for
// the built-in factors). About forty tested lines do that; a maths library would be larger than
// the code it replaces (rule 35).

/** Below this, a pivot counts as zero and the system has no single solution. */
const singularTolerance = 1e-12;

/**
 * Solves `a · x = b` by Gaussian elimination with partial pivoting. Neither input is changed.
 * Throws when the system has no single solution, which ridge learning rules out by adding its
 * caution to the diagonal.
 */
export function solveLinearSystem(
  a: readonly (readonly number[])[],
  b: readonly number[],
): number[] {
  const size = b.length;
  if (a.length !== size || a.some((row) => row.length !== size)) {
    throw new Error('The matrix must be square and match the right-hand side');
  }
  const rows = a.map((row, index) => [...row, b.at(index) ?? 0]);

  for (let column = 0; column < size; column += 1) {
    let pivotRow = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(cell(rows, row, column)) > Math.abs(cell(rows, pivotRow, column))) {
        pivotRow = row;
      }
    }
    const pivot = cell(rows, pivotRow, column);
    if (Math.abs(pivot) < singularTolerance) {
      throw new Error('The system has no single solution');
    }
    [rows[column], rows[pivotRow]] = [rowAt(rows, pivotRow), rowAt(rows, column)];

    for (let row = column + 1; row < size; row += 1) {
      const factor = cell(rows, row, column) / pivot;
      const target = rowAt(rows, row);
      const source = rowAt(rows, column);
      for (let k = column; k <= size; k += 1) {
        target[k] = cell(rows, row, k) - factor * (source[k] ?? 0);
      }
    }
  }

  const x = new Array<number>(size).fill(0);
  for (let row = size - 1; row >= 0; row -= 1) {
    let sum = cell(rows, row, size);
    for (let k = row + 1; k < size; k += 1) sum -= cell(rows, row, k) * (x[k] ?? 0);
    x[row] = sum / cell(rows, row, row);
  }
  return x;
}

function rowAt(rows: number[][], index: number): number[] {
  const row = rows[index];
  if (row === undefined) throw new Error(`Row ${String(index)} is out of range`);
  return row;
}

function cell(rows: number[][], row: number, column: number): number {
  return rowAt(rows, row)[column] ?? 0;
}
