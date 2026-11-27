@echo off
REM Serves the Lux Touch Wellness site at http://localhost:5935
cd /d "%~dp0"
where python >nul 2>nul && (start "" http://localhost:5935 & python -m http.server 5935 & goto :eof)
where py >nul 2>nul && (start "" http://localhost:5935 & py -m http.server 5935 & goto :eof)
where npx >nul 2>nul && (start "" http://localhost:5935 & npx --yes serve -l 5935 . & goto :eof)
echo Python or Node.js is needed to run the local server.
pause
