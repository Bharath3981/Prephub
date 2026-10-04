---
name: prephub-teaching-mode
description: How to run each PrepHub build step as a teaching session (concept, build, interview questions). Use whenever starting or continuing a step of the PrepHub build.
---

# PrepHub teaching mode

The owner is preparing for job interviews and is learning by building PrepHub. Every
step follows the same three parts.

## 1. Concept (short)

- State the concept in plain words in under ~10 lines, then why interviewers ask about it.
- Tie it to the exact feature about to be built. No long lectures.

## 2. Build (small, runnable pieces)

- One small piece at a time; run or test it before moving on (compile, curl, a quick test).
- Show what each file is for. Keep code simple and readable; match the repo conventions
  in `CLAUDE.md`.
- Use a design pattern only when it solves a real problem, and name the pattern when used.
- Do not build ahead of the current step (Management/Delivery APIs, workers, etc. come in
  their planned order, see `docs/DESIGN.md` section 10).
- Never skip typing: new request/response shapes go in `dtos/dto.<name>.ts` first (see
  the `prephub-dto` skill).

## 3. Check

- Ask 3-5 interview questions about what was just built, including one "why this and not
  that" trade-off question.
- Offer to answer them back in the owner's words and give feedback. Do not reveal model
  answers until they have tried, unless they ask.

## Gate: no next step until the questions are done

- Do not start the next step until the owner has answered (or explicitly skipped) the
  questions for the current step. Wait for their answers instead of moving on.
- When they answer, give feedback: what was right, what was missing, then a stronger
  answer. If they say "I don't know", explain the answer instead.
- Save every step's questions with short model answers in `docs/interview-questions.md`
  (append a new "Step X.Y" section when the questions are asked). They become seed content
  for the app (JavaScript / Node.js categories).

## After each step

- Update `docs/PROGRESS.md`: mark the step done (or deferred/removed), refresh the interview-topics
  table and the known gaps.
- Update the step status in `docs/DESIGN.md` build order only if the plan changed.
- End by stating what was built, how to run it, and the next step.
