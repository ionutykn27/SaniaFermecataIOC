@echo off
rem Copiaza jocul pe acest calculator si pune iconita lui pe Desktop.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0windows\instaleaza.ps1"
pause
