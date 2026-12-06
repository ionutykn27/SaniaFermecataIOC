# Porneste jocul direct din acest dosar, fara instalare.
. (Join-Path $PSScriptRoot 'comun.ps1')

$dosarJoc = Split-Path -Parent $PSScriptRoot
$browser = Gaseste-Browser
if ($browser) {
    Start-Process -FilePath $browser -ArgumentList (Argumente-Joc $dosarJoc)
} else {
    # fara Edge sau Chrome: deschidem jocul in browserul implicit
    Start-Process (Join-Path $dosarJoc 'index.html')
}
