@echo off
cd /d "%~dp0"
node node_modules\vite\bin\vite.js --config hero-preview.config.ts --bypass-lock --open /
if errorlevel 1 pause
