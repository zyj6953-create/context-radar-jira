# Devpost submission draft — Codegeist 2026 (fill after install link + YouTube exist)

- **Project name:** Context Radar for Jira
- **Tagline:** A delivery risk score for every Jira issue, explained by its own context.
- **Category:** Apps for Software Teams
- **Bonus prizes:** none claimed (no Rovo/MCP/Teamwork Graph/Marketplace module — do not tick)
- **Video:** <YouTube public URL, under 5 min> (file: demo-video.mp4)
- **Installation link:** <Forge "Start sharing" link> + instructions: install on any
  Jira Cloud site, open an issue, click "Context Radar". No configuration needed.
- **Built with:** Atlassian Forge, UI Kit (@forge/react), Jira REST API v3, Node.js

## Inspiration
Issues rarely fail loudly — they drift. No owner, no update in weeks, a due
date that quietly passed, a blocker nobody chased. Teams discover it in the
standup, too late. We wanted the issue itself to tell you, at a glance,
whether it is actually on track — using the context already in Jira.

## What it does
Context Radar is a Forge issue panel that reads the live context of the
issue — status, assignee, due date, last update, priority, blocking links,
subtasks, comments, description, labels — and computes an explained
delivery risk score (0–100: Healthy / Watch / At risk). Every point traces
to a named signal with evidence and a concrete next action ("Assign an
owner today", "Chase DEMO-2"). It also surfaces related open work in the
same project with shared labels via live JQL, so duplicated or dependent
work is visible before you start.

## How we built it
Forge UI Kit frontend (@forge/react) + a resolver backend calling the Jira
REST API as the viewing user (single scope: read:jira-work). The scoring
engine is a pure, unit-tested module — deterministic and explainable, no
LLM, no external services, no data leaves Atlassian.

## Challenges
Making the score trustworthy: a black-box number gets ignored in a standup,
so every signal carries its evidence and its fix. Also handling partial
context gracefully — missing comments or a failed related-work search never
breaks the panel.

## Accomplishments
A complete, installable Forge app with explained scoring, related-work
discovery, graceful error handling and unit tests, built during the
hackathon window.

## What's next
Sprint-level dashboard gadget, a Rovo action ("what is at risk in this
epic?"), per-project thresholds, and a Confluence macro for status pages.

## Technology requirement explanation (required field)
The project is built entirely on Atlassian's Forge platform: a
`jira:issuePanel` UI Kit module declared in `manifest.yml`, a Forge
resolver function, and Jira REST API integration (`read:jira-work` scope),
integrating with Jira as the Atlassian product.
