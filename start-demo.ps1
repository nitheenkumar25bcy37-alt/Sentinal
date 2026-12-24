$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not (Test-Path -LiteralPath '.env')) {
    $template = Get-Content -LiteralPath '.env.example' -Raw
    foreach ($name in @('POSTGRES_PASSWORD','APP_PASSWORD')) {
        $bytes = New-Object byte[] 32
        $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
        $rng.GetBytes($bytes)
        $rng.Dispose()
        $password = [BitConverter]::ToString($bytes).Replace('-','')
        $template = $template.Replace("$name=", "$name=$password")
    }
    [IO.File]::WriteAllText((Join-Path $PSScriptRoot '.env'),$template)
}
docker compose up --build -d
if ($LASTEXITCODE -ne 0) { throw 'Compose did not start. Check Docker Desktop and compose logs.' }
Write-Output 'Open http://localhost:3000 and select Explore Demo.'
