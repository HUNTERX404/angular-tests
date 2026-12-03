$ErrorActionPreference = 'Stop'
$taskRoot = $PSScriptRoot
$taskRuntime = Join-Path $taskRoot '.diwan\runtime.json'
$taskScript = [System.IO.Path]::GetFullPath((Join-Path $taskRoot 'scripts\serve-demos.mjs'))
if (-not (Test-Path -LiteralPath $taskRuntime)) {
    Write-Output 'No background Diwan server is recorded. For a terminal server, use Ctrl+C.'
    exit 0
}
$taskState = Get-Content -LiteralPath $taskRuntime -Raw | ConvertFrom-Json
$taskProcess = Get-CimInstance Win32_Process -Filter "ProcessId=$($taskState.pid)" -ErrorAction SilentlyContinue
if ($taskProcess -and $taskProcess.CommandLine.Contains($taskScript)) {
    Stop-Process -Id $taskProcess.ProcessId
    Remove-Item -LiteralPath $taskRuntime
    Write-Output 'Stopped the recorded local Diwan server.'
} else {
    Write-Output 'The recorded process is no longer the Diwan server. No process was stopped.'
}
