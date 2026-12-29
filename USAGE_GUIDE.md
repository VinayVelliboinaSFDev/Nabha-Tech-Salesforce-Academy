# How to use this pack in your AI IDE

## 1. Extract and open the project folder
1. Download `nabha-tech-ai-ide-pack.zip`.
2. Extract it to a folder, for example `nabha-tech-salesforce-academy`.
3. Open that extracted folder as the workspace in Cursor, Windsurf, VS Code, Claude Code, or your preferred AI IDE.
4. Keep the context files at the repository root. Do not put them inside `frontend/` or `backend/`.

## 2. Check local prerequisites
Install and verify:
- Git
- Node.js LTS and npm
- Docker Desktop with Docker Compose

In a terminal, check:
```bash
git --version
node --version
npm --version
docker --version
docker compose version
```
If a command is missing, install the relevant tool and reopen the terminal. On macOS, install Docker Desktop and ensure it is running before using Docker Compose.

## 3. Make the AI IDE read the instructions
- Cursor: open the folder and ensure project rules/instructions are enabled; ask the agent to read `AGENTS.md` and the context files.
- Windsurf: open the folder and ask Cascade to read `AGENTS.md` and the context files. If your version supports workspace rules, add or reference the file there.
- VS Code with Copilot: keep `.github/copilot-instructions.md` for automatic repository instructions if desired; initially paste the instruction to read `AGENTS.md` and the context files.
- Claude Code: keep `CLAUDE.md` at the root with a short instruction to read `AGENTS.md` and `PROJECT_CONTEXT.md`, or start the session by asking it to read them.

AI IDEs differ in how they automatically load instruction files. Do not assume `AGENTS.md` is automatically loaded; explicitly ask the agent to read it once.

## 4. Start V1.0
Open `milestone-prompts/V1.0.md`, copy its full contents, and send it to the AI agent. Alternatively ask:
"Read AGENTS.md, PROJECT_CONTEXT.md, DEVELOPMENT_ROADMAP.md and ARCHITECTURE.md. Then follow milestone-prompts/V1.0.md exactly. Inspect before editing and implement V1.0 only."

Let the agent inspect the repository and propose a plan. Review the plan before approving large changes.

## 5. Review the work
After implementation, ask the agent:
"Show me the exact files changed, commands executed, test results, acceptance criteria status, and any known limitations. Do not claim a check passed unless you ran it."

Run the commands yourself where practical. Check Git changes:
```bash
git status
git diff --stat
git diff
```
Do not commit secrets or `.env` files.

## 6. Commit a completed milestone
Only after reviewing and testing:
```bash
git add .
git commit -m "V1.0: Project foundation"
git tag v1.0.0
```
Use the matching version/message for each milestone.

## 7. Move to the next milestone
Only when V1.0 acceptance criteria pass, open `milestone-prompts/V1.1.md` and send it to the AI IDE. Continue sequentially through the versions. Do not send all milestone prompts at once.

## 8. Keep project context current
After each milestone, ask the AI IDE to update:
- `TASKS.md`
- `CHANGELOG.md`
- `ARCHITECTURE.md` if architecture changed
- `README.md` if setup instructions changed

Review these updates. The AI agent must not mark incomplete work as complete.

## 9. Useful recovery prompt
If the agent loses context or starts changing unrelated areas, send:
"Stop. Re-read AGENTS.md, PROJECT_CONTEXT.md, DEVELOPMENT_ROADMAP.md and TASKS.md. Summarize the current milestone, what is actually implemented, what is still incomplete, and the next acceptance criteria. Do not modify files until I approve the plan."

## 10. Important safety notes
- Never paste Salesforce passwords, OAuth secrets, production tokens, or customer data into AI prompts.
- Use a Salesforce Developer Org for integration testing.
- Keep `.env` local and ignored by Git.
- Treat the Apex simulator as a limited teaching simulator, not a full Apex runtime.
- Review generated code and security-sensitive changes before accepting them.
