# Next.js AI agents, rebuilt from scratch

I'm rebuilding open-source Next.js starter for AI agents that keep working after you close the tabs.

- **Decision Lab** (`/transactions`): Upload a CSV and classify records. Deterministic rules go first and a model handles the rest. A durable workflow runs the job and streams live progress to the browser.
- **Always-on Assistant** (`/assistant`): Agent whose tasks sleep, wake on a schedule, wait for human approval and survive restarts.

## Why I'm building it

In [claude-code-from-scratch](https://github.com/onurqnel/claude-code-from-scratch) I wrote an agent loop by hand to see what goes on inside one. In [lead-qualifier](https://github.com/onurqnel/lead-qualifier) I put deterministic rules ahead of an LLM and sent uncertain cases to a human. This project brings both ideas into a production-style web stack.

## How it works

```text
CSV ─► parse + validate ─► POST /api/runs ─► validate again ─► durable workflow
       (in the browser)                      (strict Zod)      (batches of 4 rows)
                                                                      │
                                    rules ─► decided? ────────────────┤
                                      │ ambiguous                     │
                                      ▼                               │
                           model, typed questions                     │
                                      │                               │
                           review policy ─► classified / needs_review ┤
                                                                      ▼
live table ◄─────────── NDJSON progress stream (resumes after a dropped connection)
```

1. **The browser parses the CSV.** The raw data never leaves the user's machine. Only normalized, validated rows are sent to the server.
2. **The server validates everything again.** The API is public and anyone can call it with `curl`. A strict schema rejects unknown fields, and error responses don't reveal schema details.
3. **Rules come first.** Clear cases, like a transfer between your own accounts, are decided without calling a model. A rule that isn't sure returns `null`.
4. **The model only sees the ambiguous rest.** It answers typed, closed-set questions. Code then applies a review policy to its answers, and anything uncertain or inconsistent goes to `needs_review`.
5. **It's durable and live.** The workflow checkpoints every step. Progress events go into a durable stream, and the browser reconnects from the last event it received.


### Module 1: Foundations

- [ ] 01 A transaction type and sample rows (Server Components)
- [ ] 02 CSV headers, with Papa Parse and a custom error class
- [ ] 03 Real calendar dates
- [ ] 04 Money to integer cents without floats
- [ ] 05 Debit/credit columns, input limits, useful error messages
- [ ] 06 Upload screen (the `"use client"` boundary)
- [ ] 07 Deterministic rules
- [ ] 08 Server trust boundary (route handler + Zod)

### Later modules

- [ ] 2. Asking the model: AI SDK 7, typed questions, decision policy
- [ ] 3. Durable workflow: steps, retries, batches, rate limits
- [ ] 4. Live streaming to the browser: reconnecting, reducing events into UI state
- [ ] 5. Hardening: access gate, size limits, deploying to Vercel
- [ ] 6-8. Assistant: EVE agent, Google sign-in, approval-gated tasks
- [ ] 9. Optional: Google Calendar, cloud browser in Vercel Sandbox

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components, route handlers), React 19 |
| Language | TypeScript (strict) |
| Runtime and tests | Bun (package manager, test runner, `mock.module`) |
| Validation and parsing | Zod 4, Papa Parse |
| AI | AI SDK 7 through Vercel AI Gateway |
| Durable execution | Workflow SDK 5 |
| Agent | EVE |
| UI | Tailwind CSS 4, shadcn/ui, AI Elements |

## Running it

You need Node.js 24 and [Bun](https://bun.sh).

```bash
bun install
bun run dev           
bun run course        
bun run course test
```

## License

[AGPL-3.0](LICENSE)
