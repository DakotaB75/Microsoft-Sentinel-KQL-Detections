# Design decisions

Why the rules work the way they do, what was rejected, and what each choice costs.

## 1. Alert on two connected steps, not one

A device code sign-in, a new secret or an inbox rule is often legitimate on its own. Each rule requires a second step that gives the attacker something: lasting access, a privileged role or data leaving the organization.

- **Rejected:** one rule per step at low severity. It leaves the correlation to the analyst.
- **Cost:** an attacker who stops after the first step is not detected. Keep Microsoft's single-event rules for that.

## 2. Trigger when the second event arrives, not when it happened

Logs from different sources arrive with different delays. Each rule alerts in the run where the later of the two events was ingested, using `ingestion_time()`.

- **Rejected:** filtering both events by the last hour of `TimeGenerated`. It misses pairs that cross two runs. Widening that window instead repeats the same alert in several runs.
- **Cost:** the lookback has to cover the time between steps plus the delay. The table shows how much delay each rule tolerates when the steps are as far apart as allowed.

| rule | longest time between steps | lookback | delay tolerated |
| --- | :---: | :---: | :---: |
| Device code | 1h | 4h | 3h |
| Application credential | 24h | 26h | 2h |
| Elevated access | 24h | 26h | 2h |
| Inbox rule | 24h | 26h | 2h |
| Copilot | 2h | 4h | 2h |

## 3. Match the time window to the attack

An attacker who phishes a device code gains the most by registering a device right away, and an access token lasts one hour by default, so that window is one hour. A stolen application secret or mailbox can be used later, so those rules wait 24 hours.

- **Rejected:** one window for every rule. One hour misses slow attacks, and 24 hours adds unrelated device registrations.
- **Cost:** an attacker with a refresh token can wait and register the device later, and this rule will miss it. The windows are a judgement, not a measurement. Adjust `maxGap` with your own data, and `lookback` with it.

## 4. Use 14 days of history, and say when there is none

Two rules treat an IP address as new if it was not seen in the previous 14 days, the longest period a scheduled rule can query.

- **Rejected:** ignoring identities with no history. A dormant application that suddenly signs in is worth a look.
- **Cost:** new employees and new applications look suspicious. `HasBaseline` is `false` in those alerts, so the analyst can see it.

## 5. Show missing data instead of dropping it

If the role in an assignment cannot be read, the elevated access rule reports `Unknown - check the assignment`.

- **Rejected:** filtering those rows out, which hides an attack because of a logging problem.
- **Cost:** a few alerts need a manual check.

## 6. Install the rules turned off

The deployment template creates the rules disabled by default. A new rule should be run against past data and tuned before it opens incidents for a team.

- **Rejected:** enabling them on install.
- **Cost:** one more step, described in the [tuning guide](tuning.md).
