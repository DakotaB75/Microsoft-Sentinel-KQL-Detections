# Suspicious inbox rule created from an IP new to the user

**ATT&CK:** T1564.008 Email Hiding Rules, T1114.003 Email Forwarding Rule
**Rule:** [new-ip-inbox-rule.yaml](../detections/new-ip-inbox-rule.yaml)

## The attack

After taking over a mailbox, an attacker creates a rule that forwards email outside, or that moves or deletes replies so the owner does not notice a fraud in progress.

## What this adds

Microsoft's rules look at the inbox rule itself, or at forwarding after a sign-in from a new location. This one covers hiding as well as forwarding, and requires the sign-in and the inbox rule to share the same user and the same IP address, new to that user.

## Simulate it (lab tenant only)

1. Use a test user with several days of sign-ins from one address.
2. From a different public IP, sign in to Outlook on the web with that user.
3. Create an inbox rule that moves messages with the subject `lab-test` to **RSS Feeds**.
4. Delete the rule when finished.

## Investigate

- Did the user create the rule? Ask through a separate channel, not by email.
- Where does `ForwardsTo` point, and which messages does the rule match (`Settings`)?
- What else did this user do from `IP`?
- `HasBaseline = false` means the user had no earlier sign-ins in the period, so every IP looks new.

## Respond

1. Disable the account and revoke its sessions.
2. Export the inbox rule as evidence, then remove it.
3. Reset credentials and review authentication methods and application consents.
4. Review messages sent and received since `SignInTime`, and warn contacts if fraud was attempted.

**Prevent:** block automatic external forwarding in the outbound spam policy, and require phishing-resistant MFA.

## False positives and blind spots

- Travel, a new home connection, or a VPN change on the same day a user organizes their mail.
- Missed: rules created from an IP seen before, sign-ins that appear only in the non-interactive log, and rules that hide mail in a folder with an ordinary name.
