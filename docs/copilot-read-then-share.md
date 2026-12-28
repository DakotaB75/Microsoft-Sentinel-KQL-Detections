# Labelled file read through Copilot then shared externally

**ATT&CK:** T1213.002 Sharepoint, T1567 Exfiltration Over Web Service
**Rule:** [copilot-read-then-share.yaml](../detections/copilot-read-then-share.yaml)

## The attack

Copilot can find and summarize anything a user has access to. An insider, or an attacker using a stolen account, can ask it where the sensitive files are and then share one through an anonymous link or with a guest.

## What this adds

Microsoft's Copilot queries cover unusual volumes of labelled files, use after a risky sign-in, and prompt injection. This one follows a single labelled file from the Copilot interaction to its external sharing.

## Simulate it (lab tenant only)

1. As a test user with a Copilot license, create a document with invented content and apply a sensitivity label that allows sharing.
2. Ask Copilot to summarize the document.
3. Within two hours, create an **Anyone** link to it.
4. Remove the link when finished.

## Investigate

- Was there a business reason to share the file outside?
- What does the label in `Labels` mean, and does policy allow sharing it?
- Who opened the link after `ShareTime`?
- Which other files did Copilot read for this user that day?

## Respond

1. Remove the link or the guest's access.
2. If the user did not do it, disable the account and revoke its sessions.
3. If they did, follow the insider risk process with the data owner.
4. Record what was exposed, and for how long.

**Prevent:** use Microsoft Purview data loss prevention to block external sharing of sensitive labels, and disable **Anyone** links where they are not needed.

## False positives and blind spots

- Approved collaboration with clients or partners.
- Missed: files with no label, files that were downloaded, copied or renamed before sharing, and text copied from a Copilot answer.
- Matching depends on the file URL that Copilot records, which can vary by application.
