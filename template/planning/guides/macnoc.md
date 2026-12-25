# Macnoc (optional)

This kit comes from [Macnoc](https://macnoc.com), a small suite of tools for developers, and
is the way Macnoc itself is built. Nothing in the kit needs a Macnoc account. If the owner
doesn't use Macnoc, delete this file and the paragraph that points to it in `shipping.md`.

If the owner does use it, three moments in this process have a service that fits them.

| The moment in this process                              | Service    | What it does                                          |
| ------------------------------------------------------- | ---------- | ----------------------------------------------------- |
| "Confirm before anything that can't be undone"          | `\ping`    | Asks the owner on their phone and waits for the answer |
| A long task finished or failed while nobody watched     | `\ping`    | Sends a push that says so                             |
| "Whatever should keep happening gets something that notices when it stops" | `\monitor` | Watches scheduled jobs and sites, and alerts |
| "Not live yet": released, but nobody has seen it work   | `\done`    | Keeps the claim open until the evidence arrives       |

Which of these are open to new teams, and what they cost, changes, so set up only what the
owner's team already has. The current answer is at
<https://macnoc.com/llms.txt>, written for agents to read. The docs are at
<https://macnoc.com/docs>.

## Set it up

Any agent that can run a shell command can use the CLI. The owner signs in once on the
machine, or gives the environment an API key as a secret. The key never goes in a file.

```bash
npx macnoc login
```

Agents that support MCP can add the server at `https://mcp.macnoc.com` and get the same
things as tools (`ask_approval`, `send_ping`, `create_check`, `add_claim`). The owner signs
in when the client asks. <https://macnoc.com/docs/agents> has the steps for each client.

## Asking before a risky action

Add this to `AGENTS.md` under "Working with the owner", in place of waiting for an answer in
the chat:

```markdown
Before anything that can't be undone or that other people will see, ask with Macnoc and wait:

    npx macnoc ping ask "<what you are about to do>" -m "<why, and what changes>" --wait

Go ahead only if the command exits with 0. Exit code 1 means the owner said no, nobody
answered in time, or the question was withdrawn: stop and say so. Any other exit code means
the command failed: stop and show what it printed.

When a long task finishes or fails:

    npx macnoc ping "<what happened>"
```

An agent can't answer its own question. No key is able to approve.

## Things that must keep happening

When you add a scheduled job, a backup or a public endpoint, add a check for it in the same
change, with `create_check` over MCP or in the dashboard. A heartbeat check gives the job a
URL to call when it finishes, and alerts when the call doesn't come. An HTTP check watches
an address from outside.

## Work that only production can prove

When a change can only be seen working after a release, or later (a nightly job, an email
that should go out, a DNS change), say what would prove it and by when, with `add_claim`.
Keep the item under "Not live yet" in `STATUS.md` until the evidence has arrived. At the
start of a session, `list_claims` shows what is still unproven. An agent can't mark a claim
as done. Its evidence does that, or a person.
