@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\preflight-launch.ps1" -Install
set "preflight_result=%ERRORLEVEL%"
echo.
pause
exit /b %preflight_result%
