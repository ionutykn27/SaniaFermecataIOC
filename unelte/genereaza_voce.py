"""Generează fișierele de narațiune (joc/audio/voce/<id>.mp3) din joc/js/texte.js.

Folosește vocile neurale românești Microsoft prin pachetul edge-tts, deci are nevoie
de internet DOAR la generare. Jocul în sine redă fișierele mp3 locale, fără internet.

    python -m pip install edge-tts
    python unelte/genereaza_voce.py            # generează doar fișierele care lipsesc
    python unelte/genereaza_voce.py --tot      # regenerează tot
    python unelte/genereaza_voce.py p1 t3      # regenerează doar id-urile date
"""
import asyncio
import json
import pathlib
import subprocess
import sys

import edge_tts

RADACINA = pathlib.Path(__file__).resolve().parent.parent
TEXTE_JS = RADACINA / "joc" / "js" / "texte.js"
IESIRE = RADACINA / "joc" / "audio" / "voce"

# Vocile personajelor: (voce, viteză, înălțime)
VOCI = {
    "fulg": ("ro-RO-AlinaNeural", "-8%", "+12Hz"),
    "mos": ("ro-RO-EmilNeural", "-14%", "-14Hz"),
}


def citeste_texte():
    cod = (
        "global.window = {}; require(process.argv[1]);"
        "process.stdout.write(JSON.stringify(window.TEXTE));"
    )
    rezultat = subprocess.run(
        ["node", "-e", cod, str(TEXTE_JS)], capture_output=True, check=True
    )
    return json.loads(rezultat.stdout.decode("utf-8"))


async def genereaza(id_, voce, text):
    nume, viteza, inaltime = VOCI[voce]
    tinta = IESIRE / f"{id_}.mp3"
    for incercare in range(4):
        try:
            await edge_tts.Communicate(text, nume, rate=viteza, pitch=inaltime).save(str(tinta))
            if tinta.stat().st_size > 1000:
                return True
        except Exception as eroare:  # rețea instabilă: mai încercăm
            print(f"  ! {id_}: {eroare}")
        await asyncio.sleep(1.5 * (incercare + 1))
    return False


async def main():
    argumente = sys.argv[1:]
    tot = "--tot" in argumente
    cerute = [a for a in argumente if not a.startswith("--")]
    texte = citeste_texte()
    IESIRE.mkdir(parents=True, exist_ok=True)

    esuate = []
    for id_, (voce, text) in texte.items():
        tinta = IESIRE / f"{id_}.mp3"
        if cerute and id_ not in cerute:
            continue
        if not cerute and not tot and tinta.exists() and tinta.stat().st_size > 1000:
            continue
        ok = await genereaza(id_, voce, text)
        print(("ok   " if ok else "ESEC ") + id_)
        if not ok:
            esuate.append(id_)

    lipsa = [i for i in texte if not (IESIRE / f"{i}.mp3").exists()]
    print(f"\nTotal texte: {len(texte)}, fișiere lipsă: {len(lipsa)} {lipsa if lipsa else ''}")
    if esuate:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
