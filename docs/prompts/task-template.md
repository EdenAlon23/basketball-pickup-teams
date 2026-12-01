# Prompt template: task (Chapter 1 and 4)

Every agent task uses this shape. The filled-in prompt for each stage is saved next to this file as `stage-N.md`.

```
[Task in one line.]
Intent. [What this is for, in terms of the situation, not the solution.]
Specification.
• [Testable decisions: inputs, outputs, formats, limits]
Context. [Existing files, conventions, and things to match. Name them.]
Tools and permissions. [What it may read, edit and run. What it may not do.]
Limits. [Which files or directories it may change.]
Return your plan before writing any code. State what you are assuming that
you cannot verify, and stop where the files are silent. Do not write code yet.
```
