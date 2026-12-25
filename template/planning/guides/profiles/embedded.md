# Profile: embedded and firmware

What "robust, fast and safe" means for code that runs on a device. It adds to the guides,
it doesn't replace them.

- **Resources are fixed.** Know the budgets for RAM, flash, stack and timing, write them in
  the spec, and check image size and stack use in CI.
- **No dynamic allocation after start-up,** or only from bounded pools. No recursion
  without a proven bound, no loop that can't end.
- **Interrupt handlers are short.** State shared with them is protected and marked, and
  priorities are written down.
- **Hardware fails.** Every bus transaction has a timeout. The watchdog is fed only from a
  place that proves the system is healthy. Power can go at any instant, also in the middle
  of a write.
- **An update can never brick a device.** Images are signed, there is a second slot or a
  way to roll back, and a failed update boots the old image.
- **In production the debug port is locked,** keys are unique for each device, and no
  secret is shared by every unit in the field.
- **Be exact about data:** fixed-width integer types, units in names or types, and byte
  order stated wherever bytes cross a wire.
- **Compiler warnings are errors** and static analysis runs on every change, with the rule
  set the project chose.
- **Test on the host first** with fakes for the hardware layer, then with hardware in the
  loop for the drivers.

**Verify:** on the real board. Say which revision, and measure current and timing when the
change could move them.
