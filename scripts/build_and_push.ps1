# MBK Carrierz - Build and Push Docker Images
# This script builds the client and server images and pushes them to Docker Hub.

$ErrorActionPreference = "Stop"

function Check-LastExitCode {
    param([string]$Message)
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Error: $Message (Exit Code: $LASTEXITCODE)"
        exit $LASTEXITCODE
    }
}

$REGISTRY_USER = "optime2025"
$CLIENT_IMAGE = "$REGISTRY_USER/mbk-client-m:latest"
$SERVER_IMAGE = "$REGISTRY_USER/mbk-server-m:latest"

# 1. Load Build Arguments for Client
Write-Host "Loading build arguments from M-client/.env.production..." -ForegroundColor Cyan
if (Test-Path "M-client/.env.production") {
    $envVars = Get-Content "M-client/.env.production" | Where-Object { $_ -match "=" -and $_ -notmatch "^#" }
    foreach ($line in $envVars) {
        $parts = $line.Split("=", 2)
        $key = $parts[0].Trim()
        $value = $parts[1].Trim()
        Set-Item -Path "Env:$key" -Value $value
    }
}

# Values for the build
$API_URL = $env:NEXT_PUBLIC_API_URL
$API_ORIGIN = $env:API_ORIGIN
Write-Host "API URL: $API_URL" -ForegroundColor Gray
Write-Host "API Origin: $API_ORIGIN" -ForegroundColor Gray

# 2. Build and Push Client
Write-Host "Building Client Image: $CLIENT_IMAGE..." -ForegroundColor Blue
docker build `
    --build-arg NEXT_PUBLIC_API_URL="$API_URL" `
    --build-arg NEXT_PUBLIC_API_BASE_URL="$API_URL" `
    --build-arg API_ORIGIN="$API_ORIGIN" `
    -t $CLIENT_IMAGE `
    ./M-client
Check-LastExitCode "Client build failed"

Write-Host "Pushing Client Image..." -ForegroundColor Green
docker push $CLIENT_IMAGE
Check-LastExitCode "Client push failed"

# 3. Build and Push Server
Write-Host "Building Server Image: $SERVER_IMAGE..." -ForegroundColor Blue
docker build -t $SERVER_IMAGE ./M-server
Check-LastExitCode "Server build failed"

Write-Host "Pushing Server Image..." -ForegroundColor Green
docker push $SERVER_IMAGE
Check-LastExitCode "Server push failed"

Write-Host "All images built and pushed successfully!" -ForegroundColor Green
