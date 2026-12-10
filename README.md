# QA Automation Portfolio

[![tests](https://github.com/SoniaQCA/qa-automation-portfolio/actions/workflows/tests.yml/badge.svg)](https://github.com/SoniaQCA/qa-automation-portfolio/actions/workflows/tests.yml)

Test automation portfolio by **Sônia Sofia El Khouri**, QA Engineer.

It shows how I approach quality on a real product: risk-based scenarios, maintainable automation (Page Object + fixtures), API contract checks, access-control testing, load testing with service-level goals, and CI on every push.

## How I work

- **[Test strategy](docs/test-strategy.md):** what is tested at each layer, the risk map and what is out of scope on purpose.
- **[AI-assisted QA](docs/ai-assisted-qa.md):** how I use an AI agent as a testing partner, and the guardrails that keep it accurate.
- **[Feature QA skill](.claude/skills/feature-qa/SKILL.md):** the workflow packaged as a reusable agent skill, from reading the ticket to the verdict.
- **[Sample QA report](docs/reports/serverest-access-control.md):** access-control review of the ServeRest API, with 3 findings.

## What is covered

| Layer | Target | Tests |
| --- | --- | --- |
| E2E (UI) | [Sauce Demo](https://www.saucedemo.com) | 21 scenarios × Chromium, Firefox, WebKit |
| API | [ServeRest](https://serverest.dev), run locally | 16 scenarios: users, login, products, carts |
| Security (access control) | ServeRest | 8 checks + 3 documented findings |
| Load | k6 on ServeRest | ramp to 20 virtual users with pass/fail thresholds |

### E2E scenarios

- **Login:** success, locked-out user, wrong password, required fields
- **Product list:** catalog size, sorting by price and by name
- **Cart:** badge count, removal, cart contents
- **Checkout:** full purchase, total = subtotal + tax, required fields
- **Session and route protection:** internal pages do not open without login, and stay closed after logout

### API scenarios

- **Users:** create and read back, duplicated e-mail, required fields, e-mail format, update, delete
- **Login:** Bearer token format, wrong password, required fields
- **Products:** create, list filter, duplicated name, update, delete
- **Carts:** stock is reserved on cart creation and returned on cancel, one open cart per customer, purchase completion

### Security checks

Based on the OWASP API Security Top 10 (API1 broken object level authorization, API2 broken authentication, API5 broken function level authorization).

- Protected routes reject missing, forged and malformed tokens (401)
- The token of a deleted user stops working
- Login gives the same answer for a wrong password and an unknown e-mail, so it does not reveal who is registered
- A regular customer cannot create or delete products (403); an admin can

**Known findings.** ServeRest is a study API and has real access-control gaps. They are written as tests that assert the secure behavior and are marked `test.fail()`, so the suite stays green while the gap exists and warns if it is ever fixed:

| ID | Finding | Expected | Actual |
| --- | --- | --- | --- |
| FINDING-01 | User data readable without authentication | 401 | 200 |
| FINDING-02 | Password returned in the user payload | no `password` field | plain-text password |
| FINDING-03 | Anonymous request can promote a user to admin | 401 | 200 |

### Load test

[`load/serverest.k6.js`](load/serverest.k6.js) ramps to 20 virtual users browsing the catalog and logging in. The run fails if any goal is missed:

| Goal | Threshold |
| --- | --- |
| Error rate | < 1% |
| 95th percentile response time | < 500 ms |
| 95th percentile login time | < 800 ms |
| Checks passing | > 99% |

It runs against a local ServeRest in CI, never against the shared public instance.

## Stack

Playwright · JavaScript · Page Object Model · k6 · GitHub Actions

## Run locally

```bash
npm ci
npx playwright install

npm run test:e2e      # E2E on all browsers
npm run test:chromium # E2E, one browser
npm run test:api      # API + security (starts a local ServeRest automatically)
npm run report        # open the HTML report

# load test (needs k6 installed: https://grafana.com/docs/k6/latest/set-up/install-k6/)
npm run api:start     # in one terminal
npm run test:load     # in another
```

## Project structure

```
pages/          Page Objects (one class per screen)
fixtures/       Custom fixtures: page objects and a logged-in session
helpers/        API helpers: unique test data, users, sessions, products
tests/e2e/      E2E specs, one file per feature
tests/api/      API specs, one file per resource
tests/security/ Access-control checks and documented findings
load/           k6 load test
docs/           Test strategy, AI-assisted QA, sample QA report
.claude/skills/ Agent skill for AI-assisted feature QA
.github/        CI: E2E (3 browsers), API + security, and load jobs in parallel
```

## Contact

Sônia Sofia El Khouri · [LinkedIn](https://www.linkedin.com/in/sonia-sofia-el-khouri-40738363/)
