# QA report: ServeRest access control

Environment: ServeRest 3.8.0, local (`npx serverest`) · Suite: [`tests/security/access-control.spec.js`](../../tests/security/access-control.spec.js) · Date: Dec 2026

Scope: authentication and authorization on `/login`, `/usuarios`, `/produtos` and `/carrinhos`, against the OWASP API Security Top 10 (API1, API2, API5).

## Scenarios

| ID | Scenario | Result | Evidence |
| --- | --- | --- | --- |
| C1 | Create product without token | Passed | `POST /produtos` → 401 |
| C2 | Create product with forged token | Passed | `POST /produtos` → 401 |
| C3 | Token without `Bearer` scheme | Passed | `POST /produtos` → 401 |
| C4 | Token of a deleted user | Passed | `POST /carrinhos` → 401 |
| C5 | Login does not reveal registered e-mails | Passed | same 401 + message for both cases |
| C6 | Customer creates product | Passed | `POST /produtos` → 403 |
| C7 | Customer deletes product | Passed | `DELETE /produtos/{id}` → 403, product still there |
| C8 | Admin creates product | Passed | `POST /produtos` → 201 |
| C9 | Read another user's data without token | **Failed** | FINDING-01 |
| C10 | Password absent from user payload | **Failed** | FINDING-02 |
| C11 | Promote a user to admin without token | **Failed** | FINDING-03 |

## Problems found

**FINDING-01 (High): user records are readable without authentication**
Steps: create a user; call `GET /usuarios/{id}` with no `Authorization` header.
Expected: 401. Actual: 200 with name, e-mail and role.
OWASP: API1 Broken Object Level Authorization.

**FINDING-02 (Critical): password returned in plain text**
Steps: same request as FINDING-01.
Expected: no `password` field. Actual: `"password": "<the real password>"`.
Impact: anyone who can list users gets working credentials.

**FINDING-03 (Critical): anonymous privilege escalation**
Steps: call `PUT /usuarios/{id}` with no token and `"administrador": "true"`; log in as that user and create a product.
Expected: 401. Actual: 200, and the user can now use admin-only routes.
OWASP: API5 Broken Function Level Authorization.

## Observations (do not block)

- `GET /usuarios` also has no authentication and supports filtering by e-mail, which makes FINDING-01 and FINDING-02 reachable at scale.
- ServeRest is a study API; these gaps are likely intentional. They are kept as tests marked `test.fail()` so the suite warns if behavior changes.

## Not exercised

- Token expiry (default 600 s); would need a run longer than the suite.
- Rate limiting (ServeRest supports `--ratelimit`, not enabled in this setup).

## Verdict

**Not approved** for a real product: three findings break authentication and authorization on user data. Product, cart and role checks behave as expected.
