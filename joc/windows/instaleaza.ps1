# Instaleaza jocul pe acest calculator:
#   1. copiaza jocul in %LOCALAPPDATA%\SaniaFermecata\joc (merge si dupa ce scoti stick-ul USB)
#   2. pune pe Desktop o scurtatura cu iconita jocului
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'comun.ps1')

$sursa = Split-Path -Parent $PSScriptRoot
$destinatie = Join-Path $DosarDate 'joc'

Write-Host ''
Write-Host "Instalez jocul `"$NumeJoc`"..."
New-Item -ItemType Directory -Force -Path $destinatie | Out-Null
if ((Resolve-Path $sursa).Path -ne (Resolve-Path $destinatie).Path) {
    robocopy $sursa $destinatie /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "Copierea jocului a esuat (robocopy $LASTEXITCODE)." }
}

$browser = Gaseste-Browser
$desktop = [Environment]::GetFolderPath('Desktop')
$scurtatura = Join-Path $desktop "$NumeJoc.lnk"
$shell = New-Object -ComObject WScript.Shell
$lnk = $shell.CreateShortcut($scurtatura)
if ($browser) {
    $lnk.TargetPath = $browser
    $lnk.Arguments = Argumente-Joc $destinatie
} else {
    Write-Host 'Nu am gasit Microsoft Edge sau Google Chrome; scurtatura va deschide jocul in browserul implicit.'
    $lnk.TargetPath = Join-Path $destinatie 'index.html'
}
$lnk.WorkingDirectory = $destinatie
$lnk.IconLocation = (Join-Path $destinatie 'iconita\iconita.ico') + ',0'
$lnk.Description = 'Sania fermecata - joc de Craciun pentru copii'
$lnk.Save()

Write-Host ''
Write-Host "Gata! Pe Desktop a aparut iconita `"$NumeJoc`"."
Write-Host 'Jocul se inchide cu Alt + F4 sau din meniul pentru adulti (butonul rotund din coltul din dreapta-sus, tinut apasat 2 secunde).'
Write-Host ''
