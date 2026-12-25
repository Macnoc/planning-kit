# Owner's list

Things only the owner can do, in one place. Decisions that wait on an answer are in
`questions.md`. Tick a line when it is done, and `plan tidy` archives it.

## Now

- [ ] Read `README.md` and `template/planning/guides/macnoc.md`. Is every statement about
      Macnoc right, and does the tone sound like Macnoc?
- [ ] Spot-check the table in `docs/agents.md` for the tools you use. Rows marked "Summary"
      could not be read at the source.
- [ ] Answer Q1 and Q3 in `questions.md`.

## Before the launch

- [ ] Tag the releases: on GitHub under Releases, create `v0.1.0` with commit `0a2abe0` as the
      target, and `v0.1.1` with `2b8b3c8`. The agent's cloud session may not push tags.
- [ ] On GitHub: turn on private vulnerability reporting (`SECURITY.md` points to it), add
      topics (`agents-md`, `claude-code`, `cursor`, `coding-agents`, `adr`), protect `main`.
- [ ] Add a square PNG of the Macnoc mark, 512 pixels or larger, as
      `.claude-plugin/icon.png`. The plugin directory takes the icon once, at first submission.
- [ ] Add the kit to the Labs page on macnoc.com.

## After the launch

- [ ] Submit the plugin at `claude.ai/directory/manage` (needs a paid Claude plan).
- [ ] Post it where developers who use coding agents read. A post that tells the story of
      the status file that grew from 60 lines to 111 will do better than a feature list.
- [ ] After 14 days of public history, propose it to the lists that collect such tools.
