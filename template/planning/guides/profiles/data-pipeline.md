# Profile: data and machine learning

What "robust, fast and safe" means for pipelines, analytics and model work. It adds to the
guides, it doesn't replace them.

- **Every step can be run again** for any day or partition and gives the same result.
  Backfills are normal work, not emergencies.
- **A schema is a contract.** Validate what comes in. A bad row is rejected or set aside
  where someone will see it, never dropped quietly. Changes to a schema are additive.
- **Check the data, not only the code:** row counts, nulls, duplicates, ranges, freshness,
  and a shift in distribution. Alert when a load is late or small.
- **Every output can say where it came from:** which inputs, which version of the code,
  which parameters. Pin dependencies and seeds so a result can be reproduced.
- **Personal data:** take the least, pseudonymise early, and make deletion and retention
  reach every copy downstream, including features, caches and training sets.
- **Know what a query costs before it runs** on real data. Partition, filter early, and
  prefer incremental loads over full ones.
- **Training and serving compute features the same way,** from the same code.
- **Evaluation sets are frozen and versioned.** Nothing from them leaks into training, and
  every run records its metrics next to the data and code versions that produced them.
- **A notebook is for exploring.** What runs on a schedule is code with tests on small
  fixtures.

**Verify:** run it on a sample shaped like real data and compare the totals with numbers
you already trust.
