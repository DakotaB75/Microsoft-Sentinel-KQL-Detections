# Newly added application credential used from an unseen IP

**ATT&CK:** T1098.001 Additional Cloud Credentials
**Rule:** [app-credential-new-ip.yaml](../detections/app-credential-new-ip.yaml)

## The attack

An attacker who controls an app owner or application administrator adds their own secret to an existing application. They then sign in as that application and inherit its permissions, with no user MFA involved.

## What this adds

Microsoft's rule for new credentials alerts when a credential is added. This one alerts when that same credential, matched by key ID, is used from an IP address that is new for the application.

## Simulate it (lab tenant only)

1. Pick a test app registration that already signs in from a known address.
2. Add a client secret under **Certificates & secrets**.
3. From a different public IP, sign in: `az login --service-principal -u <app-id> -p <secret> --tenant <tenant-id> --allow-no-subscriptions`
4. Delete the secret when finished.

## Investigate

- Is there a change record for the new credential?
- Is `InitiatorIP` normal for the person who added it?
- Which `Resources` were accessed, and what permissions does the app hold?
- `HasBaseline = false` means the app had no earlier sign-ins in the period, so every IP looks new.

## Respond

1. Remove the credential, identified by `KeyId`.
2. Disable sign-in for the service principal if use is confirmed malicious.
3. Contain the account that added it, and check it for other changes.
4. Review what the application accessed after `FirstUse`.

**Prevent:** use managed identities or workload identity federation, and restrict secrets with app management policies.

## False positives and blind spots

- Secret rotation in pipelines whose agents change IP address.
- Missed: credentials first used more than 24 hours after being added, or used from a known IP.
