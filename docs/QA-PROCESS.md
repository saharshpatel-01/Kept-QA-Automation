# Kept — QA Automation Process & Progress

**Owner:** Saharsh Patel **Status:** Active **Last updated:** 2026-11-11

## 1. Summary

We have a working, production-grade automated QA framework for the **Kept macOS app**, built on TypeScript + WebdriverIO + Appium (Mac2) using the Page Object Model. It runs real end-to-end tests against the live app — including AI chat send/receive — and has an **agentic pipeline that turns Jira tickets into tests and auto-files bugs**.

## 2. Tech stack

| Layer                     | Tool                                         |
| ------------------------- | -------------------------------------------- |
| Language                  | TypeScript (strict)                          |
| Runner                    | WebdriverIO 8                                |
| Driver                    | Appium 3 + Mac2 (native macOS accessibility) |
| Test framework            | Mocha                                        |
| Reporting                 | Allure                                       |
| AI (optional)             | OpenAI                                       |
| Issue tracking (optional) | Jira Cloud REST API                          |

## 3. What's covered today

- **All 7 app screens** have E2E tests (AI Assistant, Meetings, Speech to Text, Vocabulary, Tasks, Insights, Feedback) — one spec per page, runnable individually or as a suite.
- **AI Assistant deep coverage:** layout, real chat send/receive, factual-answer correctness, multi-turn context retention, sustained-conversation performance, long/special-character input, conversation search.
- **Page Object Model:** each screen has its own page object; UI changes are fixed in one place.
- **Self-healing locators, preflight checks, failure screenshots, Allure reports.**

## 4. Key engineering win

On our bleeding-edge dev machines (macOS 26 / Xcode 27), Apple's standard automation input **crashes** (an OS-level bug). Instead of being blocked, we drive input through the **macOS Accessibility layer**, so navigation and real chat interaction work reliably today — no waiting on an Apple fix. (Documented as a known limitation with a workaround.)

## 5. AI + Jira automation (agentic QA)

A hands-off pipeline: **Jira ticket → AI-generated tests → run → auto-logged bug.**

1. Fetch a Jira requirement by key.
2. AI generates test cases from the ticket (using a safe, fixed action vocabulary — no arbitrary code execution).
3. Tests run against the live app.
4. On failure, AI root-causes it, files a **Jira bug linked to the requirement**, and comments on the ticket — automatically.

Everything degrades gracefully: no OpenAI key → basic fallback plan; no Jira creds → nothing filed, run continues. Bug filing is gated by a flag (`AUTO_FILE_BUGS`).

**Verified:** ran against real ticket `XTHIN-55` — fetched the ticket, generated a plan, executed live, passed.

## 6. How to run

```bash
npm run test:e2e                              # full E2E suite
npm run e2e:assistant                         # a single page
JIRA_REQUIREMENT_KEY=XTHIN-55 npm run qa:agent # agentic Jira → tests → bug
npm run validate                              # type-check + lint + format
```

(Full command reference lives in `COMMANDS.md`.)

## 7. Current status

| Capability                               | Status                                     |
| ---------------------------------------- | ------------------------------------------ |
| Framework + runner + CI-ready config     | ✅ Done                                    |
| E2E coverage, all 7 screens              | ✅ Done                                    |
| Real chat interaction (crash workaround) | ✅ Done                                    |
| Jira integration (fetch/create/comment)  | ✅ Done                                    |
| Agentic tests from tickets               | ✅ Working (basic plan without OpenAI key) |
| Rich AI-generated tests                  | ⏳ Needs OpenAI API key                    |
| Windows coverage                         | ⏳ Needs a Windows host                    |

## 8. Known constraints / risks

- **WebDriverAgent flakiness**: occasional stale-session hang on this host; mitigated with a documented clean-restart step.
- **OpenAI key not yet provisioned** → AI test generation runs on a fallback plan until added.
- **Input/XCUITest crash** is an upstream Apple issue (worked around, not root-fixable here).

## 9. Next steps

1. Add an OpenAI API key to unlock rich AI-generated test cases.
2. Expand the agent's action vocabulary to cover Tasks/Vocabulary interactions more deeply.
3. Stand up a Windows host to enable the Windows suite.
4. Wire the suite into CI (nightly) with Allure reporting.
5. Rotate the exposed Jira token (security hygiene).
