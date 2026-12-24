# Agent Skill for coding agents

The NudgeStack skill teaches a coding agent how to build a NudgeStack integration: which feature fits which job, keeping keys on the server, idempotency keys, the 24-hour reply window, approval requests (HTTP 202), webhook signature checks and error codes. Version 1.1.0, matching the Node SDK (`@nudgestack/node`).

- Download: [nudgestack.zip](https://nudgestack.co.in/skills/nudgestack.zip)
- Read it: [SKILL.md](https://nudgestack.co.in/skills/nudgestack/SKILL.md)

## Claude Code

For every project:

```bash
mkdir -p ~/.claude/skills
curl -fsSL https://nudgestack.co.in/skills/nudgestack.zip -o /tmp/nudgestack-skill.zip
unzip -o /tmp/nudgestack-skill.zip -d ~/.claude/skills
```

For one repository, unzip into `.claude/skills` instead and commit it so your team gets it.

## Claude apps

Upload `nudgestack.zip` where your Claude plan lets you add skills.

## Other coding agents

Unzip the folder into the agent's skills directory, or tell the agent to read https://nudgestack.co.in/skills/nudgestack/SKILL.md and https://nudgestack.co.in/llms.txt before writing NudgeStack code.

See also: [Use NudgeStack with AI](index.md)
