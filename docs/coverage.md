# Coverage and gaps

What these five rules see, and what they do not. Listing a technique means a rule detects one way of using it, not every way.

| tactic | technique | rule |
| --- | --- | --- |
| Credential Access | T1528 Steal Application Access Token | [Device code](device-code-registration.md) |
| Persistence | T1098.005 Device Registration | [Device code](device-code-registration.md) |
| Persistence, Privilege Escalation | T1098.001 Additional Cloud Credentials | [Application credential](app-credential-new-ip.md) |
| Persistence, Privilege Escalation | T1098.003 Additional Cloud Roles | [Elevated access](elevate-access-role.md) |
| Defense Evasion | T1564.008 Email Hiding Rules | [Inbox rule](new-ip-inbox-rule.md) |
| Collection | T1114.003 Email Forwarding Rule | [Inbox rule](new-ip-inbox-rule.md) |
| Collection | T1213.002 SharePoint | [Copilot](copilot-read-then-share.md) |
| Exfiltration | T1567 Exfiltration Over Web Service | [Copilot](copilot-read-then-share.md) |

## Not covered

| gap | why it matters | where to look |
| --- | --- | --- |
| The first phishing message | The rules start after the attacker gets in | Microsoft Defender for Office 365 |
| Consent to a malicious application | It gives access without a password or a new device | Microsoft's consent rules in Content hub |
| Actions inside virtual machines | These rules only read cloud logs | Microsoft Defender for Endpoint |
| Logging turned off | Without logs, every rule here is silent | Alerts on diagnostic setting changes |
| Stolen sessions in the inbox rule | A reused session may appear only in the non-interactive sign-in log, which that rule does not read yet | [Open issue](https://github.com/DakotaB75/Microsoft-Sentinel-KQL-Detections/issues) |
| Attackers using a known IP | Two rules depend on the address being new | Identity Protection risk detections |

## Next rule to write

**Logging turned off** comes first. Every other rule depends on those logs.
