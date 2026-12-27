# Owner's list

Things only the owner can do, in one place. Decisions that wait on an answer are in
`questions.md`. Tick a line when it is done, and `plan tidy` archives it.

## Now

- [ ] Make the release `v0.2.0` on GitHub, on commit `d28c979`, with the text from
      `CHANGELOG.md`. A cloud session may not create releases.
- [ ] Spot-check the table in `docs/agents.md` for the tools you use. Rows marked "Summary"
      could not be read at the source.

## Before the launch

- [ ] On GitHub: protect `main` against force pushes and deletion.
- [ ] Add a square PNG of the Macnoc mark, 512 pixels or larger, as
      `.claude-plugin/icon.png`. The plugin directory takes the icon once, at first submission.

## After the launch

- [ ] Submit the plugin at `claude.ai/directory/manage` (needs a paid Claude plan).
- [ ] Post it where developers who use coding agents read. A post that tells the story of
      the status file that grew from 60 lines to 111 will do better than a feature list.
- [ ] After 14 days of public history, propose it to the lists that collect such tools.
