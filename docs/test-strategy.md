# Test strategy

How I decided what to test, at which layer, and what is deliberately left out.

## Principles

1. **Test where it is cheapest to be sure.** Business rules and permissions are checked at the API; the UI suite covers what only a user can see.
2. **Risk first.** Money, access and data integrity get negative and permission tests, not only the happy path.
3. **Independent and repeatable.** Every test creates its own data with unique names, so tests run in parallel and in any order.
4. **Fast feedback in CI.** Every push runs all layers in parallel; failures keep trace, video and report as artifacts.

## Layers

| Layer | Tool | What it proves | Example |
| --- | --- | --- | --- |
| E2E (UI) | Playwright, 3 browsers | Critical user journeys work end to end | purchase completes, total = subtotal + tax |
| API | Playwright `request` | Contracts, validations and business rules | stock is reserved by a cart and returned on cancel |
| Security | Playwright `request` | Authentication and role-based authorization | customer gets 403 on admin routes |
| Load | k6 | Response time and errors under concurrent use | p95 < 500 ms at 20 virtual users |

## Risk map

| Risk | Impact | Covered by |
| --- | --- | --- |
| User cannot log in or buy | High | E2E login and checkout |
| Wrong total charged | High | E2E total check |
| Internal pages open without login | High | E2E route protection |
| User reaches another user's data | High | Security suite (documented findings) |
| Customer performs admin actions | High | Security suite |
| Stock inconsistent after cart actions | Medium | API carts |
| Invalid data accepted | Medium | API validation tests |
| Slow responses at peak | Medium | k6 thresholds |

## Out of scope (on purpose)

- Visual regression and accessibility audits: valuable, but not the focus of this portfolio.
- Mobile native apps: the targets are web and API.
- Load against public instances: load runs only against a local ServeRest, never against shared services.

## Quality gates

- E2E, API and security suites: 100% passing (known findings are expected failures).
- Load: error rate < 1%, p95 < 500 ms, login p95 < 800 ms, checks > 99%.
- CI must be green before anything is considered done.
