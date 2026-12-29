# Contributing

Contributions of any size are welcome if they make a rule, a test or a guide more useful. You do not need a Sentinel workspace: the tests run in [Microsoft's Log Analytics demo](https://aka.ms/lademo), which needs an account that can sign in to the Azure portal.

## Pick something

- [Good first issues](https://github.com/DakotaB75/Microsoft-Sentinel-KQL-Detections/labels/good%20first%20issue) are small and explain what done looks like.
- [Help wanted](https://github.com/DakotaB75/Microsoft-Sentinel-KQL-Detections/labels/help%20wanted) needs more time or a lab.
- For a new rule, open an issue first and describe the two attack steps it connects.

Comment on the issue before you start, so two people do not do the same work.

## Change a rule or a test

1. Fork the repository and create a branch.
2. Edit the rule in `detections/`, its events in `tests/synthetic/` or its guide in `docs/`. All three share the same file name.
3. Run the test as described in [Usage](README.md#usage). Update the `// Expected:` line if the result should change.
4. Run `npm install`, `npm test` and `./tests/Test-Rules.ps1`. You need Node.js 24 and PowerShell 7.
5. If you changed a rule or a test, run `npm run build` to rebuild the template and the web page.
6. Open a pull request with the rows the query returned.

## Keep data out

Use invented events only. Use `lab.test` accounts and documentation IP addresses such as `203.0.113.9`. Never include real names, email addresses, tenant IDs, IPs or secrets, in files or in screenshots.
