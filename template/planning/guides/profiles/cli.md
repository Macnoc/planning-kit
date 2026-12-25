# Profile: command-line tools

What "robust, fast and safe" means for programs people and scripts run in a terminal. It
adds to the guides, it doesn't replace them.

- **stdout is for the result, stderr for everything else.** Output that scripts read is an
  interface: keep it stable, and offer `--json` for machines.
- **Exit codes mean something.** 0 for success, and different non-zero codes for "you
  called it wrong" and "it failed", documented.
- **Never prompt when there is no terminal.** Everything a prompt asks can be given as a
  flag, and destructive actions need an explicit `--yes` or offer a dry run.
- **`--help` shows real examples,** and an error says what to do next.
- **Settings have one order of precedence:** flags, then environment, then config file,
  then defaults. Write it down.
- **Changes are safe to repeat and safe to interrupt.** Write files through a temporary
  file and a rename. Say what was done and what was not.
- **Be a good citizen:** respect `NO_COLOR`, work when piped, handle paths with spaces and
  Windows separators, and don't assume a particular shell.
- **Start fast.** No network call for `--help` or `--version`, and none at all that the
  user didn't ask for.
- **Never print a secret,** also not in debug output. Read secrets from the environment or
  a prompt that doesn't echo, never from an argument that ends up in shell history.
- **Releases** are reproducible, carry a checksum or a signature, and `--version` names the
  build.

**Verify:** run it in an empty directory, piped into another command, with wrong arguments,
and twice in a row.
