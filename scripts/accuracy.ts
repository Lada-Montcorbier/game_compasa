// Why this file exists: `pnpm accuracy` compares engine settings side by side on the owner's
// sheet, each measured leave-one-out, so a proposed change is judged on numbers in the repo
// instead of in a one-off notebook. It prints a table and changes nothing.
import { leaveOneOut } from '../packages/engine/src/index.ts';
import {
  builtInFactors,
  ruleFactors,
  type RuleSettingOverrides,
} from '../packages/model/src/index.ts';
import { sheetCatalog, sheetProfile } from '../packages/sheet-data/src/index.ts';

/** The settings worth comparing today; add a row to try an idea. */
const candidates: readonly (readonly [string, RuleSettingOverrides])[] = [
  ['As built', {}],
  ['Learning barely counts', { ratingsForEvenShare: 10000 }],
  ['Learning slower (even at 150)', { ratingsForEvenShare: 150 }],
  ['Learning faster (even at 16)', { ratingsForEvenShare: 16 }],
  ['Learning caution 10', { learningCaution: 10 }],
  ['Learning caution 30', { learningCaution: 30 }],
  ['No dealbreaker', { dealbreakerPenalty: 0 }],
  ['Plays-like bonus 10', { playsLikeBonus: 10 }],
  ['Plays-like bonus 30', { playsLikeBonus: 30 }],
];

const percent = (share: number) => `${(share * 100).toFixed(0)}%`;
const table = [
  ['Settings', 'Bands right', 'Exact', 'Within one', 'Error'],
  ...candidates.map(([name, settings]) => {
    const report = leaveOneOut(sheetCatalog, sheetProfile, builtInFactors, ruleFactors, settings);
    const hits = Math.round(report.exactBand * report.games);
    return [
      name,
      `${String(hits)}/${String(report.games)}`,
      percent(report.exactBand),
      percent(report.withinOneBand),
      report.averageError.toFixed(2),
    ];
  }),
];
const widths =
  table[0]?.map((_, column) => Math.max(...table.map((row) => (row[column] ?? '').length))) ?? [];
const lines = table.map((row) =>
  row
    .map((cell, column) =>
      column === 0 ? cell.padEnd(widths[column] ?? 0) : cell.padStart(widths[column] ?? 0),
    )
    .join('   '),
);
process.stdout.write(
  ['Leave-one-out on the owner’s sheet (error in rating points)', '', ...lines, ''].join('\n'),
);
