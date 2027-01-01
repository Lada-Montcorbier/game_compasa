// Why this file exists: learning is only as right as this solver, so it is checked against a
// system worked out by hand, and for what it refuses (rule 41).
import { describe, expect, it } from 'vitest';
import { solveLinearSystem } from './linear-solve.ts';

describe('solveLinearSystem', () => {
  it('solves a 3 × 3 system worked out by hand', () => {
    // 2x + y − z = 8, −3x − y + 2z = −11, −2x + y + 2z = −3  →  x = 2, y = 3, z = −1
    const x = solveLinearSystem(
      [
        [2, 1, -1],
        [-3, -1, 2],
        [-2, 1, 2],
      ],
      [8, -11, -3],
    );
    expect(x.map((v) => Number(v.toFixed(10)))).toEqual([2, 3, -1]);
  });

  it('needs row swaps when the first pivot is zero', () => {
    expect(
      solveLinearSystem(
        [
          [0, 1],
          [1, 0],
        ],
        [4, 7],
      ),
    ).toEqual([7, 4]);
  });

  it('refuses a system with no single solution', () => {
    const singular = [
      [1, 2],
      [2, 4],
    ];
    expect(() => solveLinearSystem(singular, [1, 2])).toThrow('no single solution');
  });

  it('refuses a matrix that does not match the right-hand side', () => {
    expect(() => solveLinearSystem([[1, 2]], [1])).toThrow('square');
  });

  it('leaves its inputs unchanged', () => {
    const a = [
      [4, 1],
      [2, 3],
    ];
    const b = [1, 2];
    solveLinearSystem(a, b);
    expect(a).toEqual([
      [4, 1],
      [2, 3],
    ]);
    expect(b).toEqual([1, 2]);
  });
});
