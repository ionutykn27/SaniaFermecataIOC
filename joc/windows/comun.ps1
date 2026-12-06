# Functii comune pentru pornirea si instalarea jocului pe Windows.
# (Mesajele sunt scrise fara diacritice ca sa se afiseze corect in orice consola.)

$NumeJoc = 'Sania fermecata'
$DosarDate = Join-Path $env:LOCALAPPDATA 'SaniaFermecata'

function Gaseste-Browser {
    $cai = @(
        "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
        "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
        "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
        "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
        "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
    )
    foreach ($c in $cai) {
        if ($c -and (Test-Path $c)) { return $c }
    }
    return $null
}

# Argumentele cu care browserul devine "aplicatie": fereastra fara bare, pe tot ecranul,
# cu profil separat (nu atinge profilul obisnuit al utilizatorului) si cu sunetul permis.
function Argumente-Joc([string]$dosarJoc) {
    $index = Join-Path $dosarJoc 'index.html'
    $url = ([System.Uri]$index).AbsoluteUri
    $profil = Join-Path $DosarDate 'profil'
    return @(
        "--app=`"$url`"",
        '--start-fullscreen',
        "--user-data-dir=`"$profil`"",
        '--no-first-run',
        '--no-default-browser-check',
        '--autoplay-policy=no-user-gesture-required',
        '--disable-pinch',
        '--overscroll-history-navigation=0',
        '--disable-features=Translate,TranslateUI',
        '--disable-session-crashed-bubble'
    ) -join ' '
}
