# QA Automation Portfolio

[![tests](https://github.com/SoniaQCA/qa-automation-portfolio/actions/workflows/tests.yml/badge.svg)](https://github.com/SoniaQCA/qa-automation-portfolio/actions/workflows/tests.yml)

Test automation portfolio by **Sônia Sofia El Khouri**, QA Engineer.

It shows how I approach quality on a real product: risk-based scenarios, maintainable automation (Page Object + fixtures), cross-browser runs and CI on every push.

## What is covered

| Layer | Target | Status |
| --- | --- | --- |
| E2E (UI) | [Sauce Demo](https://www.saucedemo.com) | 21 scenarios × Chromium, Firefox, WebKit |
| API | [ServeRest](https://serverest.dev) | coming next |
| Security (access control) | ServeRest | coming next |
| Load | k6 on ServeRest | coming next |

### E2E scenarios

- **Login:** success, locked-out user, wrong password, required fields
- **Product list:** catalog size, sorting by price and by name
- **Cart:** badge count, removal, cart contents
- **Checkout:** full purchase, total = subtotal + tax, required fields
- **Session and route protection:** internal pages do not open without login, and stay closed after logout

## Stack

Playwright · JavaScript · Page Object Model · GitHub Actions

## Run locally

```bash
npm ci
npx playwright install
npm run test:e2e      # all browsers
npm run test:chromium # faster, one browser
npm run report        # open the HTML report
```

## Project structure

```
pages/       Page Objects (one class per screen)
fixtures/    Custom fixtures: page objects and a logged-in session
tests/e2e/   E2E specs, one file per feature
.github/     CI pipeline (3 browsers in parallel, HTML report as artifact)
```
