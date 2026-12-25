# Profile: infrastructure

What "robust, fast and safe" means for infrastructure as code, pipelines and operations. It
adds to the guides, it doesn't replace them.

- **Everything is in code and reviewed.** A change made by hand in a console is drift, and
  it is written back into code or undone.
- **Plan before you apply, and read the plan.** Anything that replaces or destroys a
  resource needs the owner's yes.
- **State is remote, locked and backed up.** Nobody edits it by hand.
- **Least privilege:** no wildcard permissions, short-lived credentials, a separate account
  or project for each environment.
- **Closed by default.** Nothing is public by accident, and data is encrypted in transit
  and at rest.
- **Secrets live in a secret manager** and are rotated. They are not in state files,
  variable files or pipeline logs.
- **A backup counts once it has been restored.** Write down how much data may be lost and
  how long recovery may take, then practise it.
- **Roll out gradually,** watch health while you do, and go back by itself when it fails.
- **Know what a change costs each month.** Tag resources and set an alert on spend.
- **Monitoring comes with the change.** An alert has an owner and says what to do.

**Verify:** the plan shows only what you meant to change. After applying, check from the
outside that the thing still works.
