@echo off
chcp 65001 >nul
title LAHMACUN BLOX — Real-Time Multiplayer & SQLite Backend Server (Port 4777)
cd /d "%~dp0"
echo ============================================================
echo   LAHMACUN BLOX — Backend, Ekonomi ve Multiplayer Sunucusu
echo   HTTP API ^& Web App : http://localhost:4777
echo   WebSocket Sunucu   : ws://localhost:4777
echo ============================================================
node server\server.js
pause
