![Microsoft Sentinel KQL Detections](docs/images/banner.svg)

![Microsoft Sentinel](https://img.shields.io/badge/Microsoft-Sentinel-0078D4?style=flat)
![Entra ID](https://img.shields.io/badge/Entra-ID-0078D4?style=flat)
![KQL](https://img.shields.io/badge/Language-KQL-12385C?style=flat)
![MITRE ATT&CK](https://img.shields.io/badge/MITRE_ATT%26CK-4_techniques-C4314B?style=flat)
![Synthetic tests](https://img.shields.io/badge/Synthetic_tests-16_of_16-2E7D32?style=flat)
[![Rule validation](https://img.shields.io/github/actions/workflow/status/DakotaB75/Microsoft-Sentinel-KQL-Detections/validate.yml?branch=main&label=Rule%20validation&style=flat)](https://github.com/DakotaB75/Microsoft-Sentinel-KQL-Detections/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-555555?style=flat)](LICENSE)

**Identity attacks rarely look dangerous one event at a time.** These Microsoft Sentinel rules connect two steps of an attack on Entra ID or Azure, so analysts get one alert with context instead of two weak signals.

Every rule is a complete package: the attack, the detection, the investigation and the response.

*En español: reglas de Microsoft Sentinel que conectan dos pasos de un ataque a la identidad. Cada una incluye el ataque, la detección, la investigación y la respuesta.*

## Results

| 3 | 4 | 6 of 6 | 0 of 10 |
| :---: | :---: | :---: | :---: |
| detection rules | ATT&CK techniques | attack cases detected | benign or incomplete cases alerted |

Measured in Azure Log Analytics with 16 synthetic cases. [See the evidence](#evidence).

## Detections

| Detection | Why it matters | ATT&CK |
| --- | --- | --- |
| [**Device code sign-in, then device registration**](docs/device-code-registration.md) | A phished code can become lasting access through a new device | [T1528](https://attack.mitre.org/techniques/T1528/), [T1098.005](https://attack.mitre.org/techniques/T1098/005/) |
| [**New application credential used from an unseen IP**](docs/app-credential-new-ip.md) | An attacker's secret on a trusted application bypasses user MFA | [T1098.001](https://attack.mitre.org/techniques/T1098/001/) |
| [**Azure access elevated, then privileged role granted**](docs/elevate-access-role.md) | Control of Entra ID becomes control of every Azure subscription | [T1098.003](https://attack.mitre.org/techniques/T1098/003/) |

## How it works

```mermaid
flowchart LR
  A[Entra ID logs] --> S[Microsoft Sentinel]
  B[Azure Activity] --> S
  S --> C[Rule links two attack steps]
  C --> D[Incident]
  D --> E[Investigate]
  E --> F[Respond]
```

## Evidence

Results from Azure Log Analytics, using synthetic events. Each rule had to find the attack and ignore events that look similar.

### Device code

Six users, two real matches. Only `alice` and `bob` registered a device within an hour of a successful device code sign-in.

![Synthetic test results listing alice and bob](docs/images/device-code.png)

### Application credential

`app1` used its new secret from a new IP. `app3` had no sign-in history, so the rule flags it with `HasBaseline` false.

![Synthetic test results listing app1 and app3](docs/images/app-credential.png)

### Elevated access

`admin1` elevated and granted Owner. For `admin6` the role could not be read, so the rule asks the analyst to check it instead of hiding it.

![Synthetic test results listing admin1 and admin6](docs/images/elevate-access.png)

## Deploy a rule

1. Connect the Microsoft Entra ID and Azure Activity data connectors. Service principal sign-in logs must be enabled separately.
2. Copy the `query` from a file in [`detections/`](detections/) and run it in Sentinel **Logs**.
3. Review the results for your environment, then create a scheduled rule using the frequency, period and entity mappings in the file.

## Reproduce the tests

Open Log Analytics, paste a file from [`tests/synthetic/`](tests/synthetic/), and paste the matching rule's `query` directly below it. Leave no blank line between them, because Log Analytics treats it as the end of a query. The first line of each file states the expected rows.

To check rule structure and documentation, run `./tests/Test-Rules.ps1`.

## Roadmap

- [x] Three correlated detections with investigation and response guides
- [x] Validation with synthetic events
- [ ] **Next milestone:** validation in a live Sentinel workspace, following the [lab guide](docs/lab.md)
- [ ] Detections for Microsoft 365 and Copilot

The rules have not run against real attack telemetry yet. Test and tune them before using them in production.
