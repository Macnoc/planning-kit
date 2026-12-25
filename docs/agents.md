# Tools and how they find the instructions

Checked on 2026-12-25 against each tool's own documentation. Where a vendor's site could not
be read directly, the row rests on summaries of that documentation and is marked. Tools in
this field change every month. If a row is wrong, please open an issue.

The kit keeps the instructions in one file, `AGENTS.md`, at the root of the repository.

| Tool                         | Reads root `AGENTS.md`                               | Basis   |
| ---------------------------- | ---------------------------------------------------- | ------- |
| Claude Code                  | Through `CLAUDE.md`, which the kit ships as the line `@AGENTS.md`. Reads `AGENTS.md` by itself only where no `CLAUDE.md` exists | Docs |
| OpenAI Codex                 | Yes                                                  | Docs    |
| GitHub Copilot (VS Code, cloud agent, CLI) | Yes                                    | Docs    |
| Cline                        | Yes                                                  | Docs    |
| Zed                          | Yes, when none of the files it prefers exists (see below) | Docs |
| Cursor                       | Yes                                                  | Summary |
| Windsurf                     | Yes                                                  | Summary |
| Amp                          | Yes                                                  | Summary |
| opencode, Kilo Code          | Yes                                                  | Summary |
| JetBrains Junie              | Yes, unless `.junie/AGENTS.md` exists                | Summary |
| Devin                        | Yes                                                  | Summary |
| Warp, Factory Droid          | Yes                                                  | Summary |
| Gemini CLI                   | Only when `.gemini/settings.json` names it           | Docs    |
| Aider                        | Only when `.aider.conf.yml` names it                 | Docs    |
| JetBrains AI Assistant chat  | No. It reads `.aiassistant/rules/*.md` only          | Summary |

## Pointers

For the two tools that have to be told, the installer writes a pointer:

```bash
npx planning-kit init --agents aider,gemini
```

`.aider.conf.yml` gets `read: AGENTS.md`, and `.gemini/settings.json` gets
`{ "context": { "fileName": ["AGENTS.md"] } }`. A pointer names the file and holds no rules,
so there is still one place to change them. If one of these files already exists, the
installer leaves it alone and says so, and you add the line yourself.

## Zed

Zed uses the first file it finds from a list in which `.rules`, `.cursorrules`,
`.windsurfrules`, `.clinerules` and `.github/copilot-instructions.md` come before
`AGENTS.md`. If the repository has one of those, Zed never reaches `AGENTS.md`. The kickoff
merges such files into `AGENTS.md` and removes them, which also solves this.

## Size

Several tools stop reading at a fixed size. The limits we found documented:

- Codex reads at most 32 KiB across the chain of `AGENTS.md` files.
- Devin's cloud agent includes the first 16 KiB of each `AGENTS.md`.
- Windsurf reads 12,000 characters of a rule file.
- Claude Code recommends fewer than 200 lines for each instruction file.

The kit budgets `AGENTS.md` at 150 lines and 12,000 characters, under all of them, and the
check holds both.

## No imports in `AGENTS.md`

Some tools expand `@path` inside an instruction file and some don't. So `AGENTS.md` names
the files to read in plain words ("read `planning/STATUS.md`") and imports nothing. The one
import in the kit is the line in `CLAUDE.md`.

## Files the kit does not write

`.cursorrules`, `.windsurfrules`, `.clinerules`, `.github/copilot-instructions.md` and
`GEMINI.md` are not written. Each would be a second copy of the rules, and every tool that
once needed one of them now reads `AGENTS.md` or can be pointed at it.

## Claude Code plugin

The repository is also a plugin with two skills.

```text
/plugin marketplace add macnoc/planning-kit
/plugin install planning-kit@macnoc
```

`/planning-kit:setup` installs the kit into the current repository and runs the kickoff.
`/planning-kit:wrap-up` walks through the end of a session. The plugin is a convenience: a
project that has the kit installed needs nothing but its own `AGENTS.md`.
