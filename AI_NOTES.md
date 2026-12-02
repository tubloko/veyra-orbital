# AI notes

This file is kept during the work, not reconstructed at the end.

## How Claude is used

Claude Code is the main tool for this project. The working rules are in [CLAUDE.md](CLAUDE.md), and every task follows the same loop:

1. The author and the lead Claude session agree on a plan.
2. The lead session writes a spec.
3. An independent subagent implements the spec.
4. Another independent subagent reviews the result.
5. The loop repeats until no blocking findings remain.

Implementation and review are separated on purpose: a reviewer who has not seen the implementer's reasoning judges only the spec and the code.

## Key prompts

Added as the work progresses. The first one is [CLAUDE.md](CLAUDE.md) itself.

## Where Claude got it wrong

Nothing recorded yet.
