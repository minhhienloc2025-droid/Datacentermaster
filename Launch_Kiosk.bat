@echo off
chcp 65001 >nul
title Data Center Master 3D — Fullscreen Launcher
set "APP_URL=file:///%~dp0src/index.html"
set "APP_URL=%APP_URL:\=/%"
set "KIOSK_PROFILE=%LOCALAPPDATA%\VDCIM_DataCenterMaster_Kiosk"

if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --user-data-dir="%KIOSK_PROFILE%" --app="%APP_URL%" --start-fullscreen --no-first-run --disable-pinch --overscroll-history-navigation=0
    exit /b 0
)

if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --user-data-dir="%KIOSK_PROFILE%" --app="%APP_URL%" --start-fullscreen --no-first-run --disable-pinch --overscroll-history-navigation=0
    exit /b 0
)

start "" "%~dp0src\index.html"
