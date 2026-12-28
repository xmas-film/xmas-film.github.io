param([switch]$Install)
$ErrorActionPreference = 'Stop'
try {
    $siteRoot = Split-Path -Parent $PSScriptRoot
    Set-Location -LiteralPath $siteRoot
    $nodeCommand = Get-Command node -ErrorAction SilentlyContinue
    $nodeCandidates = @(
        (Join-Path $env:USERPROFILE '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe'),
        (Join-Path $env:ProgramFiles 'nodejs/node.exe')
    )
    $nodePath = if ($nodeCommand) { $nodeCommand.Source } else { $nodeCandidates | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1 }
    if (-not $nodePath) { throw 'Install Node.js 24 LTS and run this check again.' }
    if ($Install) {
        & $nodePath 'scripts/install-preflight.cjs'
    } else {
        & $nodePath 'scripts/preflight.cjs'
    }
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} catch {
    Write-Error $_
    exit 1
}
