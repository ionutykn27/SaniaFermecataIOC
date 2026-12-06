# Sterge scurtatura de pe Desktop si copia instalata a jocului.
. (Join-Path $PSScriptRoot 'comun.ps1')

$scurtatura = Join-Path ([Environment]::GetFolderPath('Desktop')) "$NumeJoc.lnk"
if (Test-Path $scurtatura) { Remove-Item $scurtatura -Force }

# stergem doar dosarul creat de instalare, si doar daca nu rulam chiar din el
$aici = (Resolve-Path (Split-Path -Parent $PSScriptRoot)).Path
if ((Test-Path $DosarDate) -and (-not $aici.StartsWith((Resolve-Path $DosarDate).Path))) {
    Remove-Item $DosarDate -Recurse -Force
}
Write-Host "Jocul `"$NumeJoc`" a fost dezinstalat."
