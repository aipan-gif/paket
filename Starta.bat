@echo off
cd /d "%~dp0"
echo Startar Slaviska Sagner. Stang det har fonstret for att avsluta.
call npm.cmd start -- --open
if errorlevel 1 (
  echo Nagot gick fel. Kontrollera att Node.js ar installerat.
  pause
)
