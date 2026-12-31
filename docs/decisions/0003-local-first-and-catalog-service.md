<!-- Why this file exists: rule 8 — where data lives and the one server the app needs are big decisions. -->

# 0003 · Local-first data and a small catalog service

Decided 2026-12-31.

**Context.** Each player's ratings, weights and overrides are personal. Game data comes from IGDB, whose key must stay secret and can't ship inside an installer.

**Options.**

| Option                                              | For                                                                                                                     | Against                                                                          |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Local-first app + one read-only catalog service** | Personal data never leaves the device; the service holds only public game data and the IGDB key; near-free at low scale | Data moves between devices by file until accounts exist                          |
| Local-only, each player brings their own API keys   | No server at all                                                                                                        | Every player needs a Twitch developer account for IGDB; unusable for friends     |
| Full cloud with accounts                            | Sync from day one                                                                                                       | Sign-in, sessions and every security rule from 25 to 30 for a handful of players |

**Decision.** Local-first. The catalog service syncs IGDB and SteamSpy daily on its own scheduler and serves a compact catalog file; it never receives personal data.

**Consequences.** The service follows rules 26, 27, 29, 31, 32 and 34; rules 25 and 28–30 wait for accounts. The hosting provider is chosen when the service is built, after checking its current free-tier limits. The data model gets its own page with the data-model PR.
