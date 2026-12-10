# AI-assisted QA: how I use it

I use an AI coding agent (Claude Code) as a testing partner every day. It speeds up the repetitive parts of QA; I keep the judgment.

## Division of work

| Step | Agent | Me |
| --- | --- | --- |
| Read ticket, design and developer comments | Summarizes and lists open questions | Decides what is in scope |
| Plan scenarios | Drafts a risk-based scenario table | Adds the risks only product context reveals, cuts noise |
| Execute | Drives the browser, captures network traffic, records evidence | Watches, redirects, decides when something looks wrong |
| Classify findings | Proposes bug / observation / out of scope | Confirms. A bug needs live proof |
| Report | Writes the report in a fixed format | Reviews and owns the verdict |

## Guardrails that matter

These came from real situations where speed could have cost accuracy:

- **Live proof over history.** A bug is confirmed only by reproducing it now with the network response captured, not by an old comment.
- **Mocked failure is not a bug.** Errors forced by blocking a request are reported as simulated observations.
- **Anomalies are surfaced.** If test data "does not work", that is a signal to investigate, not a reason to quietly pick other data.
- **State what was not tested.** Prepared accounts often skip steps of the flow; the report lists them.
- **Read the latest comment.** Links and test accounts in a ticket change; testing the old link produces false bugs.

## The skill

The workflow is packaged as a reusable agent skill: [`.claude/skills/feature-qa/SKILL.md`](../.claude/skills/feature-qa/SKILL.md). It defines the ground rules, the four steps and the report template.

## Example output

[`reports/serverest-access-control.md`](reports/serverest-access-control.md) is a report produced with this workflow for the ServeRest API in this repository.

## What changed in practice

- Scenario plans come out faster and more complete; I spend the saved time on the risky edges.
- Every finding arrives with network evidence, so developers reproduce it in minutes.
- Reports follow one format, so a developer or PO reads the verdict in seconds.
