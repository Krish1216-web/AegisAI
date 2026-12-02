# Start PostgreSQL, Redis, Alembic migrations, and AegisAI FastAPI Backend (via WSL2)
$ErrorActionPreference = "Stop"

Write-Host "Starting PostgreSQL, Redis, and running migrations in WSL2..." -ForegroundColor Cyan
wsl -d Ubuntu-24.04 -u root -- bash -c "
  pg_isready -h 127.0.0.1 -p 5432 >/dev/null 2>&1 || pg_ctlcluster --skip-systemctl-redirect 16 main start
  redis-cli -h 127.0.0.1 ping >/dev/null 2>&1 || redis-server --daemonize yes
  cd /mnt/d/SGP/AegisAI/backend && /opt/aegisai-venv/bin/alembic upgrade head
"

Write-Host "Starting AegisAI FastAPI server on http://localhost:8000 (Swagger: http://localhost:8000/docs)..." -ForegroundColor Green
wsl -d Ubuntu-24.04 -u root -- bash -c "cd /mnt/d/SGP/AegisAI/backend && exec /opt/aegisai-venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
