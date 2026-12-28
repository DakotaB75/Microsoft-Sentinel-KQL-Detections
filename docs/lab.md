# Lab guide

How to test each rule with a simulated attack in a real Sentinel workspace.

Use a tenant that belongs to you and holds no real users or data. Never run these steps in an employer's or client's tenant without written authorization.

## Setup

```mermaid
flowchart LR
  subgraph Lab tenant
    U[Test user] --> E[Entra ID]
    P[Test application] --> E
    G[Test Global Administrator] --> Z[Azure subscription]
    G --> E
  end
  E -->|Sign-in and audit logs| S[Microsoft Sentinel]
  Z -->|Activity log| S
  S --> I[Incident]
```

1. An Entra ID tenant with a P1 or P2 license, which sign-in logs need in order to reach Sentinel.
2. A subscription with a Log Analytics workspace and Sentinel enabled. Set a budget alert first, because log ingestion can cost money.
3. The Entra ID connector with `SigninLogs`, `AuditLogs` and `ServicePrincipalSignInLogs`, and the Azure Activity, Microsoft 365 and Microsoft Copilot connectors. The Copilot test also needs a Copilot license.
4. The five rules, created as scheduled rules with incident creation turned on.
5. A test user, a test application, and a test Global Administrator. Keep a separate emergency access account that you do not use in the tests.

## Run a test

1. Let the rules run for a day with normal activity, and note any alert. Those are false positives.
2. Follow **Simulate it** in the guide for the rule: [device code](device-code-registration.md), [app credential](app-credential-new-ip.md), [elevated access](elevate-access-role.md), [inbox rule](new-ip-inbox-rule.md) or [Copilot](copilot-read-then-share.md). Write down the UTC time of the second attack step.
3. Wait for the incident. Rules run every hour, and logs also take time to arrive.
4. Repeat with one similar action that should not alert, such as a device registration with no device code sign-in.
5. Undo every change listed in the guide.

## Evidence to publish

- The incident page, showing the rule name and the time it was created
- The query result with the matching events
- The time between the second attack step and the incident
- False positives seen, and any change made to the rule

Before publishing an image, crop or cover the tenant name, tenant and object IDs, email addresses, public IPs, and the account name in the portal header. Never show secrets or device codes.

## Results

| Detection | Attack step (UTC) | Incident (UTC) | Time to detect | False positives | Evidence |
| --- | --- | --- | --- | --- | --- |
| Device code | Pending | Pending | Pending | Pending | Pending |
| App credential | Pending | Pending | Pending | Pending | Pending |
| Elevated access | Pending | Pending | Pending | Pending | Pending |
| Inbox rule | Pending | Pending | Pending | Pending | Pending |
| Copilot | Pending | Pending | Pending | Pending | Pending |

A rule counts as validated in Sentinel only when its row is complete.
