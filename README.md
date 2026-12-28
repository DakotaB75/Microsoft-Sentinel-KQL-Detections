# Microsoft Sentinel KQL Detections

Sentinel analytics rules for Entra ID and Azure that link two steps of an attack, instead of alerting on each event alone. Each rule comes with a way to simulate it, investigate it and respond.

*En español: reglas de Microsoft Sentinel que correlacionan dos pasos de un ataque, cada una con su simulación, investigación y respuesta.*

## Detections

| Detection | ATT&CK | Data | Synthetic test | Lab tested |
| --- | --- | --- | --- | --- |
| [Device code sign-in followed by device registration](docs/device-code-registration.md) | T1528, T1098.005 | SigninLogs, AuditLogs | Pass | Not yet |
| [Newly added application credential used from an unseen IP](docs/app-credential-new-ip.md) | T1098.001 | AuditLogs, AADServicePrincipalSignInLogs | Pass | Not yet |
| [Azure access elevated, then privileged role granted](docs/elevate-access-role.md) | T1098.003 | AuditLogs, AzureActivity | Pass | Not yet |

**Synthetic test** means the query ran in Azure Log Analytics against made-up events and returned only the expected ones. **Lab tested** means the simulated attack triggered the rule in a real Sentinel workspace. Until a rule is lab tested, treat it as experimental.

## How it works

```mermaid
flowchart LR
  A[Entra ID logs] --> S[Microsoft Sentinel]
  B[Azure Activity] --> S
  S --> C[Rule links two attack steps]
  C --> D[Incident]
  D --> E[Investigation and response guide]
```

## Use a rule

1. Connect the Microsoft Entra ID and Azure Activity data connectors. Service principal sign-in logs must be enabled separately.
2. Copy the `query` from a file in `detections/` and run it in Sentinel **Logs**.
3. Check the results for false positives, then create a scheduled rule using the frequency, period and entity mappings in the file.

## Check the files

```powershell
./tests/Test-Rules.ps1
```

This checks rule structure and documentation. It does not run the KQL.

To repeat a synthetic test, open Log Analytics, paste the matching file from `tests/synthetic/`, paste the rule's `query` below it, and run both together. The first line of each file states the expected rows.
