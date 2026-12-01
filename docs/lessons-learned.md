# Lessons learned

Things that surprised us while working with the agent, and the rule we took from each.
Newest first. Each entry: date, what happened, the rule now in force (and where it lives).

---

## 2026-12-01: Requirements grew before any code
- **What happened:** after reading the course rules, the product scope grew from a single-phone tool with localStorage
  to a multi-user app with a database, auth and an API.
- **Rule:** framing and spec changes are made in documents and committed before any agent run, so the agent never builds on an outdated frame.
