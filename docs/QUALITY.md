<!-- Why this file exists: rule 8 — every known gap is written down with its plan, so nothing is quietly skipped. -->

# Quality

Status: **open** (not started), **in progress**, **closed** (done, with the PR that closed it).

| Gap                                                                     | Rule   | Plan                                                                                                                                          | Status           |
| ----------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| CI has no build, permissions test or smoke test yet                     | 44     | Build arrives with the first app package (phase 2); smoke test with the first screen; permissions test with the catalog service's first route | open             |
| No coverage floors yet                                                  | 43     | Floors for model and engine in `vitest.config.ts`, checked in CI                                                                              | closed (this PR) |
| Fonts are not self-hosted yet                                           | 27     | Ship Bricolage Grotesque and Hanken Grotesk files with the app (SIL Open Font Licence) so the content security policy needs no outside origin | open             |
| No content security policy or security headers yet                      | 27     | Set in the Tauri config and the web app's host config with the first screen                                                                   | open             |
| No string dictionaries yet                                              | 20     | Add the typed dictionary module with the first screen; English first                                                                          | open             |
| No base styles or component families yet                                | 17, 18 | Add with the first screen; tokens exist now                                                                                                   | open             |
| JSON files can't carry a "why this file exists" comment                 | 10     | Each package.json says it in its `description`; other JSON files are config whose purpose the file name states                                | open             |
| Phone mockup of Discover in Verdant not drawn yet                       | 2      | Draw before the Discover screen is built (phase 2)                                                                                            | open             |
| No data model decision page yet                                         | 8      | Written with the data-model PR                                                                                                                | closed (#2)      |
| AI tag pricing unknown                                                  | —      | Price per 1,000 games and a monthly cap, approved before phase 5 work starts                                                                  | open             |
| Uptime checks, error tracking, backups, runbook                         | 40     | Before real users: with the catalog service going live                                                                                        | open             |
| Release builds and code signing not set up                              | 37     | CI release workflow on tags with the desktop shell (phase 2); signing options priced before the first public release                          | open             |
| Profile storage on device not built yet                                 | 33     | Storage interface (Tauri file, IndexedDB on phones) with the first screen; the model only defines the document                                | open             |
| Band thresholds on the 1–10 scale are placeholders                      | —      | Confirmed: 8 / 6 / 4 is how the sheet read the owner's own ratings; the points thresholds go away with the fitted rating line (decision 0009) | closed (this PR) |
| Imported ratings share one date (the import, 2026-12-31)                | 39     | The sheet kept no rating dates; new ratings carry their real time. Matters only if time decay is approved                                     | open             |
| Imported levels store only 1–3; a blank in the sheet became "no record" | —      | The engine reads a missing level as 0 for now; "unknown vs absent" is a proposed roadmap item before automatic levels                         | open             |
| The one-off conversion script is not in the repo                        | 41     | It read the owner's private sheet export, which isn't in the repo either; the tests lock the result instead                                   | open             |
| Engine keeps full precision where the sheet rounded                     | —      | Parity tests allow 0.05 on learned and 0.1 on blended weights, the sheet's own rounding; no change planned                                    | open             |
