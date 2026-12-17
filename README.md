# Context Radar for Jira

**Codegeist 2026 entry — Apps for Software Teams.**
Build with context. Ship with confidence.

Jira issues rarely fail loudly. They drift: no owner, no update for three
weeks, a due date that quietly passed, a blocker nobody chased, decisions
never written down. Context Radar is an Atlassian Forge issue panel that
reads the live context of the issue you are looking at and turns it into
one honest number — a **delivery risk score (0–100)** — plus the exact
reasons behind it and the next actions that would bring it down.

## What it does

Open any Jira issue and click **Context Radar**:

- **Risk score & band** — Healthy / Watch / At risk, computed from real
  issue data, never hardcoded.
- **Explained signals**, each with points, evidence and a fix:
  stale updates, missing assignee, overdue or imminent due dates,
  high priority with no date, blocking links, untouched subtasks,
  zero discussion, empty description, missing labels/components.
- **Context badges** — comments, links, open subtasks at a glance.
- **Related open work** — other open issues in the same project sharing
  labels (live JQL search), so duplicated or dependent work is visible
  before you start.
- **Refresh** re-scans on demand; errors surface with a retry button.

No external services, no LLM calls, no data leaves Atlassian. The app
requests a single scope: `read:jira-work`, and reads as the viewing user,
so Jira permissions are always respected.

## How it works

| Piece | File |
|---|---|
| Forge manifest (Jira issue panel, UI Kit) | `manifest.yml` |
| Resolver: Jira REST calls (issue, comments, JQL search) | `src/resolvers/index.js` |
| Pure, unit-tested risk engine | `src/lib/risk.mjs` |
| UI Kit frontend | `src/frontend/index.jsx` |
| Tests (`npm test`) | `test/risk.test.mjs` |

The risk engine is deliberately deterministic and explainable: every point
in the score traces to a named signal with evidence from the issue itself.
That makes it trustworthy in a standup — and easy to tune per team.

## Run it yourself

Prerequisites: Node 18+, a free
[Atlassian Cloud developer site](https://go.atlassian.com/cloud-dev)
(Jira included), and the Forge CLI.

```bash
npm install -g @forge/cli
forge login            # Atlassian account + API token
cd context-radar-for-jira
npm install
forge register         # creates your app id and writes it into manifest.yml
forge lint
forge deploy
forge install          # pick your developer Jira site
```

Then open any Jira issue → **Context Radar** panel. To see a high score,
open an old, unassigned issue with a past due date; to see a healthy one,
open a freshly updated, assigned issue with a description and comments.

For judges: use the installation link provided in the Devpost submission
("Start sharing your app" in the Forge developer console), install on any
Jira Cloud site, and open an issue — no configuration needed.

## Tests

```bash
npm test   # node:test — healthy vs at-risk scoring, JQL safety
```

## Roadmap

- Team-level radar: a Jira dashboard gadget aggregating risk across a sprint.
- Rovo action so agents can ask "what is at risk in this epic?" and get the
  same explained score.
- Per-project thresholds (staleness window, signal weights) in app settings.
- Confluence macro embedding the radar for status pages.

## License

MIT
