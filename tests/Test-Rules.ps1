# Checks the structure of every rule. Does not parse or run the KQL.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$errors = @()
$ids = @{}
$rules = @(Get-ChildItem (Join-Path $root 'detections') -Filter *.yaml)
if ($rules.Count -eq 0) { $errors += 'No rules found' }
$readme = Get-Content (Join-Path $root 'README.md') -Raw

foreach ($rule in $rules) {
    $text = Get-Content $rule.FullName -Raw
    $name = $rule.BaseName
    foreach ($key in 'id','name','description','severity','requiredDataConnectors','queryFrequency','queryPeriod','triggerOperator','triggerThreshold','tactics','relevantTechniques','query','entityMappings','version','kind') {
        if ($text -notmatch "(?m)^${key}:") { $errors += "${name}: missing $key" }
    }
    if ($text -match "`t") { $errors += "${name}: contains tabs" }

    $id = [regex]::Match($text, '(?m)^id: (\S+)').Groups[1].Value
    $guid = [guid]::Empty
    if (-not [guid]::TryParse($id, [ref]$guid)) { $errors += "${name}: id is not a GUID" }
    elseif ($ids.ContainsKey($id)) { $errors += "${name}: duplicate id" }
    $ids[$id] = $true

    $query = [regex]::Match($text, '(?ms)^query: \|\r?\n(.*?)^entityMappings:').Groups[1].Value
    foreach ($pair in @('()', '[]', '{}')) {
        $open = $query.Split($pair[0]).Count
        $close = $query.Split($pair[1]).Count
        if ($open -ne $close) { $errors += "${name}: unbalanced $pair in query" }
    }
    foreach ($m in [regex]::Matches($text, 'columnName: (\w+)')) {
        $column = $m.Groups[1].Value
        if ($query -notmatch "\b$column\b") { $errors += "${name}: mapped column $column is not in the query" }
    }
    foreach ($m in [regex]::Matches($text, '(?m)^      - (\w+)\r?$')) {
        $table = $m.Groups[1].Value
        if ($query -notmatch "\b$table\b") { $errors += "${name}: table $table is not in the query" }
    }

    $doc = Join-Path $root "docs/$name.md"
    if (-not (Test-Path $doc)) { $errors += "${name}: missing documentation" }
    else {
        $docText = Get-Content $doc -Raw
        foreach ($m in [regex]::Matches($text, '(?m)^  - (T\d{4}(\.\d{3})?)')) {
            $technique = $m.Groups[1].Value
            if (-not $docText.Contains($technique)) { $errors += "${name}: $technique is not in the documentation" }
        }
    }
    if (-not $readme.Contains("docs/$name.md")) { $errors += "${name}: not listed in README" }
}

if ($errors.Count -gt 0) { $errors | ForEach-Object { Write-Output "FAIL $_" }; exit 1 }
Write-Output "OK: $($rules.Count) rules"
