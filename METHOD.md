# Method

How the results in the [README](README.md) are measured.

## Verdicts

| column | what is checked | where |
| --- | --- | --- |
| schema | The rule's query runs without errors on the real tables | Microsoft's public Log Analytics demo |
| synthetic | The query returns exactly the expected rows | Microsoft's public Log Analytics demo |
| live | A simulated attack raises an incident | A Sentinel lab workspace, using the [lab guide](docs/lab.md) |

When a rule changes, its schema and synthetic verdicts go back to `?` until it is run again.

The schema check returned no rows for any rule. It shows that the tables and columns exist, not that the rule finds attacks.

## Synthetic cases

Each file in [`tests/synthetic/`](tests/synthetic/) creates invented events in tables with the same names as the real ones. The rule's query runs on them unchanged.

| rule | cases | must alert | must stay silent |
| --- | :---: | :---: | --- |
| Device code | 6 | 2 | Normal sign-in, registration before the sign-in, too much time between steps, failed sign-in |
| Application credential | 4 | 2 | New secret from a known IP, old secret from a new IP |
| Elevated access | 6 | 2 | Low-privilege role, no elevation, failed assignment, assignment before the elevation |
| Inbox rule | 6 | 2 | Known IP, harmless folder, rule created from a different IP, rule created before the sign-in |
| Copilot | 6 | 2 | File without a label, different file, internal sharing, sharing before the Copilot read |

## Automatic checks

On every push, GitHub Actions runs [`Test-Rules.ps1`](tests/Test-Rules.ps1), which checks the structure of each rule and that its guide exists. [`check-queries.mjs`](tests/check-queries.mjs) then parses every query with Microsoft's Kusto language service, against the table columns that Microsoft documents. It finds syntax errors, unknown columns and entities mapped to columns that the query does not return.

Neither check runs the queries. The synthetic cases are run by hand.

## Limits

- Synthetic events follow Microsoft's documented formats, but real logs can differ.
- The cases were written together with the rules, so they do not measure the false positive rate in a real organization.
- All events and accounts in the tests are invented.
