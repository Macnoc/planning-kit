# Profile: web front end

What "robust, fast and safe" means for pages and apps that run in a browser. It adds to the
guides, it doesn't replace them.

- **Semantic HTML first.** Every control has a label, everything works from the keyboard,
  focus is visible, contrast meets WCAG AA, and motion respects `prefers-reduced-motion`.
- **Every view that loads has four states:** loading, empty, error and loaded. Build all four.
- **The URL holds what can be linked to.** A reload or a shared link shows the same thing.
- **Render on the server or at build time by default.** Ship the least script that does the
  job, and push interactivity to the leaves.
- **Measure what users feel:** largest paint, response to input, layout shift. Set a budget
  for script and image weight, and check it in CI where that is possible.
- **Never trust the client.** Validation in the browser is for comfort. The server checks
  again.
- **No secret in anything shipped.** A content security policy without inline script,
  output escaped by default, cookies marked HttpOnly, Secure and SameSite.
- **A third-party script, font host, tracker or embed is a decision** with a record, because
  it gets your users' data and can change what your page does.
- **Text is translatable:** no sentences built by joining strings, and dates, numbers and
  plurals go through the platform's locale functions.
- **Forms keep what was typed** when something fails, and say what is wrong next to the field.

**Verify:** open it in a browser at a narrow phone width and a wide desktop one. Scroll the
whole page, check that nothing scrolls sideways, tab through it, and read the console.
