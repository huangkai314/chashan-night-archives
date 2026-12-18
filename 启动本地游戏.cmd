@echo off
setlocal
cd /d "%~dp0"
set "PORT=8765"

where py >nul 2>nul
if errorlevel 1 goto no_python
py -3 --version >nul 2>&1
if errorlevel 1 goto no_python

powershell.exe -NoProfile -Command "$tcp=New-Object Net.Sockets.TcpClient; try{$tcp.Connect('127.0.0.1',%PORT%); exit 1}catch{exit 0}finally{$tcp.Dispose()}" >nul 2>&1
if errorlevel 1 goto port_busy

start "Chashan local server - press Ctrl+C to stop" /D "%~dp0" py -3 -m http.server %PORT% --bind 127.0.0.1
for /L %%I in (1,1,15) do (
  powershell.exe -NoProfile -Command "try{$r=Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:%PORT%/v4/' -TimeoutSec 1; if($r.StatusCode -eq 200){exit 0}; exit 1}catch{exit 1}" >nul 2>&1
  if not errorlevel 1 goto ready
  timeout /t 1 /nobreak >nul
)

echo The local game server did not start. Check the server window for errors.
pause
exit /b 1

:ready
start "" "http://127.0.0.1:%PORT%/"
echo The archive is open in your browser.
echo Keep the server window open while you play. Press Ctrl+C there to stop it.
exit /b 0

:no_python
echo Python 3 was not found. Install Python 3, then double-click this file again.
pause
exit /b 1

:port_busy
echo Port %PORT% is already in use. Close the other local server and try again.
pause
exit /b 1
