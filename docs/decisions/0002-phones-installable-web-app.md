<!-- Why this file exists: rule 8 — how the app reaches phones is a cost and scope trade-off worth recording. -->

# 0002 · Phones: an installable web app

Decided 2026-12-31.

**Context.** The owner wants the app on PC and phone. Native phone apps mean store fees, store reviews, and a paid Apple developer account for iPhone.

**Options.**

| Option                                           | For                                                                       | Against                                                                     |
| ------------------------------------------------ | ------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **Installable web app** from the same React code | Free static hosting; no stores; runs on any phone; offline once installed | Not in app stores; data lives in that phone's browser                       |
| Native phone apps through Tauri mobile           | Feel fully native; in stores                                              | Google Play fee, yearly Apple fee, separate mobile builds and store reviews |

**Decision.** The PC gets the Tauri installer; phones get the same app as an installable web app.

**Consequences.** Rules 23 and 24 (320 px phones, 44 px targets, phone Lighthouse 90, JavaScript budget) apply as written. Until accounts exist, data moves between devices by profile export and import. The catalog service must allow requests from the web app's address. Native apps stay on the roadmap only if people ask.
