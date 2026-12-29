$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)

Write-Host "Verifying build and tests..."
powershell -ExecutionPolicy Bypass -File ./scripts/verify.ps1

Write-Host "Pushing main to GitHub..."
git push -u origin main

Write-Host "Deploying to Vercel production..."
vercel --prod --yes

Write-Host ""
Write-Host "After deploy, add the production Vercel URL to Neon Auth trusted origins:"
Write-Host "  npx neon@latest neon-auth domain add https://YOUR-APP.vercel.app --project-id YOUR_NEON_PROJECT_ID"
Write-Host "Without that origin, sign-in and sign-up fail with Invalid origin."
