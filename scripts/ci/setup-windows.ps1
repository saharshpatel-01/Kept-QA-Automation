# Prepare a GitHub-hosted Windows runner for NovaWindows automation of Kept Dev.
# Env: KEPT_WIN_INSTALLER_URL (required) - .exe or .msi of the Kept Dev build
#      KEPT_WIN_INSTALL_ARGS  (optional) - silent switches, default per installer type
#      WINDOWS_APP_PATH       (required) - full path of Kept.exe after install
$ErrorActionPreference = 'Stop'
if (-not $env:KEPT_WIN_INSTALLER_URL) { throw 'Set the KEPT_WIN_INSTALLER_URL secret' }
if (-not $env:WINDOWS_APP_PATH) { throw 'Set the KEPT_WIN_APP_PATH variable (path of Kept.exe after install)' }

$isMsi = $env:KEPT_WIN_INSTALLER_URL -match '\.msi(\?|$)'
$file = Join-Path $env:RUNNER_TEMP ($(if ($isMsi) { 'kept.msi' } else { 'kept-setup.exe' }))
Invoke-WebRequest -Uri $env:KEPT_WIN_INSTALLER_URL -OutFile $file -MaximumRetryCount 3

if ($isMsi) {
  $a = if ($env:KEPT_WIN_INSTALL_ARGS) { $env:KEPT_WIN_INSTALL_ARGS } else { '/qn /norestart' }
  $p = Start-Process msiexec.exe -ArgumentList "/i `"$file`" $a" -Wait -PassThru
} else {
  $a = if ($env:KEPT_WIN_INSTALL_ARGS) { $env:KEPT_WIN_INSTALL_ARGS } else { '/S' }
  $p = Start-Process $file -ArgumentList $a -Wait -PassThru
}
if ($p.ExitCode -ne 0) { throw "Installer exited with $($p.ExitCode)" }
if (-not (Test-Path $env:WINDOWS_APP_PATH)) { throw "Kept not found at $env:WINDOWS_APP_PATH after install" }
Write-Host "Kept installed at $env:WINDOWS_APP_PATH"
