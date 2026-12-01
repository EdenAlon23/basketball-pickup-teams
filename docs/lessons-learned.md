# Lessons learned

Things that surprised us while working with the agent, and the rule we took from each.
Newest first. Each entry: date, what happened, the rule now in force (and where it lives).

---

## 2026-12-01: "Newest version" is not always installable
- **What happened:** the newest TypeScript (7.0) is outside the peer range of typescript-eslint (<6.1), so a straight
  "latest everything" install would have produced a lint gate that runs on an unsupported compiler.
- **Rule:** check peer ranges before pinning toolchain versions; pin the compiler to the newest version every gate tool supports
  and say why in the commit message (`package.json`, commit `chore: add package.json ...`).

## 2026-12-01: Requirements grew before any code
- **What happened:** after reading the course rules, the product scope grew from a single-phone tool with localStorage
  to a multi-user app with a database, auth and an API.
- **Rule:** framing and spec changes are made in documents and committed before any agent run, so the agent never builds on an outdated frame.
