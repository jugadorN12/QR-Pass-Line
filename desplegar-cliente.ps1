param(
  [Parameter(Mandatory = $true)]
  [string]$Cliente,

  [switch]$IncluirFirestore,

  [switch]$SoloCompilar
)

$ErrorActionPreference = 'Stop'

$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$envFile = Join-Path $rootDir ("clientes\" + $Cliente + ".env")
$targetEnv = Join-Path $rootDir "web\.env.production.local"

if (-not (Test-Path $envFile)) {
  Write-Error "No se encontró el archivo de configuración: $envFile"
  exit 1
}

# Leer VITE_FIREBASE_PROJECT_ID y VITE_APP_NAME del archivo .env
$projectId = ""
$appName = $Cliente
Get-Content $envFile | ForEach-Object {
  $line = $_.Trim()
  if ($line -and -not $line.StartsWith('#')) {
    $parts = $line -split '=', 2
    if ($parts.Length -eq 2) {
      $key = $parts[0].Trim()
      $val = $parts[1].Trim()
      if ($key -eq 'VITE_FIREBASE_PROJECT_ID') { $projectId = $val }
      if ($key -eq 'VITE_APP_NAME') { $appName = $val }
    }
  }
}

if (-not $projectId) {
  Write-Error "Falta VITE_FIREBASE_PROJECT_ID dentro de $envFile"
  exit 1
}

Write-Host ""
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host " Cliente   : $appName ($Cliente)" -ForegroundColor Cyan
Write-Host " Proyecto  : $projectId" -ForegroundColor Cyan
Write-Host " Destino   : https://$projectId.web.app" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host ""

try {
  Copy-Item -Path $envFile -Destination $targetEnv -Force
  Write-Host "Compilando aplicación para $Cliente..." -ForegroundColor Yellow
  & npm run build --prefix (Join-Path $rootDir "web")
  if ($LASTEXITCODE -ne 0) {
    throw "Falló la compilación (exit code $LASTEXITCODE)."
  }
} finally {
  if (Test-Path $targetEnv) {
    Remove-Item -Path $targetEnv -Force
  }
}

if ($SoloCompilar) {
  Write-Host "Compilación completada correctamente (sin desplegar)." -ForegroundColor Green
  exit 0
}

$targets = if ($IncluirFirestore) { "hosting,firestore:rules,firestore:indexes" } else { "hosting" }
Write-Host "Desplegando SOLO en el proyecto Firebase '$projectId' ($targets)..." -ForegroundColor Yellow
& firebase deploy --project $projectId --only $targets --non-interactive
if ($LASTEXITCODE -ne 0) {
  throw "Falló el despliegue en Firebase (exit code $LASTEXITCODE)."
}

Write-Host ""
Write-Host "Listo! Cliente '$Cliente' actualizado en https://$projectId.web.app" -ForegroundColor Green
