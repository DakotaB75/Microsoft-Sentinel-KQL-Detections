# Global Administrator elevated Azure access then granted a privileged role

**ATT&CK:** T1098.003 Additional Cloud Roles
**Rule:** [elevate-access-role.yaml](../detections/elevate-access-role.yaml)

## The attack

A Global Administrator has no Azure subscription access by default, but can grant themselves User Access Administrator at root scope. An attacker with that account can then assign Owner to any identity, on any subscription.

## Simulate it (lab tenant only)

1. As a test Global Administrator, open **Entra ID > Properties** and turn on **Access management for Azure resources**.
2. Assign Contributor to a test user on an empty resource group.
3. Remove the assignment and turn the setting off again. It does not expire by itself.

## Investigate

- Was there an approved reason to elevate?
- Who received access (`GrantedTo`), and at what scope (`Assignments`)?
- Do `ElevationIP` and `AssignmentIP` match, and are they expected?

## Respond

1. Remove the new role assignments.
2. Remove the root-scope User Access Administrator assignment.
3. Revoke the administrator's sessions and reset their credentials.
4. Review Azure activity by both identities since `ElevationTime`.

**Prevent:** use Privileged Identity Management with approval for Global Administrator, and require phishing-resistant MFA.

## False positives and blind spots

- Planned tenant setup or subscription recovery.
- The Entra audit entry for elevation was in preview when this was written (December 2026), so its text may change.
- Missed: assignments in subscriptions whose Activity Log is not sent to Sentinel, and custom roles.
