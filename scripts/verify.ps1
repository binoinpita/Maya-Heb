$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)

Write-Host "Installing dependencies..."
npm install

Write-Host "Running unit tests..."
npm test

Write-Host "Linting..."
npm run lint

Write-Host "Building..."
npm run build

Write-Host "Verify complete."
