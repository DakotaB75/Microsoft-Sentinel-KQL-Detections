# Device code sign-in followed by device registration

**ATT&CK:** T1528 Steal Application Access Token, T1098.005 Device Registration
**Rule:** [device-code-registration.yaml](../detections/device-code-registration.yaml)

## The attack

The attacker starts a device code flow and sends the code to the victim, who enters it on the real Microsoft sign-in page and passes MFA. The attacker receives the tokens. Registering a device then gives them access that outlasts the stolen token.

## Simulate it (lab tenant only)

1. With a test user, run `az login --use-device-code` and finish the sign-in.
2. Within an hour, register a test VM with the same user: **Settings > Accounts > Access work or school > Connect**.
3. Wait for both logs to arrive, then run the query.

This reproduces the two log events, not the phishing.

## Investigate

- Did the user start the device code sign-in? Ask through a separate channel.
- Is `SignInIP` normal for this user?
- Is the registered device known to the organization?

## Respond

1. Revoke the user's sessions.
2. Disable the registered device, then delete it once evidence is saved.
3. Reset the user's credentials and review their authentication methods.

**Prevent:** block device code flow with a Conditional Access authentication flows policy, except where it is needed.

## False positives and blind spots

- Staff who set up a new device and use CLI tools within the same hour.
- Missed: registration more than one hour after the sign-in, or token theft with no device registration.
