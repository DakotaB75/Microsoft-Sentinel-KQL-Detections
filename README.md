![Microsoft Sentinel KQL Detections](docs/images/banner.svg)

[![Rule validation](https://img.shields.io/github/actions/workflow/status/DakotaB75/Microsoft-Sentinel-KQL-Detections/validate.yml?branch=main&label=Rule%20validation&style=flat)](https://github.com/DakotaB75/Microsoft-Sentinel-KQL-Detections/actions/workflows/validate.yml)
![Synthetic tests](https://img.shields.io/badge/Synthetic_tests-28_of_28-2E7D32?style=flat)
![MITRE ATT&CK](https://img.shields.io/badge/MITRE_ATT%26CK-8_techniques-C4314B?style=flat)
[![License: MIT](https://img.shields.io/badge/License-MIT-555555?style=flat)](LICENSE)

**Microsoft Sentinel rules that connect two steps of an attack, tested case by case.**

- Detections for Entra ID, Azure, Microsoft 365 and Copilot.
- One alert with context instead of two weak signals.
- An investigation and response guide for every rule.
- Documented [design decisions](docs/decisions.md), [tuning](docs/tuning.md) and [coverage gaps](docs/coverage.md).

> **Last updated:** 29 December 2026<br>
> **Tested in:** Azure Log Analytics, with synthetic events<br>
> **How this is measured:** [METHOD.md](METHOD.md)

🧭 **Not sure where to start?** Open the [interactive page](https://dakotab75.github.io/Microsoft-Sentinel-KQL-Detections/) (in Spanish) to see each attack, copy a query and follow the response steps. It also works offline.

> [!IMPORTANT]
> These rules have not run against real attack telemetry yet. Test and tune them in your own workspace before using them in production.

## Summary

| area | rules | attack cases detected | similar cases ignored |
| --- | :---: | :---: | :---: |
| Entra ID | 2 | 100% (4 of 4) | 100% (6 of 6) |
| Azure | 1 | 100% (2 of 2) | 100% (4 of 4) |
| Microsoft 365 | 1 | 100% (2 of 2) | 100% (4 of 4) |
| Copilot | 1 | 100% (2 of 2) | 100% (4 of 4) |
| **Total** | **5** | **100% (10 of 10)** | **100% (18 of 18)** |

## Detections

| # | detection | area | ATT&CK | schema | synthetic | live |
| :---: | --- | --- | --- | :---: | :---: | :---: |
| 1 | [Device code sign-in, then device registration](docs/device-code-registration.md) | Entra ID | [T1528](https://attack.mitre.org/techniques/T1528/), [T1098.005](https://attack.mitre.org/techniques/T1098/005/) | yes | yes | ? |
| 2 | [New application credential used from an unseen IP](docs/app-credential-new-ip.md) | Entra ID | [T1098.001](https://attack.mitre.org/techniques/T1098/001/) | yes | yes | ? |
| 3 | [Azure access elevated, then privileged role granted](docs/elevate-access-role.md) | Azure | [T1098.003](https://attack.mitre.org/techniques/T1098/003/) | yes | yes | ? |
| 4 | [Suspicious inbox rule created from a new IP](docs/new-ip-inbox-rule.md) | Microsoft 365 | [T1564.008](https://attack.mitre.org/techniques/T1564/008/), [T1114.003](https://attack.mitre.org/techniques/T1114/003/) | yes | yes | ? |
| 5 | [Labelled file read through Copilot, then shared externally](docs/copilot-read-then-share.md) | Copilot | [T1213.002](https://attack.mitre.org/techniques/T1213/002/), [T1567](https://attack.mitre.org/techniques/T1567/) | yes | yes | ? |

- **yes**: passed
- **?**: not tested yet
- **schema**: the query runs without errors on the real tables in Microsoft's demo workspace
- **synthetic**: the query returns exactly the expected rows
- **live**: the rule raised an incident for a simulated attack in Sentinel, following the [lab guide](docs/lab.md)

## Evidence

<details>
<summary><b>1. Device code</b>: 6 users, 2 alerts</summary>
<br>

Only `alice` and `bob` registered a device within an hour of a successful device code sign-in.

![Synthetic test results listing alice and bob](docs/images/device-code.png)
</details>

<details>
<summary><b>2. Application credential</b>: 4 applications, 2 alerts</summary>
<br>

`app1` used its new secret from a new IP. `app3` had no sign-in history, so it is flagged with `HasBaseline` false.

![Synthetic test results listing app1 and app3](docs/images/app-credential.png)
</details>

<details>
<summary><b>3. Elevated access</b>: 6 administrators, 2 alerts</summary>
<br>

`admin1` elevated and granted Owner. For `admin6` the role could not be read, so the analyst is asked to check it.

![Synthetic test results listing admin1 and admin6](docs/images/elevate-access.png)
</details>

<details>
<summary><b>4. Inbox rule</b>: 6 users, 2 alerts</summary>
<br>

From an IP new to them, `user1` forwarded email outside and `user2` hid it in RSS Feeds.

![Synthetic test results listing user1 and user2](docs/images/inbox-rule.png)
</details>

<details>
<summary><b>5. Copilot</b>: 6 users, 2 alerts</summary>
<br>

After Copilot read a labelled file, `user1` created an anonymous link to it and `user2` shared it with a guest.

![Synthetic test results listing two shared files](docs/images/copilot-share.png)
</details>

## Overview

### Requirements

| rule | data connector | tables |
| :---: | --- | --- |
| 1 | Microsoft Entra ID | `SigninLogs`, `AuditLogs` |
| 2 | Microsoft Entra ID | `AuditLogs`, `AADServicePrincipalSignInLogs` |
| 3 | Microsoft Entra ID, Azure Activity | `AuditLogs`, `AzureActivity` |
| 4 | Microsoft Entra ID, Microsoft 365 | `SigninLogs`, `OfficeActivity` |
| 5 | Microsoft Copilot, Microsoft 365 | `CopilotActivity`, `OfficeActivity` |

### Installation

[![Deploy to Azure](https://aka.ms/deploytoazurebutton)](https://portal.azure.com/#create/Microsoft.Template/uri/https%3A%2F%2Fraw.githubusercontent.com%2FDakotaB75%2FMicrosoft-Sentinel-KQL-Detections%2Fmain%2Fdeploy%2Fazuredeploy.json)

1. Connect the data sources for the rules. Service principal sign-in logs must be enabled separately.
2. Deploy [the template](deploy/azuredeploy.json) to the resource group of your Sentinel workspace. It creates the five rules **turned off**.
3. Follow the [tuning guide](docs/tuning.md), then turn them on one by one.

> [!NOTE]
> The template is generated from the rules and has not been deployed to a live workspace yet.

To install a single rule, copy its `query` from [`detections/`](detections/) and create a scheduled rule with the settings in the file.

### Usage

To see a rule work without a Sentinel workspace, open [Microsoft's Log Analytics demo](https://aka.ms/lademo) and paste, in this order:

1. A file from [`tests/synthetic/`](tests/synthetic/).
2. The `query` from the matching rule, directly below it.

The first line of the test file states the rows you should get.

> [!WARNING]
> Leave no blank line between the two parts. Log Analytics treats it as the end of the query.

## Learn more

- [Interactive page](https://dakotab75.github.io/Microsoft-Sentinel-KQL-Detections/), in Spanish: the rules, their tests and response checklists
- [Technical note](docs/nota-device-code.md), in Spanish: detecting device code abuse in Entra ID
- [Design decisions](docs/decisions.md): why the rules work this way, and what was rejected
- [Tuning guide](docs/tuning.md): from installed to trusted
- [Coverage and gaps](docs/coverage.md): what the rules do not see
- [METHOD.md](METHOD.md): how the results are measured, and what they do not prove
- [Lab guide](docs/lab.md): how to test the rules with a simulated attack in your own tenant
- [Detection guides](docs/): the attack, investigation, response and blind spots of each rule

## Roadmap

- [x] Entra ID and Azure detections
- [x] Microsoft 365 and Copilot detections
- [x] Query checks on every change, and one-step deployment
- [ ] **Next:** validation in a live Sentinel workspace

## Contribute

New contributors are welcome. Pick a [good first issue](https://github.com/DakotaB75/Microsoft-Sentinel-KQL-Detections/labels/good%20first%20issue) and read [CONTRIBUTING.md](CONTRIBUTING.md). You can run the tests without a Sentinel workspace.

Found a false positive or a missed case? [Open an issue](https://github.com/DakotaB75/Microsoft-Sentinel-KQL-Detections/issues) with the rule name and an example event. Remove real names, IPs and tenant IDs first.

## License

Released under the [MIT License](LICENSE).

---

*En español: reglas de Microsoft Sentinel que conectan dos pasos de un ataque. Cada una incluye la detección, la investigación y la respuesta.*
