@echo off
cd /d "%~dp0"
node scripts\serve-demos.mjs
if errorlevel 1 pause
