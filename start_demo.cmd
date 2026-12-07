@echo off
chcp 65001 >nul
title NexusA2A — Open Agentic Web & Gemini Mesh
cd /d "%~dp0"
echo ================================================================
echo   NexusA2A: Open Agentic Web Discovery ^& Verifiable Gemini Mesh
echo ================================================================
echo Starting local server on http://127.0.0.1:8787 ...
start "" "http://127.0.0.1:8787"
node src/server.mjs
pause
