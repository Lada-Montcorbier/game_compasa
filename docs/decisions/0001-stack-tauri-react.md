<!-- Why this file exists: rule 8 — the stack is a big decision, recorded once with what lost and why. -->

# 0001 · Stack: Tauri 2 with React and TypeScript

Decided 2026-12-31.

**Context.** Game compass must run on Windows PCs and phones, cost almost nothing to ship, and be reviewable by the owner, who works daily in React, TypeScript and C#.

**Options.**

| Option                         | For                                                                                                                                                                                         | Against                                                                                                                                                                    |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tauri 2 + React/TypeScript** | Installers of a few MB using the WebView2 engine built into Windows; the same UI builds as a web app for phones; one TypeScript engine shared by the app, the catalog service and the tests | A thin Rust layer for desktop features; slower compiles; a second language in the repo                                                                                     |
| .NET with Avalonia             | The owner's C#; one language; good desktop performance; Avalonia also targets mobile and the browser                                                                                        | Larger installer that ships the .NET runtime; XAML styling instead of the CSS token system the rules require; the engine can't be shared with a JavaScript catalog service |
| Electron                       | Easiest web-to-desktop path                                                                                                                                                                 | Installers of 120–200 MB and high memory use                                                                                                                               |

**Decision.** Tauri 2 with React and TypeScript.

**Consequences.** The scoring engine is a plain TypeScript package with no UI code (rule 12). The rules about CSS tokens, string dictionaries and content security apply as written. The Rust side stays thin and uses official Tauri plugins.
