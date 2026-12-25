# Profile: back end and APIs

What "robust, fast and safe" means for services, APIs and background jobs. It adds to the
guides, it doesn't replace them.

- **The contract comes first.** The schema (OpenAPI, protobuf, GraphQL) is generated from
  the code or checked against it, and public changes are additive. Removing or renaming is a
  new version.
- **Every route does the same six things:** authenticates, authorises against the caller's
  own tenant, validates input, limits rate, sets a timeout, and returns errors in one shape.
- **Writes can be retried.** Give them idempotency keys. A handler that runs twice must
  leave the same result as one that ran once.
- **Lists are paged** with a cursor from the first version, and a page has a maximum size.
- **The database:** migrations stay compatible with the code that is running during the
  release, multi-step writes are in a transaction, every query that runs often has an index,
  and there is no query in a loop.
- **Queues deliver at least once,** so handlers are idempotent, retries back off, and a
  message that keeps failing ends up somewhere a person will see it.
- **Calls out** have timeouts, bounded retries and a plan for when the other side is down.
  Webhooks coming in are verified by signature and guarded against replay.
- **Config is validated at start-up.** A missing setting stops the process with a clear
  message instead of failing on the first request that needs it.
- **Observability is part of the feature:** structured logs with a request id and no
  personal data, counts of requests, errors and duration, a health check that tells "alive"
  from "ready".
- **Shut down gracefully:** stop taking work, finish what is running, then exit.

**Verify:** call the endpoint for real, not only through its unit tests. Try it with another
tenant's id, with the same request twice, and with the dependency it calls switched off.
