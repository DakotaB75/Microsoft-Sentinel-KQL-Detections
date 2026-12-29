# Tuning guide

How to take a rule from installed to trusted in your organization.

## Before you turn a rule on

1. Run the query by hand in Sentinel **Logs**. It covers one run, so repeat it over a few days.
2. For each result, decide whether it is an attack, an approved action or a mistake in the rule.
3. Write down who confirmed it. Someone will ask later why an exception exists.

## Add an exception

Use a [watchlist](https://learn.microsoft.com/azure/sentinel/watchlists), not names typed into the query. It can be reviewed without editing the rule, and each entry can carry an owner and an expiry date.

This example skips approved secret rotation. Create a watchlist with the alias `ApprovedAppRotation` and the columns `AppId`, `Owner` and `Expires`, then add this to the application credential rule, before its `summarize` line:

```kusto
  | join kind=leftanti (
      _GetWatchlist('ApprovedAppRotation')
      | where todatetime(Expires) > now()
      | project AppId = tostring(AppId)
    ) on AppId
```

Keep exceptions narrow. Exclude one application or one approved process, never a whole IP range or every administrator.

## What to adjust first

| rule | usual noise | first adjustment |
| --- | --- | --- |
| Device code | Staff setting up a new computer | Restrict device code flow with Conditional Access, then alert on what is left |
| Application credential | Secret rotation from changing IPs | Watchlist of approved applications |
| Elevated access | Planned tenant setup | None. Check each alert against a change record |
| Inbox rule | Travel, home connections, VPN changes | Shorten `maxGap` before excluding users |
| Copilot | Approved work with partners | Watchlist of approved partner domains |

If you increase `maxGap`, increase `lookback` by the same amount, and `queryPeriod` if it is now shorter than `lookback`.

## Severity

All five rules start as **High**, because both steps happened. Lower a rule to **Medium** if most of its alerts turn out to be approved work after tuning, and record why.

## Review every three months

- Alerts opened, and how many were real
- Time from the second step to the incident
- Exceptions that expired or have no owner
- Whether the source tables still receive data. A rule with no data stays silent, and looks healthy.
