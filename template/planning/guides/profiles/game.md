# Profile: games

What "robust, fast and safe" means for games and other real-time graphics. It adds to the
guides, it doesn't replace them.

- **The frame has a budget** (16.6 ms at 60 frames a second). Measure on the weakest
  hardware you support, and keep allocation out of the per-frame path.
- **Simulate on a fixed step and render on a variable one.** Where replays or networking
  need it, the simulation is deterministic and its randomness is seeded.
- **Assets have budgets too:** textures, audio, memory, loading time, size on disk. The
  pipeline that builds them is code in the repository.
- **Loading never freezes the screen.** It runs off the main thread and shows progress.
- **Saves are precious.** The format is versioned, every shipped version migrates, and a
  save is written to a temporary file and renamed so a crash can't corrupt it.
- **In multiplayer the server decides.** Nothing a client sends is trusted, and the game is
  tested with lag, jitter and lost packets.
- **Input can be remapped,** works with a controller and with keys, and the game offers the
  options people depend on: subtitles, colour-blind modes, hold or toggle.
- **Keep game rules apart from the engine** so they can be unit tested. Add an automated
  run through each scene, and capture performance in CI where that is possible.
- **Each platform has its own requirements** for certification. Track them as tasks.

**Verify:** play it. Say on what hardware, at what frame rate, and for how long.
