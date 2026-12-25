# Profile: libraries and SDKs

What "robust, fast and safe" means for code other people build on. It adds to the guides,
it doesn't replace them.

- **The public surface is a promise.** Keep it small, version it by what changes for
  callers, deprecate before you remove, and keep a changelog a person can read.
- **A published version can't be taken back.** Somebody has it the minute it is out. Know how
  the registry marks a bad version, and ship the fix as a new one.
- **Importing it does nothing.** No work at load time, no global state, no network, no
  output.
- **Your dependencies become your users' dependencies.** Have few, declare ranges honestly,
  and state which runtimes and versions are supported. Test that matrix in CI.
- **Everything public is typed and documented,** with examples that are compiled or run as
  tests so they can't rot.
- **Errors are part of the interface:** typed, documented, and never a bare string a caller
  has to parse.
- **Let the caller decide** what the library can't know: the logger, the clock, the
  transport, the retry policy. Offer safe defaults.
- **Say what is safe to share** between threads or concurrent tasks.
- **Check input at your boundary** even where "the caller should know better".
- **Mind the size:** what a user pays for importing one function, and what the hot paths
  cost. Keep a benchmark for them.

**Verify:** install the built package into a fresh project and use it the way the README
says, on the oldest and the newest supported version.
