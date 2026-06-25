#Requires -Version 5.1
<#
.SYNOPSIS
  Set up and run Aadi Panchadhatu (Next.js) locally on Windows.

.USAGE
  Double-click run-local.bat, or from PowerShell:
    .\scripts\run-local-windows.ps1
    .\scripts\run-local-windows.ps1 -UseDockerDb
    .\scripts\run-local-windows.ps1 -SkipDb
    .\scripts\run-local-windows.ps1 -Seed

.PARAMETER UseDockerDb
  Start PostgreSQL via Docker (docker compose up -d db) before migrations.

.PARAMETER SkipDb
  Skip database migrate/seed (site runs with CMS fallbacks; shop needs a DB).

.PARAMETER Seed
  Run prisma db seed after migrations.

.PARAMETER Port
  Dev server port (default 3000).
#>
param(
    [switch]$UseDockerDb,
    [switch]$SkipDb,
    [switch]$Seed,
    [int]$Port = 3000
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $Root

function Write-Step([string]$Message) {
    Write-Host "`n==> $Message" -ForegroundColor Cyan
}

function Write-Ok([string]$Message) {
    Write-Host "    OK: $Message" -ForegroundColor Green
}

function Write-Warn([string]$Message) {
    Write-Host "    WARN: $Message" -ForegroundColor Yellow
}

function Write-Err([string]$Message) {
    Write-Host "    ERROR: $Message" -ForegroundColor Red
}

function Test-Command([string]$Name) {
    return $null -ne (Get-Command $Name -ErrorAction SilentlyContinue)
}

function Get-PackageManager {
    if (Test-Command "pnpm") { return "pnpm" }
    if (Test-Command "npm") { return "npm" }
    return $null
}

function New-RandomSecret {
    if (Test-Command "node") {
        return node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
    }
    return -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 48 | ForEach-Object { [char]$_ })
}

function Ensure-EnvFile {
    $envPath = Join-Path $Root ".env"
    $examplePath = Join-Path $Root ".env.example"

    if (Test-Path $envPath) {
        Write-Ok ".env already exists"
        return
    }

    Write-Step "Creating .env from .env.example"

    if (-not (Test-Path $examplePath)) {
        throw ".env.example not found. Create .env manually (see README)."
    }

    Copy-Item $examplePath $envPath

    $secret = New-RandomSecret
    $dbUrl = "postgresql://postgres:SBVision@db2026@localhost:5432/ecommerce?schema=public"

    $content = Get-Content $envPath -Raw
    $content = $content -replace 'NEXTAUTH_SECRET="your-secret-key-here"', "NEXTAUTH_SECRET=`"$secret`""
    $content = $content -replace 'DATABASE_URL="postgresql://user:password@localhost:5432/ecommerce"', "DATABASE_URL=`"$dbUrl`""
    if ($content -notmatch 'NEXT_PUBLIC_APP_URL=') {
        $content += "`nNEXT_PUBLIC_APP_URL=`"http://localhost:$Port`"`n"
    } else {
        $content = $content -replace 'NEXT_PUBLIC_APP_URL="[^"]*"', "NEXT_PUBLIC_APP_URL=`"http://localhost:$Port`""
    }
    Set-Content -Path $envPath -Value $content -NoNewline

    Write-Ok "Created .env (edit DATABASE_URL if your Postgres credentials differ)"
}

function Start-DockerDatabase {
    if (-not (Test-Command "docker")) {
        throw "Docker not found. Install Docker Desktop or run without -UseDockerDb and use local PostgreSQL."
    }

    Write-Step "Starting PostgreSQL with Docker (docker compose up -d db)"
    docker compose up -d db
    if ($LASTEXITCODE -ne 0) { throw "docker compose failed" }

    Write-Host "    Waiting for database to be ready..." -ForegroundColor Gray
    $attempts = 0
    while ($attempts -lt 30) {
        docker compose exec -T db pg_isready -U postgres 2>$null | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Ok "PostgreSQL is ready"
            return
        }
        Start-Sleep -Seconds 2
        $attempts++
    }
    throw "PostgreSQL did not become ready in time"
}

function Invoke-Package([string]$Pm, [string[]]$Args) {
    if ($Pm -eq "pnpm") {
        & pnpm @Args
    } else {
        & npm @Args
    }
    if ($LASTEXITCODE -ne 0) { throw "Command failed: $Pm $($Args -join ' ')" }
}

# --- Main ---
Write-Host ""
Write-Host "  Aadi Panchadhatu — local dev (Windows)" -ForegroundColor Magenta
Write-Host "  $Root" -ForegroundColor DarkGray

# Node.js
Write-Step "Checking Node.js"
if (-not (Test-Command "node")) {
    Write-Err "Node.js is not installed."
    Write-Host "  Install Node.js 20 LTS: https://nodejs.org/" -ForegroundColor Gray
    exit 1
}
$nodeVersion = node -v
Write-Ok "Node $nodeVersion"

$pm = Get-PackageManager
if (-not $pm) {
    Write-Err "pnpm or npm not found."
    Write-Host "  Install pnpm: npm install -g pnpm" -ForegroundColor Gray
    exit 1
}
Write-Ok "Package manager: $pm"

# Env
Ensure-EnvFile

# Dependencies
$lockExists = (Test-Path (Join-Path $Root "node_modules"))
if (-not $lockExists) {
    Write-Step "Installing dependencies (first run may take a few minutes)"
    if ($pm -eq "pnpm") {
        Invoke-Package $pm @("install")
    } else {
        Invoke-Package $pm @("install", "--legacy-peer-deps")
    }
    Write-Ok "Dependencies installed"
} else {
    Write-Ok "node_modules present (run '$pm install' manually if packages changed)"
}

# Database
if ($UseDockerDb) {
    Start-DockerDatabase
}

if (-not $SkipDb) {
    Write-Step "Database setup (Prisma)"
    Invoke-Package $pm @("exec", "prisma", "generate")

    try {
        Invoke-Package $pm @("run", "db:migrate:deploy")
        Write-Ok "Migrations applied"
    } catch {
        Write-Warn "Migrations failed. Is PostgreSQL running?"
        Write-Host "    Options:" -ForegroundColor Gray
        Write-Host "      1. Run with Docker DB:  .\scripts\run-local-windows.ps1 -UseDockerDb" -ForegroundColor Gray
        Write-Host "      2. Start local Postgres and fix DATABASE_URL in .env" -ForegroundColor Gray
        Write-Host "      3. Skip DB (limited features): .\scripts\run-local-windows.ps1 -SkipDb" -ForegroundColor Gray
        if (-not $UseDockerDb) {
            $reply = Read-Host "    Continue without database? [y/N]"
            if ($reply -notmatch '^[yY]') { exit 1 }
        } else {
            throw
        }
    }

    if ($Seed) {
        Write-Step "Seeding database"
        Invoke-Package $pm @("run", "db:seed")
        Write-Ok "Seed complete"
    }
} else {
    Write-Warn "Skipping database (-SkipDb). Shop/admin APIs need PostgreSQL."
    Invoke-Package $pm @("exec", "prisma", "generate")
}

# Dev server
Write-Step "Starting dev server at http://localhost:$Port"
Write-Host "    Press Ctrl+C to stop." -ForegroundColor Gray
Write-Host ""

$env:PORT = "$Port"
if ($pm -eq "pnpm") {
    & pnpm run dev
} else {
    & npm run dev
}
