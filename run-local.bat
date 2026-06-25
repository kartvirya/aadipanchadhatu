@echo off
setlocal
cd /d "%~dp0"

title Aadi Panchadhatu - Local Dev

echo.
echo  Starting Aadi Panchadhatu local dev server...
echo.

REM Prefer PowerShell 5.1+ (built into Windows 10/11)
where powershell >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo ERROR: PowerShell is required.
    pause
    exit /b 1
)

REM -UseDockerDb: starts Postgres via Docker if you have Docker Desktop
REM Remove -UseDockerDb if you already run PostgreSQL locally
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\run-local-windows.ps1" -UseDockerDb %*

if %ERRORLEVEL% neq 0 (
    echo.
    echo Setup failed. See messages above.
    pause
    exit /b %ERRORLEVEL%
)

endlocal
