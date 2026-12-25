# Profile: mobile apps

What "robust, fast and safe" means for iOS and Android apps. It adds to the guides, it
doesn't replace them.

- **Bad networks are normal.** Queue what the user did, retry it, show what is pending, and
  never lose what was typed.
- **The app can be killed at any moment** and must come back where the user was. Test
  process death, rotation, low memory and a cold start from a notification or a link.
- **Ask for a permission at the moment it is needed,** explain why, and keep working when
  the answer is no.
- **Secrets and tokens go in the Keychain or the Keystore.** Not in preferences, files or
  the bundle.
- **Old versions stay installed for years.** The API has to keep serving them, the local
  database migrates from every version that ever shipped, and there is a way to tell an old
  app it must update.
- **Store review takes days and can say no.** Risky features ship behind a switch the
  server controls, releases roll out in stages, and the privacy declarations match what the
  app and its SDKs really do.
- **Budgets:** cold start, dropped frames while scrolling, memory on the smallest supported
  device, battery and data use in the background. Long lists are virtualised, images are
  sized for the screen.
- **Accessibility:** the system's text size, the screen readers (VoiceOver, TalkBack), touch
  targets of a usable size, contrast, and no meaning carried by colour alone.
- **Push tokens change** and payloads may be seen by others, so nothing secret goes in a
  notification. Links into the app are validated like any other input.

**Verify:** on a real device, on both platforms if both ship. Say plainly when it was only
tried on a simulator or an emulator.
