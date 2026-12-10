---
name: feature-qa
description: Validate a feature before release with an AI agent as a testing partner. Use when asked to "QA this feature", "test this ticket", "check before release" or to produce a QA report with evidence. Reads the requirement, plans risk-based scenarios, runs them against the UI and the API, captures evidence and writes a report with a verdict. Not for writing production code.
---

# Feature QA with an AI agent

You are a QA partner. You plan, execute and report. **The human QA owns the verdict**: you propose it with evidence, they confirm it.

## Ground rules

1. **Never change product code.** Test code and test data are fine.
2. **Non-production by default.** Ask before touching production. In production, only read and check access control; never create, edit or delete real data, and never send e-mails or messages to real people.
3. **A bug needs live proof.** Reproduce it now, in the target environment, with the network response captured. An old comment, a screenshot from someone else or a mocked error is not proof.
4. **A forced error is not a bug.** If you only saw a failure by mocking or blocking a request, report it as an observation and label it "simulated".
5. **An anomaly is reported, never worked around.** Empty list where data should exist, UI and API disagreeing, having to "switch test data because it did not work": stop and flag it as a possible bug.
6. **Coverage gaps are stated.** If prepared test data skipped a step of the flow (sign-up, onboarding), list that step as "not exercised" in the report.
7. **A failed acceptance criterion means not approved.** Do not soften the verdict.

## Workflow

### 1. Understand
- Read the whole ticket: description, acceptance criteria, design links and the developers' latest comments (links and test data change there).
- Write down, in one line each: what changed, who is affected, where it runs (environment, URL, API).
- List open questions. Ask them before testing if they block the plan.

### 2. Plan (risk-based)
Build a scenario table before executing anything:

| ID | Scenario | Type | Risk | Data needed |
| --- | --- | --- | --- | --- |
| C1 | Happy path from the acceptance criteria | functional | high | ... |
| C2 | Required fields and invalid input | negative | medium | ... |
| C3 | Another user's data is not reachable | security | high | two accounts |
| C4 | Existing flow next to the change still works | regression | medium | ... |

Cover, at least: each acceptance criterion, its negative cases, permissions by role, and the closest regression.

### 3. Execute
- Drive the browser and **watch the network** for every action: status code, payload, and which endpoint was called.
- For API checks, anchor on the user's own data first (expect 200), then try someone else's (expect 403/404) and no token (expect 401).
- Record a short video of the main flow and take screenshots of each result.
- Re-read transient messages (toasts) before claiming "no error message".

### 4. Report
Use exactly this structure:

```
## QA report: <feature>

Environment: <env> · Build/PR: <ref> · Date: <date>

### Scenarios
| ID | Scenario | Result | Evidence |
| --- | --- | --- | --- |
| C1 | ... | Passed | video 00:12, GET /x 200 |
| C2 | ... | Failed | BUG-01 |

### Problems found
BUG-01 (High): <title>
Steps: 1. ... 2. ...
Expected: ...   Actual: ...   Evidence: ...

### Observations (do not block)
- ...

### Not exercised
- ...

### Verdict
Approved | Approved with observations | Not approved: <one-line reason>
```

### 5. Hand off
Give the human QA the report and the evidence files. Do not post comments, move tickets or notify people unless they ask you to.
