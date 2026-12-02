$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Building Radiology Report Studio frontend..." -ForegroundColor Cyan
npm --prefix "$Root\frontend" run build

Write-Host "Starting FastAPI backend & clinical UI on http://127.0.0.1:8000 ..." -ForegroundColor Green
$env:PYTHONPATH = "$Root\backend"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
