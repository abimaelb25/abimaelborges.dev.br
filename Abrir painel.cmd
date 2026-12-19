@echo off
cd /d "%~dp0"
node src/pack.cjs && node src/local.mjs
pause
