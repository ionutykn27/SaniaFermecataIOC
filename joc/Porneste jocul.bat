@echo off
rem Porneste jocul direct din acest dosar, pe tot ecranul, fara instalare.
start "" /min powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "%~dp0windows\porneste.ps1"
